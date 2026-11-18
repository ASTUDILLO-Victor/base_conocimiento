import { randomBytes } from 'node:crypto';
import { mkdir, mkdtemp, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { PROJECT_CODE } from '../knowledge/ids.ts';
import { WINDOWS_RESERVED } from '../knowledge/text.ts';
import type { CompactGraph } from './compact.ts';
import { type LoadedGraph, loadGraph } from './loaded.ts';
import { type GraphManifest, parseManifest, REPO_NAME } from './manifest.ts';
import { COMPACT_FILE, type PreparedGraph, STATS_FILE } from './prepare.ts';
import type { GraphStats } from './stats.ts';

/**
 * The code graphs of the projects, outside the vault (`<configDir>/grafos`): one per repository and branch.
 *
 *   grafos/<PROYECTO>/<repo>/<rama>/manifest.json         which version is current, and what it is
 *   grafos/<PROYECTO>/<repo>/<rama>/<sha256[0..16]>/      graph.json, compacto.json, stats.json
 *
 * A new version is written whole in its own folder and becomes current when the manifest that names it
 * replaces the old one: a reader never finds half a graph. Loaded graphs stay in memory, the most recently
 * used first, up to `maxLoaded`, and leave it after `unloadAfterMinutes` without use.
 */

export interface GraphKey {
  project: string;
  repo: string;
  branch: string;
}

export interface GraphStoreOptions {
  maxLoaded: number;
  unloadAfterMinutes: number;
  /** For tests: the clock the idle time is measured with. */
  now?: () => number;
}

/** The folder of the store inside the configuration folder. */
export const GRAPHS_DIR = 'grafos';

const MANIFEST_FILE = 'manifest.json';
const STAGING = '.temporal';
const SWEEP_MS = 60_000;

/** A name Windows accepts as a folder, different for different texts: `feature/x` → `feature%2Fx`, `con` → `%63on`. */
function folderName(text: string): string {
  const encoded = encodeURIComponent(text).replace(/[!'()*~]/g, (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`);
  const risky = WINDOWS_RESERVED.test(encoded) || encoded.startsWith('.');
  return risky ? `%${encoded.charCodeAt(0).toString(16).toUpperCase()}${encoded.slice(1)}` : encoded;
}

function checkKey(key: GraphKey): void {
  if (!PROJECT_CODE.test(key.project)) throw new Error(`proyecto inválido: ${key.project}`);
  if (!REPO_NAME.test(key.repo)) throw new Error(`nombre de repositorio inválido: ${key.repo}`);
  if (!key.branch || key.branch.length > 250) throw new Error(`rama inválida: ${key.branch}`);
}

function keyText(key: GraphKey): string {
  return `${key.project}/${key.repo}/${key.branch}`;
}

async function readJson(file: string): Promise<unknown> {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw error;
  }
}

async function exists(target: string): Promise<boolean> {
  try {
    await stat(target);
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false;
    throw error;
  }
}

interface Resident {
  sha256: string;
  graph: LoadedGraph;
  usedAt: number;
}

export class GraphStore {
  readonly root: string;
  readonly #options: GraphStoreOptions;
  readonly #now: () => number;
  /** In the order they were last used, the oldest first. */
  readonly #resident = new Map<string, Resident>();
  readonly #loading = new Map<string, Promise<LoadedGraph>>();
  #sweeper: NodeJS.Timeout | undefined;

  constructor(root: string, options: GraphStoreOptions) {
    this.root = root;
    this.#options = options;
    this.#now = options.now ?? Date.now;
  }

  dirOf(key: GraphKey): string {
    checkKey(key);
    return path.join(this.root, folderName(key.project), folderName(key.repo), folderName(key.branch));
  }

  /** A new empty folder inside the store to prepare an upload in: on the same disk, so saving it is a rename. */
  async stagingDir(): Promise<string> {
    await mkdir(path.join(this.root, STAGING), { recursive: true });
    return mkdtemp(path.join(this.root, STAGING, 'subida-'));
  }

  /** Removes what an upload cut short left behind (on start, before anyone uploads). */
  async clearStaging(): Promise<void> {
    await rm(path.join(this.root, STAGING), { recursive: true, force: true });
  }

  /** Makes the prepared graph the current one of its key; the previous version is removed. */
  async save(key: GraphKey, prepared: PreparedGraph, manifest: GraphManifest): Promise<void> {
    const branchDir = this.dirOf(key);
    if (manifest.proyecto !== key.project || manifest.repo !== key.repo || manifest.rama !== key.branch || manifest.sha256 !== prepared.sha256) {
      throw new Error(`el manifiesto no corresponde al grafo ${keyText(key)}`);
    }
    const version = prepared.sha256.slice(0, 16);
    await mkdir(branchDir, { recursive: true });
    const versionDir = path.join(branchDir, version);
    if (await exists(versionDir)) await rm(prepared.dir, { recursive: true, force: true });
    else await rename(prepared.dir, versionDir);
    const temporary = path.join(branchDir, `${MANIFEST_FILE}.${randomBytes(4).toString('hex')}.tmp`);
    await writeFile(temporary, `${JSON.stringify(manifest, null, 2)}\n`);
    await rename(temporary, path.join(branchDir, MANIFEST_FILE));
    for (const entry of await readdir(branchDir, { withFileTypes: true })) {
      if (entry.isDirectory() && entry.name !== version) await rm(path.join(branchDir, entry.name), { recursive: true, force: true });
    }
    this.#resident.delete(keyText(key));
  }

  async manifestOf(key: GraphKey): Promise<GraphManifest | undefined> {
    const file = path.join(this.dirOf(key), MANIFEST_FILE);
    const raw = await readJson(file);
    return raw === undefined ? undefined : parseManifest(raw, file);
  }

  /** The manifests of every graph, or of one project's, ordered by project, repository and branch. */
  async list(project?: string): Promise<GraphManifest[]> {
    const manifests: GraphManifest[] = [];
    const children = async (dir: string) => {
      try {
        return (await readdir(dir, { withFileTypes: true })).filter((entry) => entry.isDirectory() && !entry.name.startsWith('.')).map((entry) => entry.name);
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
        throw error;
      }
    };
    const projects = project === undefined ? await children(this.root) : [folderName(project)];
    for (const projectDir of projects) {
      for (const repoDir of await children(path.join(this.root, projectDir))) {
        for (const branchDir of await children(path.join(this.root, projectDir, repoDir))) {
          const file = path.join(this.root, projectDir, repoDir, branchDir, MANIFEST_FILE);
          const raw = await readJson(file);
          if (raw !== undefined) manifests.push(parseManifest(raw, file));
        }
      }
    }
    return manifests.sort((a, b) => a.proyecto.localeCompare(b.proyecto) || a.repo.localeCompare(b.repo) || a.rama.localeCompare(b.rama));
  }

  /** What the current graph of `key` holds, without loading it. */
  async statsOf(key: GraphKey): Promise<GraphStats | undefined> {
    const manifest = await this.manifestOf(key);
    if (!manifest) return undefined;
    return (await readJson(path.join(this.dirOf(key), manifest.sha256.slice(0, 16), STATS_FILE))) as GraphStats | undefined;
  }

  /**
   * The current graph of `key`, ready to walk; undefined if there is none. A graph saved meanwhile, even
   * by another process (the CLI next to the running server), is noticed by its manifest and read anew.
   */
  async load(key: GraphKey): Promise<{ manifest: GraphManifest; graph: LoadedGraph } | undefined> {
    this.#sweep();
    const id = keyText(key);
    const manifest = await this.manifestOf(key);
    if (!manifest) {
      this.#resident.delete(id);
      return undefined;
    }
    const resident = this.#resident.get(id);
    if (resident?.sha256 === manifest.sha256) {
      this.#resident.delete(id);
      this.#resident.set(id, { ...resident, usedAt: this.#now() });
      return { manifest, graph: resident.graph };
    }
    const loadingId = `${id}@${manifest.sha256}`;
    let loading = this.#loading.get(loadingId);
    if (!loading) {
      loading = this.#read(key, manifest).finally(() => this.#loading.delete(loadingId));
      this.#loading.set(loadingId, loading);
    }
    const graph = await loading;
    this.#resident.delete(id);
    this.#resident.set(id, { sha256: manifest.sha256, graph, usedAt: this.#now() });
    while (this.#resident.size > this.#options.maxLoaded) this.#resident.delete(this.#resident.keys().next().value!);
    this.#sweeper ??= setInterval(() => this.#sweep(), SWEEP_MS).unref();
    return { manifest, graph };
  }

  /** The keys of the graphs in memory, the most recently used last. */
  residentKeys(): string[] {
    return [...this.#resident.keys()];
  }

  /** Removes the graph of `key`; false if there was none. */
  async remove(key: GraphKey): Promise<boolean> {
    const branchDir = this.dirOf(key);
    const had = await exists(branchDir);
    await rm(branchDir, { recursive: true, force: true });
    this.#resident.delete(keyText(key));
    return had;
  }

  close(): void {
    clearInterval(this.#sweeper);
    this.#sweeper = undefined;
    this.#resident.clear();
  }

  async #read(key: GraphKey, manifest: GraphManifest): Promise<LoadedGraph> {
    const file = path.join(this.dirOf(key), manifest.sha256.slice(0, 16), COMPACT_FILE);
    const raw = await readJson(file);
    if (raw === undefined) throw new Error(`falta ${file}: el manifiesto nombra un grafo que no está`);
    return loadGraph(raw as CompactGraph);
  }

  #sweep(): void {
    const limit = this.#now() - this.#options.unloadAfterMinutes * 60_000;
    for (const [id, resident] of this.#resident) if (resident.usedAt <= limit) this.#resident.delete(id);
  }
}
