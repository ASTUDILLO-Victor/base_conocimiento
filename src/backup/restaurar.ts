import { chmod, copyFile, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { AuditLog } from '../access/audit.ts';
import { KEY_FILE } from '../access/crypto-box.ts';
import { GRAPHS_DIR } from '../graph/store.ts';
import { KIT_ACTIVITY_FILE } from '../kit/activity.ts';
import { USAGE_DIR } from '../usage/usage.ts';
import { LocalGit } from '../vault/git.ts';
import { VaultRepository } from '../vault/repository.ts';
import { exists, isInside, sha256Of } from './archivos.ts';
import { BackupCipher, CipherError, ENCRYPTED_SUFFIX, PASSPHRASE_VARIABLE } from './cifrado.ts';
import { CONFIG_KEYS, configProblems, withValueAt } from '../config.ts';
import {
  BUNDLE_FILE,
  type BackupManifest,
  CODE_BUNDLE_FILE,
  countEntries,
  GRAPH_CONFIG_IN_CONFIG,
  MANIFEST_FILE,
  STATE_FILES,
  clearCopyFolder,
  manifestText,
  removeClearCopy,
  STAGING_PREFIX,
  USERS_IN_BACKUP,
} from './respaldo.ts';

/** Where the users of the backup wait when the restored configuration keeps them in the database. */
export const USERS_SET_ASIDE = 'usuarios.json.respaldo';

export interface RestoreOptions {
  /** A `kb-respaldo-…` folder, compared against its manifest, or a bare `.bundle` file, with nothing to compare. */
  source: string;
  /** A folder that does not exist yet or holds nothing: the vault is rebuilt there. */
  vaultDir: string;
  /** Same, for `kb.config.json`, the users and the audit log; absent, only the vault is restored. */
  configDir?: string;
  /** Same, for the server's own code, cloned from `codigo.bundle` with every branch; the backup must carry it. */
  codeDir?: string;
  passphrase?: string;
  /** Where an encrypted backup is decrypted before use; the system's temporary folder by default. */
  tmpdir?: string;
  /**
   * Restores a backup made before its manifest was signed (version 1, SC-2026-025), which nothing proves untouched:
   * only when asked for expressly (`kb restaurar --sin-firma`), after checking where it came from.
   */
  acceptUnsigned?: boolean;
  /**
   * Keeps the keys of the installation the backup carries (`auth.database`, `trustProxy`, `admin.enabled`, `tls`):
   * they belong to the machine it came from. Without it, they stay out of the restored `kb.config.json`, which names
   * them in `instalacionOmitida`, and the new machine sets its own (`kb restaurar --con-instalacion`).
   */
  keepInstallation?: boolean;
}

/** One fact the manifest recorded, next to what the restored copy shows. */
export interface Comparison {
  campo: string;
  esperado: string;
  encontrado: string;
  coincide: boolean;
}

export interface RestoreResult {
  vaultDir: string;
  configDir?: string;
  codeDir?: string;
  manifest?: BackupManifest;
  commit: string;
  commits: number;
  entradas: Record<string, number>;
  comparaciones: Comparison[];
  /** Every comparison matches; a bare bundle has none, so it is always complete. */
  ok: boolean;
  /**
   * The users of the backup, set aside (`usuarios.json.respaldo`) because the restored configuration
   * keeps them in the database: only for when the database is the one lost (`kb usuarios migrar`).
   */
  usersSetAside?: string;
  /** The keys of the installation the backup carried and the restored configuration left out (see `keepInstallation`). */
  instalacionOmitida?: string[];
}

export class RestoreError extends Error {}

/**
 * The keys of the installation a restored configuration leaves out unless asked for, with the ones that cannot
 * stay without them: the cut of the personal tokens needs the accounts' database, and `tls` goes whole.
 */
const INSTALLATION_KEYS = [
  ...CONFIG_KEYS.filter(({ applies, key }) => applies === 'instalacion' && key !== 'vaultDir' && !key.startsWith('tls.')).map(({ key }) => key),
  'tls',
  'auth.personalTokensUntil',
];

async function readManifest(folder: string): Promise<BackupManifest> {
  const file = path.join(folder, MANIFEST_FILE);
  if (!(await exists(file))) throw new RestoreError(`${folder} no es una carpeta de respaldo: falta ${MANIFEST_FILE}`);
  let manifest: Partial<BackupManifest>;
  try {
    manifest = JSON.parse(await readFile(file, 'utf8')) as Partial<BackupManifest>;
  } catch (error) {
    throw new RestoreError(`${file}: ${(error as Error).message}`);
  }
  if (
    (manifest.version !== 1 && manifest.version !== 2) ||
    !Array.isArray(manifest.archivos) ||
    typeof manifest.cifrado !== 'boolean' ||
    typeof manifest.commit !== 'string'
  ) {
    throw new RestoreError(`${file} no tiene la forma de un manifiesto de kb respaldo (versión 1 o 2)`);
  }
  const routes = (manifest.archivos as unknown[]).map((one) => (one as { ruta?: unknown } | null)?.ruta);
  const outside = routes.findIndex((ruta) => !insideRoute(ruta));
  if (outside >= 0) {
    throw new RestoreError(`${file} nombra un archivo fuera de la carpeta del respaldo (${JSON.stringify(routes[outside] ?? null)}): no se restaura`);
  }
  return manifest as BackupManifest;
}

/**
 * Whether a `ruta` of the manifest stays inside the backup folder: relative, with `/`, and without `.`, `..`, empty
 * parts or a drive (SC-2026-040). Checked before anything is decrypted or copied, signed or not: an unsigned manifest
 * (version 1, `--sin-firma`) proves nothing about who wrote it.
 */
function insideRoute(ruta: unknown): boolean {
  if (typeof ruta !== 'string' || ruta.includes('\\') || ruta.includes('\0') || /^[A-Za-z]:/.test(ruta)) return false;
  return ruta.split('/').every((part) => part !== '' && part !== '.' && part !== '..');
}

interface Claimed {
  folder: string;
  existed: boolean;
}

/** A folder that takes part of the copy: created if missing, and it must hold nothing. */
async function claim(folder: string, what: string): Promise<Claimed> {
  const existed = await exists(folder);
  if (!(await new VaultRepository(folder).prepareEmptyRoot()))
    throw new RestoreError(`La carpeta ${folder} no está vacía; ${what} se restaura en una carpeta nueva`);
  return { folder, existed };
}

/** After a failure: what was written goes, and the folder too unless it was there before. */
async function release({ folder, existed }: Claimed): Promise<void> {
  await rm(folder, { recursive: true, force: true, maxRetries: 3 }).catch(() => undefined);
  if (existed) await mkdir(folder, { recursive: true }).catch(() => undefined);
}

/**
 * A manifest of version 2 is signed with the passphrase: a wrong passphrase, a changed hash, count or list of files,
 * or a file of the list taken from another backup, and nothing is decrypted. One of version 1 has no signature: it
 * restores only when asked for expressly.
 */
async function checkSignature(manifest: BackupManifest, passphrase: string | undefined, acceptUnsigned: boolean, file: string): Promise<void> {
  if (manifest.version === 1) {
    if (acceptUnsigned) return;
    throw new RestoreError(
      `${file} es de un respaldo anterior a la firma del manifiesto (versión 1): nada prueba que no lo hayan cambiado; se restaura solo con --sin-firma, después de comprobar de dónde salió`,
    );
  }
  if (!manifest.firma || typeof manifest.firma.sal !== 'string' || typeof manifest.firma.hmac !== 'string') {
    throw new RestoreError(`${file} no está firmado: el respaldo fue alterado`);
  }
  if (passphrase === undefined) throw new RestoreError(`El respaldo está cifrado: defina la variable ${PASSPHRASE_VARIABLE} con su clave`);
  const valid = await new BackupCipher(passphrase).verify(manifestText(manifest), Buffer.from(manifest.firma.sal, 'base64'), manifest.firma.hmac);
  if (!valid) {
    throw new RestoreError(`La firma de ${MANIFEST_FILE} no es válida: la clave no corresponde a este respaldo, o el manifiesto fue alterado`);
  }
}

/** Every file of the manifest, decrypted into `staging` with the same layout. */
async function decryptInto(from: string, manifest: BackupManifest, passphrase: string, staging: string): Promise<void> {
  const cipher = new BackupCipher(passphrase);
  for (const { ruta } of manifest.archivos) {
    const sealed = path.join(from, `${ruta}${ENCRYPTED_SUFFIX}`);
    if (!(await exists(sealed))) throw new RestoreError(`Falta ${ruta}${ENCRYPTED_SUFFIX} en el respaldo`);
    const target = path.join(staging, ruta);
    await mkdir(path.dirname(target), { recursive: true });
    try {
      await cipher.decrypt(sealed, target);
    } catch (error) {
      if (error instanceof CipherError) throw new RestoreError(`${ruta}${ENCRYPTED_SUFFIX}: ${error.message}`);
      throw error;
    }
  }
}

/** Size and sha256 of every file against the manifest, before anything is cloned or copied. */
async function verifyFiles(clear: string, manifest: BackupManifest): Promise<void> {
  for (const file of manifest.archivos) {
    const full = path.join(clear, file.ruta);
    const info = await stat(full).catch(() => undefined);
    if (!info) throw new RestoreError(`Falta ${file.ruta} en el respaldo`);
    if (info.size !== file.bytes || (await sha256Of(full)) !== file.sha256) {
      throw new RestoreError(`${file.ruta}: el contenido no coincide con el manifiesto (sha256 distinto): el respaldo está dañado o fue alterado`);
    }
  }
}

/**
 * `kb.config.json` pointing at the restored vault with everything else as it was, plus the users and the
 * audit log. With "auth.database" the users live in the database, which outlives the server: the copy is
 * set aside, or the server would refuse to start with a usuarios.json not migrated. Returns that copy.
 */
async function restoreConfig(
  clear: string | undefined,
  manifest: BackupManifest | undefined,
  config: string,
  vault: string,
  keepInstallation: boolean,
): Promise<{ setAside?: string; omitted: string[] }> {
  const files = manifest?.archivos.map((file) => file.ruta) ?? [];
  let settings: Record<string, unknown> = {};
  if (clear !== undefined && files.includes('config/kb.config.json')) {
    try {
      settings = JSON.parse(await readFile(path.join(clear, 'config', 'kb.config.json'), 'utf8')) as Record<string, unknown>;
    } catch (error) {
      throw new RestoreError(`config/kb.config.json del respaldo: ${(error as Error).message}`);
    }
  }
  // The vault moved; the keys of the installation belong to the origin machine and stay out unless asked for.
  let restored: Record<string, unknown> = { ...settings, vaultDir: vault };
  const omitted: string[] = [];
  if (!keepInstallation) {
    for (const key of INSTALLATION_KEYS) {
      const without = withValueAt(restored, key, undefined);
      if (JSON.stringify(without) !== JSON.stringify(restored)) omitted.push(key);
      restored = without;
    }
  }
  // The same checks the server starts with: a configuration it would refuse is never written (SC-2026-025).
  const problems = configProblems(restored);
  if (problems.length) {
    throw new RestoreError(`config/kb.config.json del respaldo no pasa las reglas: ${problems.map(({ clave, mensaje }) => `${clave}: ${mensaje}`).join('; ')}`);
  }
  await writeFile(path.join(config, 'kb.config.json'), `${JSON.stringify(restored, null, 2)}\n`, 'utf8');
  let setAside: string | undefined;
  if (clear !== undefined && files.includes(USERS_IN_BACKUP)) {
    const auth = restored['auth'];
    const inDatabase = typeof auth === 'object' && auth !== null && 'database' in auth;
    const target = path.join(config, inDatabase ? USERS_SET_ASIDE : 'usuarios.json');
    await copyFile(path.join(clear, USERS_IN_BACKUP), target);
    if (inDatabase) setAside = target;
  }
  // The key of the second factors: the same server, the same codes (ADR-023).
  if (clear !== undefined && files.includes(`config/${KEY_FILE}`)) {
    await copyFile(path.join(clear, 'config', KEY_FILE), path.join(config, KEY_FILE));
    await chmod(path.join(config, KEY_FILE), 0o600);
  }
  // What the graph builder graphs; the graphs come back when it builds them again.
  if (clear !== undefined && files.includes(`config/${GRAPH_CONFIG_IN_CONFIG}`)) {
    await mkdir(path.join(config, GRAPHS_DIR), { recursive: true });
    await copyFile(path.join(clear, 'config', GRAPH_CONFIG_IN_CONFIG), path.join(config, GRAPH_CONFIG_IN_CONFIG));
  }
  await mkdir(path.join(config, 'auditoria'));
  for (const ruta of files.filter((file) => file.startsWith('auditoria/'))) await copyFile(path.join(clear!, ruta), path.join(config, ruta));
  // The usage of the base and who has which kit (SC-2026-033, SC-2026-034), and the state of stage 8.
  for (const ruta of files.filter(
    (file) =>
      file.startsWith(`config/${USAGE_DIR}/`) ||
      file.startsWith('config/informes/') ||
      file === `config/${KIT_ACTIVITY_FILE}` ||
      // The state of stage 8: the notices, the assignments, the alerts, the views and the rest of STATE_FILES.
      STATE_FILES.some((name) => file === `config/${name}`),
  )) {
    const target = path.join(config, ruta.slice('config/'.length));
    await mkdir(path.dirname(target), { recursive: true });
    await copyFile(path.join(clear!, ruta), target);
  }
  return { ...(setAside ? { setAside } : {}), omitted };
}

/**
 * Rebuilds a vault (and, if asked, its configuration) from a backup, in folders that hold nothing: a
 * restore never lands on top of a vault in use. With a manifest, every file is checked by size and
 * sha256 before the clone, and the copy is then compared fact by fact (commit, commits, entries by
 * type, audit records and chain head) so the drill ends with a verdict and not with a feeling. The code,
 * when asked for, is cloned with every branch and compared by its commit.
 */
export async function restoreBackup({
  source,
  vaultDir,
  configDir,
  codeDir,
  passphrase,
  tmpdir = os.tmpdir(),
  acceptUnsigned = false,
  keepInstallation = false,
}: RestoreOptions): Promise<RestoreResult> {
  const from = path.resolve(source);
  const vault = path.resolve(vaultDir);
  const config = configDir === undefined ? undefined : path.resolve(configDir);
  const code = codeDir === undefined ? undefined : path.resolve(codeDir);
  const info = await stat(from).catch(() => undefined);
  if (!info) throw new RestoreError(`No existe ${from}`);
  const bare = info.isFile();
  if (bare && !from.endsWith('.bundle')) throw new RestoreError(`${from} no es una carpeta de respaldo ni un archivo .bundle`);
  const manifest = bare ? undefined : await readManifest(from);
  if (manifest?.cifrado && passphrase === undefined) throw new RestoreError(`El respaldo está cifrado: defina la variable ${PASSPHRASE_VARIABLE} con su clave`);
  if (manifest) await checkSignature(manifest, passphrase, acceptUnsigned, path.join(from, MANIFEST_FILE));
  if (code !== undefined && !manifest?.codigo)
    throw new RestoreError('Este respaldo no lleva el código del servidor: no hay qué restaurar en la carpeta del código');
  // The copy must not swallow its own source: a target folder never holds the backup, nor lives inside a backup folder.
  const overlaps = (folder: string) => isInside(from, folder) || (!bare && isInside(folder, from));
  const targets: Array<[string, string]> = [
    ['el vault', vault],
    ...(config === undefined ? [] : [['la configuración', config] as [string, string]]),
    ...(code === undefined ? [] : [['el código', code] as [string, string]]),
  ];
  for (const [what, folder] of targets) {
    if (overlaps(folder)) throw new RestoreError(`La carpeta para ${what} (${folder}) no puede estar dentro del respaldo ni contenerlo`);
  }
  for (const [index, [, one]] of targets.entries()) {
    for (const [, other] of targets.slice(index + 1)) {
      if (isInside(one, other) || isInside(other, one)) {
        throw new RestoreError('El vault, la configuración y el código van en carpetas distintas, ninguna dentro de la otra');
      }
    }
  }

  // Both folders are claimed before anything is written: a restore that cannot finish leaves nothing behind.
  const claimed: Claimed[] = [];
  let staging: string | undefined;
  try {
    for (const [what, folder] of targets) claimed.push(await claim(folder, what));
    let clear = bare ? undefined : from;
    if (manifest?.cifrado) {
      staging = await clearCopyFolder(tmpdir, STAGING_PREFIX.restore);
      await decryptInto(from, manifest, passphrase!, staging);
      clear = staging;
    }
    if (manifest) await verifyFiles(clear!, manifest);

    const git = await LocalGit.cloneBundle(bare ? from : path.join(clear!, BUNDLE_FILE), vault);
    const [commit, rama, commits, tree] = await Promise.all([git.head(), git.branch(), git.commitCount(), git.listTree()]);
    const entradas = countEntries(tree);
    const comparaciones: Comparison[] = [];
    const compare = (campo: string, esperado: string | number, encontrado: string | number) => {
      comparaciones.push({ campo, esperado: String(esperado), encontrado: String(encontrado), coincide: String(esperado) === String(encontrado) });
    };
    if (manifest) {
      compare('commit', manifest.commit, commit);
      compare('rama', manifest.rama, rama);
      compare('commits', manifest.commits, commits);
      for (const [tipo, count] of Object.entries(manifest.entradas)) {
        if (count || entradas[tipo]) compare(`entradas ${tipo}`, count, entradas[tipo] ?? 0);
      }
    }
    let usersSetAside: string | undefined;
    let omitted: string[] = [];
    if (config !== undefined) {
      const restored = await restoreConfig(clear, manifest, config, vault, keepInstallation);
      usersSetAside = restored.setAside;
      omitted = restored.omitted;
      if (manifest) {
        const audit = new AuditLog(config);
        const verification = await audit.verify();
        compare('auditoría: registros', manifest.auditoria.registros, verification.records);
        compare('auditoría: cabeza', manifest.auditoria.cabeza, await audit.head());
        const recorded = manifest.auditoria.rota_en ? `rota en ${manifest.auditoria.rota_en}` : 'íntegra';
        compare('auditoría: cadena', recorded, verification.ok ? 'íntegra' : `rota en ${verification.brokenAt}`);
      }
    }
    if (code !== undefined && manifest?.codigo) {
      const cloned = await LocalGit.cloneBundle(path.join(clear!, CODE_BUNDLE_FILE), code, {}, { allBranches: true });
      compare('código: commit', manifest.codigo.commit, await cloned.head());
      compare('código: commits', manifest.codigo.commits, await cloned.commitCount());
    }
    return {
      vaultDir: vault,
      ...(config === undefined ? {} : { configDir: config }),
      ...(code === undefined ? {} : { codeDir: code }),
      ...(manifest ? { manifest } : {}),
      commit,
      commits,
      entradas,
      comparaciones,
      ok: comparaciones.every((comparison) => comparison.coincide),
      ...(usersSetAside ? { usersSetAside } : {}),
      ...(omitted.length ? { instalacionOmitida: omitted } : {}),
    };
  } catch (error) {
    for (const folder of claimed.reverse()) await release(folder);
    throw error;
  } finally {
    // The clear copy of the restore: if it cannot go, the console says where it stayed (SC-2026-048).
    if (staging !== undefined) await removeClearCopy(staging);
  }
}
