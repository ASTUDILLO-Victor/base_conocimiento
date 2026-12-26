import { randomBytes } from 'node:crypto';
import { copyFile, mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ANCHORS_FILE, AuditLog } from '../access/audit.ts';
import { KEY_FILE } from '../access/crypto-box.ts';
import { exportUsers } from '../access/open-users.ts';
import type { KbConfig } from '../config.ts';
import { GRAPH_CONFIG_FILE } from '../graph/config.ts';
import { GRAPHS_DIR } from '../graph/store.ts';
import { KIT_ACTIVITY_FILE } from '../kit/activity.ts';
import { ID_PREFIX } from '../knowledge/types.ts';
import { USAGE_DIR } from '../usage/usage.ts';
import { LocalGit } from '../vault/git.ts';
import { exists, isInside, sha256Of } from './archivos.ts';
import { REPORTS_DIR } from '../service/month-reports.ts';
import { BackupCipher, ENCRYPTED_SUFFIX, MIN_PASSPHRASE_LENGTH, PASSPHRASE_VARIABLE, shortPassphrase, signatureSalt } from './cifrado.ts';
import { codeVersion, gitFailure, packageVersion } from './codigo.ts';

export const BUNDLE_FILE = 'vault.bundle';
/** Every commit of every branch of the server's own code (SC-2026-037): with it, a lost machine is not a lost server. */
export const CODE_BUNDLE_FILE = 'codigo.bundle';
/**
 * The tool that opens an encrypted file with Node alone. It goes in clear next to an encrypted backup:
 * the code travels encrypted inside it, and without the code nothing else could open it.
 */
export const DECRYPTOR_FILE = 'descifrar.mjs';
const DECRYPTOR_SOURCE = new URL('../../scripts/descifrar-respaldo.mjs', import.meta.url);
export const MANIFEST_FILE = 'manifiesto.json';
/** The manifest is signed from version 2 on (SC-2026-025); a version 1 one restores only when asked for expressly. */
export const MANIFEST_VERSION = 2;
/** Why there is no backup without a passphrase: it would leave the vault and `clave.key` in clear. */
export const NO_PASSPHRASE = `El respaldo va siempre cifrado: sin la clave del respaldo (${PASSPHRASE_VARIABLE}, o el secreto «respaldo» del supervisor) no se respalda`;
/** Why a short passphrase makes no new backup (SC-2026-040); the backups made with it still restore. */
export const SHORT_PASSPHRASE = `La clave del respaldo tiene menos de ${MIN_PASSPHRASE_LENGTH} caracteres: con ella no se respalda. Cámbiela por una más larga y conserve la anterior, que abre los respaldos ya hechos`;
/** What the graph builder graphs (SC-2026-002); the graphs themselves do not travel: the builder makes them again. */
export const GRAPH_CONFIG_IN_CONFIG = `${GRAPHS_DIR}/${GRAPH_CONFIG_FILE}`;
/**
 * The files of the configuration folder a backup carries. `tls/` stays on the server: the private key
 * never leaves it. `clave.key` does travel: without it, the second factors kept in the accounts
 * database cannot be used on the restored server (ADR-023), which is why backups are encrypted.
 */
export const CONFIG_FILES = ['kb.config.json', 'usuarios.json', KEY_FILE, GRAPH_CONFIG_IN_CONFIG];
/**
 * The state the server keeps beside its configuration that a restore must bring back: who was told what (SC-2026-051),
 * who has what assigned (052), the weeks of Salud (052), the reviews of access (055), the alerts of use (056), the saved
 * views (066), the days the maps were imported (067) and the merges waiting for an owner (060). What is derived (the
 * evidence, the integration of what was verified, the text of the documents) is made again and does not travel.
 */
export const STATE_FILES = [
  'avisos.json',
  'asignaciones.json',
  'salud-semanas.json',
  'revisiones-de-acceso.json',
  'alertas.json',
  'vistas.json',
  'mapas-bd.json',
  'integraciones.json',
] as const;
/** The users inside a backup: `usuarios.json`, or the export of the accounts database in the same form. */
export const USERS_IN_BACKUP = 'config/usuarios.json';
const FOLDER_PREFIX = 'kb-respaldo-';
/** `kb-respaldo-AAAAMMDD-HHMM`, with `-2`, `-3`… when the same minute already has one. */
const FOLDER_NAME = /^kb-respaldo-\d{8}-\d{4}(?:-\d+)?$/;
/**
 * The clear copies a backup, a test of a restore and a restore assemble in the temporary folder: the vault, the users
 * and `clave.key`, unencrypted (SC-2026-040). Each is removed when its run ends; `sweepStaging` removes the ones of a
 * process that died.
 */
