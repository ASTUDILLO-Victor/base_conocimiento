import { mkdtemp, rm } from 'node:fs/promises';
import path from 'node:path';
import type { Profile } from '../graph/config.ts';
import {
  commitsOnBranch,
  integratedCommits,
  credentialScopeOf,
  fetchTree,
  fileAt,
  historyDir,
  ignoredBy,
  mergesDir,
  mergesSince,
  MissingBranchError,
  MissingCredentialError,
  refusedByGitlab,
  remoteBranches,
  remoteHead,
  treeFiles,
} from './git.ts';
import type { BuilderQuestion } from './ipc.ts';
import { redact } from './run.ts';

/**
 * What the builder answers the graphs' wizard (SC-2026-014), since only it talks with GitLab: whether GitLab
 * answers for a repository and why not, its branches, and what a set of ignore lines would leave in its graph,
 * counted over the files of the branch's head without checking it out (a bare copy apart from the mirrors, with no
 * contents when GitLab allows it), with the rules graphify reads its `.graphifyignore` with.
 */

/** The files graphify reads as code (graphify 0.9.57, `detect.py` `CODE_EXTENSIONS`): the others never reach a graph built with `--code-only`. */
export const CODE_EXTENSIONS = new Set([
  ...['.py', '.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs', '.ejs', '.ets', '.go', '.rs', '.java', '.groovy', '.gradle'],
  ...['.cpp', '.cc', '.cxx', '.c', '.h', '.hpp', '.cu', '.cuh', '.metal', '.rb', '.rake', '.swift', '.kt', '.kts', '.cs', '.scala'],
  ...['.php', '.lua', '.luau', '.toc', '.zig', '.ps1', '.psm1', '.psd1', '.ex', '.exs', '.m', '.mm', '.ml', '.mli', '.jl', '.vue'],
  ...['.svelte', '.astro', '.dart', '.v', '.sv', '.svh', '.sql', '.r', '.f', '.F', '.f90', '.F90', '.f95', '.F95', '.f03', '.F03'],
  ...['.f08', '.F08', '.pas', '.pp', '.dpr', '.dpk', '.lpr', '.inc', '.dfm', '.lfm', '.lpk', '.sh', '.bash', '.json', '.tf'],
  ...['.tfvars', '.hcl', '.dm', '.dme', '.dmi', '.dmm', '.dmf', '.sln', '.slnx', '.csproj', '.fsproj', '.vbproj', '.xaml', '.razor'],
  ...['.cshtml', '.cls', '.trigger', '.lisp', '.cl', '.lsp', '.asd', '.robot', '.resource'],
]);

/** Bytes of graph per code file that enters it, measured on 2026-11-27 (ASM 14,5 KB, CASAV 15, front 18,5, financiero 12). */
export const BYTES_PER_FILE = 15_000;

