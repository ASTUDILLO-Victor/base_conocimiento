import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { copyFile, mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { AuditLog } from '../access/audit.ts';
import type { KbConfig } from '../config.ts';
import { ID_PREFIX } from '../knowledge/types.ts';
import { LocalGit } from '../vault/git.ts';
import { BackupCipher, ENCRYPTED_SUFFIX } from './cifrado.ts';

export const BUNDLE_FILE = 'vault.bundle';
export const MANIFEST_FILE = 'manifiesto.json';
/** The files of the configuration folder a backup carries. `tls/` stays on the server: the private key never leaves it. */
export const CONFIG_FILES = ['kb.config.json', 'usuarios.json'];
const FOLDER_PREFIX = 'kb-respaldo-';
/** `kb-respaldo-AAAAMMDD-HHMM`, with `-2`, `-3`… when the same minute already has one. */
const FOLDER_NAME = /^kb-respaldo-\d{8}-\d{4}(?:-\d+)?$/;
const AUDIT_FILE = /^\d{4}-\d{2}\.jsonl$/;

export interface BackupFile {
  /** Posix path inside the backup folder; when the backup is encrypted the file on disk is `<ruta>.enc`. */
  ruta: string;
  /** Size and hash of the content in clear. */
  bytes: number;
  sha256: string;
}

/** What a backup folder holds, as `manifiesto.json` records it; `kb restaurar` compares the restored copy against it. */
export interface BackupManifest {
  version: 1;
  kb_mcp: string;
  creado: string;
  /** Every file in `archivos` is stored as `<ruta>.enc`, AES-256-GCM under the passphrase of the environment. */
  cifrado: boolean;
  origen: { vaultDir: string; configDir: string; equipo: string };
  commit: string;
  rama: string;
  commits: number;
  /** Files edited by hand (Obsidian) and not yet committed: the bundle carries commits only. */
  pendientes_sin_confirmar: number;
  problemas: string[];
  /** Entries at `commit`, by the prefix of their id. */
  entradas: Record<string, number>;
  auditoria: { archivos: string[]; registros: number; saltadas: string[]; cabeza: string; rota_en?: string };
  archivos: BackupFile[];
}

export interface BackupOptions {
  config: KbConfig;
  /** Folder that receives one `kb-respaldo-…` folder per run; outside the vault and the configuration. */
  destination: string;
  /** Backups to keep in `destination`, newest first; nothing is removed when absent. */
  keep?: number;
  /** Encrypts every file of the backup; absent, the backup is written in clear. */
  passphrase?: string;
  /** Where the clear copy is assembled before encryption; the system's temporary folder by default. */
  tmpdir?: string;
  now?: Date;
}

export interface BackupResult {
  folder: string;
  manifest: BackupManifest;
  /** Bytes of content in clear. */
  bytes: number;
  /** Older backups removed to honor `keep`. */
  removed: string[];
}

export class BackupError extends Error {}

function isInside(folder: string, parent: string): boolean {
  const relative = path.relative(path.resolve(parent), path.resolve(folder));
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

function stamp(now: Date): string {
  const two = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}${two(now.getMonth() + 1)}${two(now.getDate())}-${two(now.getHours())}${two(now.getMinutes())}`;
}

async function exists(file: string): Promise<boolean> {
  return stat(file).then(
    () => true,
    () => false,
  );
}

async function sha256Of(file: string): Promise<string> {
  const hash = createHash('sha256');
  await pipeline(createReadStream(file), hash);
  return hash.digest('hex');
}

async function packageVersion(): Promise<string> {
  const raw = await readFile(new URL('../../package.json', import.meta.url), 'utf8');
  return (JSON.parse(raw) as { version: string }).version;
}

/** The entries committed at a revision, counted by the prefix of their id: `<PREFIX>-….md` is one entry of that type. */
export function countEntries(paths: string[]): Record<string, number> {
  const counts: Record<string, number> = Object.fromEntries(Object.values(ID_PREFIX).map((prefix) => [prefix, 0]));
  for (const file of paths) {
    const prefix = /^([A-Z]{3})-.*\.md$/.exec(path.posix.basename(file))?.[1];
    if (prefix !== undefined && prefix in counts) counts[prefix]!++;
  }
  return counts;
}

/** A folder of its own for this run; a second run in the same minute gets a numbered name instead of mixing with the first. */
async function newFolder(destination: string, now: Date): Promise<string> {
  const base = path.join(destination, `${FOLDER_PREFIX}${stamp(now)}`);
  for (let attempt = 1; attempt < 100; attempt++) {
    const folder = attempt === 1 ? base : `${base}-${attempt}`;
    try {
      await mkdir(folder);
      return folder;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    }
  }
  throw new BackupError(`Ya hay demasiados respaldos de este minuto en ${destination}`);
}

/** Removes the oldest `kb-respaldo-…` folders of `destination` so that `keep` remain; the one just made always stays. */
async function prune(destination: string, current: string, keep: number): Promise<string[]> {
  const names = (await readdir(destination, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && FOLDER_NAME.test(entry.name))
    .map((entry) => entry.name)
    .sort()
    .reverse();
  const removed: string[] = [];
  for (const name of names.slice(keep)) {
    if (path.join(destination, name) === current) continue;
    await rm(path.join(destination, name), { recursive: true, force: true, maxRetries: 3 });
    removed.push(name);
  }
  return removed;
}

/**
 * Copies what the server needs to come back on another machine: every commit of the vault (a git
 * bundle), the configuration and the users, and the audit log with the head of its hash chain. It
 * only reads: the vault stays as it is, nothing is audited, and no administrator has to be identified,
 * so a scheduled task never stops backing up because a token expired. The chain is verified on the copy,
 * which may end in a line the server was still writing; such a line is skipped and reported.
 *
 * With a passphrase, nothing reaches the destination in clear (a synced folder keeps every file it
 * ever sees): the copy is assembled in a temporary folder and only its encrypted form is written there.
 */
export async function createBackup({ config, destination, keep, passphrase, tmpdir = os.tmpdir(), now = new Date() }: BackupOptions): Promise<BackupResult> {
  const target = path.resolve(destination);
  for (const [what, folder] of [
    ['el vault', config.vaultDir],
    ['la carpeta de configuración', config.configDir],
  ] as const) {
    if (isInside(target, folder)) throw new BackupError(`La carpeta del respaldo no puede estar dentro de ${what} (${folder})`);
  }
  if (keep !== undefined && (!Number.isInteger(keep) || keep < 1)) throw new BackupError('Los respaldos a conservar deben ser un entero mayor que cero');
  const git = new LocalGit(config.vaultDir);
  const problem = await git.check();
  if (problem?.kind === 'no-repo') throw new BackupError(`No hay vault que respaldar: ${problem.detail}`);

  await mkdir(target, { recursive: true });
  const folder = await newFolder(target, now);
  let staging = folder;
  try {
    if (passphrase !== undefined) {
      await mkdir(tmpdir, { recursive: true });
      staging = await mkdtemp(path.join(tmpdir, 'kb-respaldo-'));
    }
    await git.bundle(path.join(staging, BUNDLE_FILE));
    const [commit, rama, commits, tree, pending] = await Promise.all([git.head(), git.branch(), git.commitCount(), git.listTree(), git.changedPaths()]);

    await mkdir(path.join(staging, 'config'));
    const copied: string[] = [];
    for (const name of CONFIG_FILES) {
      const source = path.join(config.configDir, name);
      if (!(await exists(source))) continue;
      await copyFile(source, path.join(staging, 'config', name));
      copied.push(`config/${name}`);
    }

    await mkdir(path.join(staging, 'auditoria'));
    const months = (await readdir(path.join(config.configDir, 'auditoria')).catch(() => [] as string[])).filter((name) => AUDIT_FILE.test(name)).sort();
    for (const name of months) await copyFile(path.join(config.configDir, 'auditoria', name), path.join(staging, 'auditoria', name));
    const audit = new AuditLog(staging);
    const verification = await audit.verify();
    const cabeza = await audit.head();

    const archivos: BackupFile[] = [];
    for (const ruta of [BUNDLE_FILE, ...copied, ...months.map((name) => `auditoria/${name}`)]) {
      const file = path.join(staging, ruta);
      archivos.push({ ruta, bytes: (await stat(file)).size, sha256: await sha256Of(file) });
    }

    if (passphrase !== undefined) {
      const cipher = new BackupCipher(passphrase);
      for (const { ruta } of archivos) {
        const sealed = path.join(folder, `${ruta}${ENCRYPTED_SUFFIX}`);
        await mkdir(path.dirname(sealed), { recursive: true });
        await cipher.encrypt(path.join(staging, ruta), sealed);
      }
    }

    const problemas = [
      ...(problem ? [`el vault no admite escrituras: ${problem.detail}`] : []),
      ...(verification.brokenAt ? [`la cadena de auditoría está rota en ${verification.brokenAt}`] : []),
    ];
    const manifest: BackupManifest = {
      version: 1,
      kb_mcp: await packageVersion(),
      creado: now.toISOString(),
      cifrado: passphrase !== undefined,
      origen: { vaultDir: config.vaultDir, configDir: config.configDir, equipo: os.hostname() },
      commit,
      rama,
      commits,
      pendientes_sin_confirmar: pending.length,
      problemas,
      entradas: countEntries(tree),
      auditoria: {
        archivos: months,
        registros: verification.records,
        saltadas: verification.saltadas,
        cabeza,
        ...(verification.brokenAt ? { rota_en: verification.brokenAt } : {}),
      },
      archivos,
    };
    await writeFile(path.join(folder, MANIFEST_FILE), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
    const removed = keep === undefined ? [] : await prune(target, folder, keep);
    return { folder, manifest, bytes: archivos.reduce((total, file) => total + file.bytes, 0), removed };
  } catch (error) {
    // A backup cut short would look like a good one to whoever restores it.
    await rm(folder, { recursive: true, force: true, maxRetries: 3 }).catch(() => undefined);
    throw error;
  } finally {
    if (staging !== folder) await rm(staging, { recursive: true, force: true, maxRetries: 3 }).catch(() => undefined);
  }
}