export const STAGING_PREFIX = { backup: 'kb-respaldo-', test: 'kb-prueba-respaldo-', restore: 'kb-restaurar-' } as const;
/** The name `mkdtemp` gives a clear copy: one of those prefixes and six letters or digits, nothing else (SC-2026-048). */
const STAGING_NAME = new RegExp(`^(${Object.values(STAGING_PREFIX).join('|')})[A-Za-z0-9]{6}$`);
/**
 * The file a clear copy holds from its first moment (SC-2026-048): the name alone does not tell it from a folder someone
 * called `kb-respaldo-manual` (six letters too), and a sweep removes no folder without it.
 */
const CLEAR_COPY_MARK = '.kb-copia-en-claro';
/** A manifest heavier than this is not one a backup writes (a few kilobytes): it is another's, and is not read (SC-2026-048). */
export const MAX_MANIFEST_BYTES = 1_048_576;
/** The folders a pruning checks at most, the newest by name (SC-2026-048): each one costs a derivation of the key. */
export const MAX_CHECKED_FOLDERS = 200;
/** A clear copy older than this was left by a process that died: a backup takes under a minute. */
const STALE_STAGING_MS = 60 * 60_000;
const AUDIT_FILE = /^\d{4}-\d{2}\.jsonl$/;
/** The usage of the base: one file per month and the reads and reports (SC-2026-034). */
const USAGE_FILE = /^(\d{4}-\d{2}\.jsonl|lecturas\.json|reportes\.json|sin-resultado\.json)$/;

export interface BackupFile {
  /** Posix path inside the backup folder; when the backup is encrypted the file on disk is `<ruta>.enc`. */
  ruta: string;
  /** Size and hash of the content in clear. */
  bytes: number;
  sha256: string;
}

/** What a backup folder holds, as `manifiesto.json` records it; `kb restaurar` compares the restored copy against it. */
export interface BackupManifest {
  /** 2 since SC-2026-025: always encrypted and signed. A 1 was made before, maybe in clear, and is not signed. */
  version: 1 | 2;
  /** Which backup this is: a random name of its own (version 2). */
  id?: string;
  kb_mcp: string;
  creado: string;
  /** Every file in `archivos` is stored as `<ruta>.enc`, AES-256-GCM under the passphrase; always, from version 2. */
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
  /**
   * The server's code as `codigo.bundle` carries it: the commit its folder stood on, and how many of its
   * files were not committed (the bundle carries commits only). Absent when the backup carries no code.
   */
  codigo?: { commit: string; rama: string; commits: number; sin_confirmar: number };
  archivos: BackupFile[];
  /**
   * HMAC-SHA256 of the manifest's own text without this field, under a key derived from the passphrase with `sal`
   * (base64): changing a hash, a count or the list of files breaks it (version 2).
   */
  firma?: { sal: string; hmac: string };
}

export interface BackupOptions {
  config: KbConfig;
  /** Folder that receives one `kb-respaldo-…` folder per run; outside the vault and the configuration. */
  destination: string;
  /** Backups to keep in `destination`, newest first; nothing is removed when absent. */
  keep?: number;
  /** Encrypts every file of the backup; without it there is no backup (`NO_PASSPHRASE`), and nothing is written. */
  passphrase?: string;
  /**
   * The folder of the server's code, a git repository: every commit of every branch travels as
   * `codigo.bundle`, encrypted as everything else. Absent, the backup carries no code. With a folder that cannot
   * be bundled, the code stays out; the backup is made all the same, and its manifest says so in `problemas`.
   */
  codeDir?: string;
  /** Where the clear copy is assembled before encryption; the system's temporary folder by default. */
  tmpdir?: string;
  /** Where `KB_DB_PASSWORD` is read when the users live in the database; the process's by default. */
  env?: NodeJS.ProcessEnv;
  now?: Date;
  /** How the clear copy is removed at the end; `rm` by default. The tests make it fail. */
  removeFolder?: (folder: string) => Promise<void>;
}