/** Folders and files of other people's code that should rarely enter a graph: the wizard warns when they do. */
const THIRD_PARTY: ReadonlyArray<readonly [string, RegExp]> = [
  ['vendor/', /(?:^|\/)vendor\//],
  ['node_modules/', /(?:^|\/)node_modules\//],
  ['bower_components/', /(?:^|\/)bower_components\//],
  ['Zend/', /(?:^|\/)Zend\//],
  ['jQuery', /(?:^|\/)jquery[^/]*\.js$/i],
  ['*.min.js', /\.min\.js$/i],
  ['dist/', /(?:^|\/)dist\//],
];

const TOP_FOLDERS = 15;
const EXAMPLES = 3;

export type ProbeState = 'responde' | 'sin_rama' | 'sin_credencial' | 'rechazada' | 'sin_respuesta';

export interface Probe {
  estado: ProbeState;
  rama?: string;
  commit?: string;
  /** The scope of the panel's credential it uses, when there is one. */
  alcance?: string;
  mensaje?: string;
}

/** Whether GitLab answers for `url` on `branch` (null: its default branch), and if not, why: never the credential. */
export async function probeRepository(url: string, branch: string | null): Promise<Probe> {
  const alcance = credentialScopeOf(url);
  const scope = alcance ? { alcance } : {};
  try {
    const head = await remoteHead(url, branch);
    return { estado: 'responde', rama: head.rama, commit: head.commit, ...scope };
  } catch (error) {
    const mensaje = redact((error as Error).message);
    if (error instanceof MissingBranchError) return { estado: 'sin_rama', mensaje, ...scope };
    if (error instanceof MissingCredentialError) return { estado: 'sin_credencial', mensaje };
    return { estado: refusedByGitlab(mensaje) ? 'rechazada' : 'sin_respuesta', mensaje, ...scope };
  }
}

export interface FolderCount {
  ruta: string;
  entran: number;
  salen: number;
  ejemplos: { entran: string[]; salen: string[] };
}

export interface Preview {
  rama: string;
  commit: string;
  /** Files in the branch's head, and how many of them graphify reads as code. */
  archivos: number;
  codigo: number;
  /** Code files the lines leave in, and out. */
  entran: number;
  salen: number;
  carpetas: FolderCount[];
  perfil_detectado: Profile;
  /** The lines of the repository's own `.graphifyignore`, which the builder does not use unless they are added. */
  ignore_propio?: string[];
  /** Other people's code that the lines leave in, by what gives it away. */
  terceros: Array<{ patron: string; archivos: number }>;
  /** What the graph would weigh, by the files that enter it. */
  bytes_estimados: number;
}

/** The profile a repository most likely needs, by the files it has: the wizard proposes it. */
export function detectProfile(files: readonly string[]): Profile {
  const has = (pattern: RegExp) => files.some((file) => pattern.test(file));
  if (has(/(?:^|\/)angular\.json$/)) return 'angular';
  if (has(/(?:^|\/)gateway\.config\.ya?ml$/)) return 'gateway';
  const php = files.filter((file) => file.endsWith('.php')).length;
  const code = files.filter((file) => CODE_EXTENSIONS.has(path.posix.extname(file))).length;
  if (has(/(?:^|\/)library\/Zend\//) || (code > 0 && php / code >= 0.3)) return 'php';
  if (has(/(?:^|\/)package\.json$/) && has(/\.tsx?$/)) {
    const ownVendor = files.some((file) => /^(?:lib|public)\//.test(file) && CODE_EXTENSIONS.has(path.posix.extname(file)));
    return ownVendor ? 'node-ts-vendor' : 'node-ts';
  }
  return 'personalizado';
}

/** The folder a file is counted under: its first two folders, or the root. */
function folderOf(file: string): string {
  const parts = file.split('/').slice(0, -1);
  return parts.length ? parts.slice(0, 2).join('/') : '(raíz)';
}

/** The lines of an ignore file that count: no blanks, no comments. */
export function ignoreLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));
}

/** The work on each copy, in turn: two fetches into the same folder would trip over each other's locks. */
const copies = new Map<string, Promise<unknown>>();

/** Runs `work` once the work already asked on `copy` ended, however it ended. */
function inTurn<T>(copy: string, work: () => Promise<T>): Promise<T> {
  const next = (copies.get(copy) ?? Promise.resolve()).then(work, work);
  copies.set(copy, next);
  const done = () => {
    if (copies.get(copy) === next) copies.delete(copy);
  };
  next.then(done, done);
  return next;
}

/**
 * What `lines` would leave in the graph of `url` on `branch`: its head fetched into `<root>/_asistente/<PRY>/<repo>.git`,
 * its code files checked against the lines, counted by folder (the largest first) with a few examples, the profile its
 * files suggest, its own `.graphifyignore`, the other people's code left in and the size of the graph. The panel asks
 * again as the administrator changes the profile or the exclusions: the previews of a repository take turns.
 */
export async function previewRepository(
  root: string,
  input: { proyecto: string; repo: string; url: string; rama: string; lineas: readonly string[] },
): Promise<Preview> {
  const base = path.join(root, '_asistente');
  const copy = path.join(base, input.proyecto, `${input.repo}.git`);
  const { commit, files, own } = await inTurn(copy, async () => {
    const head = await fetchTree(copy, input.url, input.rama);
    const tree = await treeFiles(copy, input.rama);
    const ignore = tree.includes('.graphifyignore') ? ignoreLines(await fileAt(copy, input.url, input.rama, '.graphifyignore')) : undefined;
    return { commit: head, files: tree, own: ignore };
  });
  const code = files.filter((file) => CODE_EXTENSIONS.has(path.posix.extname(file)));
  // A folder for each question: two previews at once never share their rules.
  const rules = await mkdtemp(path.join(base, 'reglas-'));
  let out: Set<string>;
  try {
    out = await ignoredBy(rules, input.lineas, code);
  } finally {
    await rm(rules, { recursive: true, force: true, maxRetries: 3 }).catch(() => undefined);
  }
  const folders = new Map<string, FolderCount>();
  for (const file of code) {
    const key = folderOf(file);
    const folder = folders.get(key) ?? { ruta: key, entran: 0, salen: 0, ejemplos: { entran: [], salen: [] } };
    const side = out.has(file) ? 'salen' : 'entran';
    folder[side] += 1;
    if (folder.ejemplos[side].length < EXAMPLES) folder.ejemplos[side].push(file);
    folders.set(key, folder);
  }
  const kept = code.filter((file) => !out.has(file));
  return {
    rama: input.rama,
    commit,
    archivos: files.length,
    codigo: code.length,
    entran: kept.length,
    salen: code.length - kept.length,
    carpetas: [...folders.values()].sort((a, b) => b.entran + b.salen - (a.entran + a.salen) || a.ruta.localeCompare(b.ruta)).slice(0, TOP_FOLDERS),
    perfil_detectado: detectProfile(files),
    ...(own ? { ignore_propio: own } : {}),
    terceros: THIRD_PARTY.map(([patron, pattern]) => ({ patron, archivos: kept.filter((file) => pattern.test(file)).length })).filter(
      (found) => found.archivos > 0,
    ),
    bytes_estimados: kept.length * BYTES_PER_FILE,
  };
}

/** The answer to a question of the server, by its kind. */
export function answerQuestion(root: string, question: BuilderQuestion): Promise<unknown> {
  switch (question.tipo) {
    case 'probar':
      return probeRepository(question.url, question.rama);
    case 'ramas':
      return remoteBranches(question.url);
    case 'vista_previa':
      return previewRepository(root, question);
    case 'commits':
      return commitsOnBranch(historyDir(root, question.url), question.url, question.rama, question.commits);
    case 'integracion':
      return integratedCommits(historyDir(root, question.url), question.url, question.rama, question.origen, question.commits);
    case 'integraciones':
      return mergesSince(mergesDir(root, question.url), question.url, question.rama, question.desde);
  }
}