export interface BackupResult {
  folder: string;
  manifest: BackupManifest;
  /** Bytes of content in clear. */
  bytes: number;
  /** Older backups removed to honor `keep`. */
  removed: string[];
  /**
   * Folders of the destination named like a backup that are not one of ours: not signed with this passphrase, not
   * named after their manifest, or a copy of another (SC-2026-048). Never counted nor removed.
   */
  foreign: string[];
  /** Folders named like a backup that the pruning did not check, past `MAX_CHECKED_FOLDERS`: left alone. */
  unchecked: string[];
  /** Where the clear copy stayed, when it could not be removed: someone has to remove it (SC-2026-048). */
  leftover?: string;
}

/** What the record of a backup says about the folders its pruning left alone, if any (SC-2026-040). */
export function foreignNotice(foreign: string[]): string | undefined {
  if (!foreign.length) return undefined;
  return `${foreign.length} carpeta(s) del destino con nombre de respaldo no son respaldos de esta clave (sin su firma, con otro nombre que el de su manifiesto o copia de otro) y no se tocan: ${foreign.join(', ')}`;
}

/** What the record says when the pruning left folders unchecked (SC-2026-048). */
export function uncheckedNotice(unchecked: string[]): string | undefined {
  if (!unchecked.length) return undefined;
  return `${unchecked.length} carpeta(s) del destino con nombre de respaldo no se revisaron: la poda mira a lo sumo ${MAX_CHECKED_FOLDERS} por respaldo, las más nuevas; revise el destino`;
}

/** What the record says when the clear copy could not be removed (SC-2026-048). */
export function leftoverNotice(folder: string): string {
  return `quedó una copia en claro (con los usuarios y clave.key) en ${folder}: bórrela a mano`;
}

/**
 * Removes a clear copy; when it cannot (an antivirus holds a file, a permission), it says so in the console and answers
 * the folder, instead of leaving the users and `clave.key` in clear without anyone knowing (SC-2026-048).
 */
export async function removeClearCopy(folder: string, remove = removeTree): Promise<string | undefined> {
  try {
    await remove(folder);
    return undefined;
  } catch (error) {
    console.error(`[kb] ${leftoverNotice(folder)} (${(error as NodeJS.ErrnoException).code ?? (error as Error).message})`);
    return folder;
  }
}

function removeTree(folder: string): Promise<void> {
  return rm(folder, { recursive: true, force: true, maxRetries: 3 });
}

/** A fresh folder in `tmpdir` for a clear copy (`prefix`: one of `STAGING_PREFIX`), marked as one, so that a sweep knows it. */
export async function clearCopyFolder(tmpdir: string, prefix: (typeof STAGING_PREFIX)[keyof typeof STAGING_PREFIX]): Promise<string> {
  await mkdir(tmpdir, { recursive: true });
  const folder = await mkdtemp(path.join(tmpdir, prefix));
  await writeFile(path.join(folder, CLEAR_COPY_MARK), '', 'utf8');
  return folder;
}

export class BackupError extends Error {}

/** The text a manifest is signed over: itself without its signature, as JSON in the order it was written. */
export function manifestText(manifest: BackupManifest): string {
  const { firma: _signature, ...unsigned } = manifest;
  return JSON.stringify(unsigned);
}

function stamp(now: Date): string {
  const two = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}${two(now.getMonth() + 1)}${two(now.getDate())}-${two(now.getHours())}${two(now.getMinutes())}`;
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

/**
 * The manifest of `folder` when it is signed with this passphrase (version 2); anything else is not one of ours. A
 * manifest heavier than a backup writes is not read (SC-2026-048).
 */
async function signedManifest(folder: string, cipher: BackupCipher): Promise<BackupManifest | undefined> {
  try {
    const file = path.join(folder, MANIFEST_FILE);
    if ((await stat(file)).size > MAX_MANIFEST_BYTES) return undefined;
    const manifest = JSON.parse(await readFile(file, 'utf8')) as BackupManifest;
    const { firma } = manifest;
    if (manifest.version !== 2 || typeof firma?.sal !== 'string' || typeof firma.hmac !== 'string') return undefined;
    return (await cipher.verify(manifestText(manifest), Buffer.from(firma.sal, 'base64'), firma.hmac)) ? manifest : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Whether `name` is the folder of a backup made at `creado`: its minute (in this machine's time, as it was named),
 * with `-2`, `-3`… when that minute already had one. The signature covers `creado`, not the folder's name.
 */
function namedAfter(name: string, creado: unknown): boolean {
  const made = typeof creado === 'string' ? new Date(creado) : undefined;
  if (made === undefined || Number.isNaN(made.getTime())) return false;
  const base = `${FOLDER_PREFIX}${stamp(made)}`;
  return name === base || (name.startsWith(`${base}-`) && /^\d+$/.test(name.slice(base.length + 1)));
}

/**
 * Removes the oldest backups of `destination` so that `keep` remain; the one just made always stays. Only our own
 * count and go: signed with this passphrase (SC-2026-040), named after the `creado` of their manifest, and each
 * backup once (SC-2026-048); they are ordered by that `creado`, not by their names. A folder that only bears the name
 * of a backup, one made with another passphrase, or a copy of a real one under another name, is left alone and
 * returned in `foreign`: a stranger with write access to the destination cannot push the real backups out. Past
 * `MAX_CHECKED_FOLDERS`, the older names are not checked, and are returned in `unchecked`.
 */
async function prune(
  destination: string,
  current: { folder: string; manifest: BackupManifest },
  keep: number,
  cipher: BackupCipher,
): Promise<{ removed: string[]; foreign: string[]; unchecked: string[] }> {
  const currentName = path.basename(current.folder);
  const others = (await readdir(destination, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && FOLDER_NAME.test(entry.name) && entry.name !== currentName)
    .map((entry) => entry.name)
    .sort()
    .reverse();
  const foreign: string[] = [];
  const signed: Array<{ name: string; manifest: BackupManifest }> = [];
  for (const name of others.slice(0, MAX_CHECKED_FOLDERS)) {
    const manifest = await signedManifest(path.join(destination, name), cipher);
    if (manifest !== undefined && namedAfter(name, manifest.creado)) signed.push({ name, manifest });
    else foreign.push(name);
  }
  // A backup counts once: of the folders that hold the same one, the first name of its minute is the original.
  const seen = new Set([current.manifest.id]);
  const own = [{ name: currentName, made: Date.parse(current.manifest.creado) }];
  for (const { name, manifest } of signed.sort((a, b) => (a.name < b.name ? -1 : 1))) {
    if (seen.has(manifest.id)) {
      foreign.push(name);
      continue;
    }
    seen.add(manifest.id);
    own.push({ name, made: Date.parse(manifest.creado) });
  }
  own.sort((a, b) => b.made - a.made || (a.name < b.name ? 1 : -1));
  const removed: string[] = [];
  for (const { name } of own.slice(keep)) {
    if (name === currentName) continue;
    await rm(path.join(destination, name), { recursive: true, force: true, maxRetries: 3 });
    removed.push(name);
  }
  return { removed, foreign: foreign.sort().reverse(), unchecked: others.slice(MAX_CHECKED_FOLDERS) };
}

/**
 * Removes from `tmpdir` the clear copies older than an hour that a backup, a test or a restore left when its process
 * died (SC-2026-040); younger ones may belong to a run in progress, here or in another console. Only folders named as
 * `mkdtemp` names them and holding the mark of a clear copy (SC-2026-048): a backup folder (`kb-respaldo-AAAAMMDD-HHMM`)
 * or a folder someone named `kb-respaldo-manual` is never one of them. One that cannot be removed is said in the
 * console and the sweep goes on. Returns the names removed. File times are the machine's, so `now` is the real clock.
 */
export async function sweepStaging(tmpdir: string, now = Date.now(), remove = removeTree): Promise<string[]> {
  const entries = await readdir(tmpdir, { withFileTypes: true }).catch(() => []);
  const removed: string[] = [];
  for (const entry of entries) {
    if (!entry.isDirectory() || !STAGING_NAME.test(entry.name)) continue;
    const folder = path.join(tmpdir, entry.name);
    if (!(await exists(path.join(folder, CLEAR_COPY_MARK)))) continue;
    const info = await stat(folder).catch(() => undefined);
    if (!info || now - info.mtimeMs <= STALE_STAGING_MS) continue;
    if ((await removeClearCopy(folder, remove)) === undefined) removed.push(entry.name);
  }
  return removed;
}

/**
 * The sha256 of `descifrar.mjs` as this code copies it into every backup (SC-2026-040). The copy travels in clear and
 * outside the signature, so whoever opens a backup on a new machine compares it with this value, kept apart from the
 * backups, before running it with the passphrase in its environment.
 */
export function decryptorSha256(): Promise<string> {
  return sha256Of(fileURLToPath(DECRYPTOR_SOURCE));
}

/**
 * Copies what the server needs to come back on another machine: every commit of the vault (a git
 * bundle), the configuration and the users, and the audit log with the head of its hash chain. It
 * only reads: the vault stays as it is, nothing is audited, and no administrator has to be identified,
 * so a scheduled task never stops backing up because a token expired. The chain is verified on the copy,
 * which may end in a line the server was still writing; such a line is skipped and reported. Users that
 * live in the database (ADR-023) travel as the `usuarios.json` they came from; a database that does not
 * answer leaves them out, the backup is made all the same, and its manifest says so in `problemas`.
 *
 * Always encrypted (SC-2026-025): without a passphrase nothing is written. Nothing reaches the destination in
 * clear (a synced folder keeps every file it ever sees): the copy is assembled in a temporary folder and only its
 * encrypted form is written there. The files in clear next to it are the manifest, signed with the passphrase so
 * that nobody can change it unnoticed, and the tool that decrypts (`descifrar.mjs`), which holds no secret.
 *
 * With `codeDir`, the server's own code travels too, as a second bundle (SC-2026-037).
 */
export async function createBackup({
  config,
  destination,
  keep,
  passphrase,
  codeDir,
  tmpdir = os.tmpdir(),
  env = process.env,
  now = new Date(),
  removeFolder = removeTree,
}: BackupOptions): Promise<BackupResult> {
  if (!passphrase) throw new BackupError(NO_PASSPHRASE);
  if (shortPassphrase(passphrase)) throw new BackupError(SHORT_PASSPHRASE);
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
  let staging: string | undefined;
  let result: BackupResult;
  try {
    staging = await clearCopyFolder(tmpdir, STAGING_PREFIX.backup);
    await git.bundle(path.join(staging, BUNDLE_FILE));
    const [commit, rama, commits, tree, pending] = await Promise.all([git.head(), git.branch(), git.commitCount(), git.listTree(), git.changedPaths()]);

    await mkdir(path.join(staging, 'config'));
    const copied: string[] = [];
    for (const name of CONFIG_FILES) {
      const source = path.join(config.configDir, name);
      if (!(await exists(source))) continue;
      await mkdir(path.dirname(path.join(staging, 'config', name)), { recursive: true });
      await copyFile(source, path.join(staging, 'config', name));
      copied.push(`config/${name}`);
    }
    // How the base is used (SC-2026-034) and who has which kit (SC-2026-033): counters, written by the server.
    const usage = (await readdir(path.join(config.configDir, USAGE_DIR)).catch(() => [] as string[])).filter((name) => USAGE_FILE.test(name)).sort();
    // The monthly reports saved (SC-2026-059).
    const reports = (await readdir(path.join(config.configDir, REPORTS_DIR)).catch(() => [] as string[]))
      .filter((name) => /^\d{4}-\d{2}\.json$/.test(name))
      .sort();
    for (const name of [
      ...usage.map((file) => `${USAGE_DIR}/${file}`),
      ...reports.map((file) => `${REPORTS_DIR}/${file}`),
      ...((await exists(path.join(config.configDir, KIT_ACTIVITY_FILE))) ? [KIT_ACTIVITY_FILE] : []),
      // The state of stage 8, each file that exists.
      ...(await Promise.all(STATE_FILES.map(async (name) => ((await exists(path.join(config.configDir, name))) ? [name] : [])))).flat(),
    ]) {
      await mkdir(path.dirname(path.join(staging, 'config', name)), { recursive: true });
      await copyFile(path.join(config.configDir, name), path.join(staging, 'config', name));
      copied.push(`config/${name}`);
    }
    // A usuarios.json still there was never migrated: those are the users, and it travels as it is.
    let usersProblem: string | undefined;
    if (config.auth.database && !copied.includes(USERS_IN_BACKUP)) {
      try {
        const records = await exportUsers(config.auth.database, env);
        await writeFile(path.join(staging, USERS_IN_BACKUP), JSON.stringify(records, null, 2), { encoding: 'utf8', mode: 0o600 });
        copied.push(USERS_IN_BACKUP);
      } catch (error) {
        usersProblem = `los usuarios de la base no se respaldaron: ${(error as Error).message}`;
      }
    }

    await mkdir(path.join(staging, 'auditoria'));
    const months = (await readdir(path.join(config.configDir, 'auditoria')).catch(() => [] as string[])).filter((name) => AUDIT_FILE.test(name)).sort();
    for (const name of months) await copyFile(path.join(config.configDir, 'auditoria', name), path.join(staging, 'auditoria', name));
    // The daily anchors of the chain go with it (SC-2026-032): a copy of them outside the machine.
    const anchored = await copyFile(path.join(config.configDir, 'auditoria', ANCHORS_FILE), path.join(staging, 'auditoria', ANCHORS_FILE)).then(
      () => true,
      (error: NodeJS.ErrnoException) => {
        if (error.code !== 'ENOENT') throw error;
        return false;
      },
    );
    // The chain is checked with the key it travels with, in `config/`.
    const audit = new AuditLog(staging, { keyDir: path.join(staging, 'config') });
    const verification = await audit.verify();
    const cabeza = await audit.head();

    let codigo: BackupManifest['codigo'];
    let codeProblem: string | undefined;
    if (codeDir !== undefined) {
      const code = await codeVersion(codeDir);
      try {
        if (code.problema !== undefined) throw new Error(code.problema);
        await new LocalGit(code.carpeta).bundle(path.join(staging, CODE_BUNDLE_FILE));
        codigo = { commit: code.commit ?? '', rama: code.rama ?? '', commits: code.commits ?? 0, sin_confirmar: code.sin_confirmar ?? 0 };
      } catch (error) {
        await rm(path.join(staging, CODE_BUNDLE_FILE), { force: true });
        codeProblem = `el código del servidor no se respaldó (${code.carpeta}): ${gitFailure(error)}`;
      }
    }

    const archivos: BackupFile[] = [];
    const auditFiles = [...months, ...(anchored ? [ANCHORS_FILE] : [])].map((name) => `auditoria/${name}`);
    for (const ruta of [BUNDLE_FILE, ...(codigo ? [CODE_BUNDLE_FILE] : []), ...copied, ...auditFiles]) {
      const file = path.join(staging, ruta);
      archivos.push({ ruta, bytes: (await stat(file)).size, sha256: await sha256Of(file) });
    }

    const cipher = new BackupCipher(passphrase);
    for (const { ruta } of archivos) {
      const sealed = path.join(folder, `${ruta}${ENCRYPTED_SUFFIX}`);
      await mkdir(path.dirname(sealed), { recursive: true });
      await cipher.encrypt(path.join(staging, ruta), sealed);
    }
    await copyFile(DECRYPTOR_SOURCE, path.join(folder, DECRYPTOR_FILE));

    const problemas = [
      ...(problem ? [`el vault no admite escrituras: ${problem.detail}`] : []),
      ...(verification.brokenAt ? [`la cadena de auditoría está rota en ${verification.brokenAt}`] : []),
      ...(usersProblem ? [usersProblem] : []),
      ...(codeProblem ? [codeProblem] : []),
    ];
    const unsigned: BackupManifest = {
      version: MANIFEST_VERSION,
      id: randomBytes(8).toString('hex'),
      kb_mcp: await packageVersion(),
      creado: now.toISOString(),
      cifrado: true,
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
      ...(codigo ? { codigo } : {}),
      archivos,
    };
    const salt = signatureSalt();
    const manifest: BackupManifest = {
      ...unsigned,
      firma: { sal: salt.toString('base64'), hmac: await cipher.sign(manifestText(unsigned), salt) },
    };
    await writeFile(path.join(folder, MANIFEST_FILE), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
    const pruned = keep === undefined ? { removed: [], foreign: [], unchecked: [] } : await prune(target, { folder, manifest }, keep, cipher);
    result = { folder, manifest, bytes: archivos.reduce((total, file) => total + file.bytes, 0), ...pruned };
  } catch (error) {
    // A backup cut short would look like a good one to whoever restores it.
    await rm(folder, { recursive: true, force: true, maxRetries: 3 }).catch(() => undefined);
    if (staging !== undefined) await removeClearCopy(staging, removeFolder);
    throw error;
  }
  const leftover = staging === undefined ? undefined : await removeClearCopy(staging, removeFolder);
  return leftover === undefined ? result : { ...result, leftover };
}
