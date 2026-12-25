import { randomBytes } from 'node:crypto';
import { lookup } from 'node:dns/promises';
import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import { isIP } from 'node:net';
import path from 'node:path';
import type { ConfigChange } from '../access/audit.ts';
import { LOOPBACK_NETWORKS, networkCheck } from '../access/networks.ts';
import type { Actor } from '../access/roles.ts';
import {
  CONFIG_FILE_NAME,
  CONFIG_KEYS,
  type ConfigApplication,
  type ConfigKey,
  type ConfigKind,
  configProblems,
  ENVIRONMENT_KEYS,
  type KbConfig,
  panelExposureIssue,
  resolveConfig,
  valueAt,
  withValueAt,
} from '../config.ts';
import { whenFree } from '../graph/json-file.ts';
import { checkCertificate, MAX_CERTIFICATE_BYTES, readCertificate, runningCertificate } from './certificate.ts';
import { now, requireWholeServer, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { requireConfirmation } from './high-risk.ts';
import { trackOperation } from './tracking.ts';

/**
 * Sistema → Servidor → Configuración (SC-2026-024): every key of `kb.config.json`, with its value, where it comes
 * from and when it applies; changing them and the TLS certificate from the panel. A change is checked as the whole
 * file the server would start with, written whole and renamed over the old one (the old one stays as
 * `kb.config.json.anterior`), and audited key by key with its value before and after. The keys that apply on saving
 * change the configuration the server runs with, in place: every part of the server holds that same object. The rest
 * wait for «Reiniciar», whose supervisor brings the last configuration that started back when a new one does not
 * (SC-2026-023). Both writes are of high risk (SC-2026-016) and of an administrator of every project.
 */

/** The version of `kb.config.json` before the last change from the panel. */
export const PREVIOUS_CONFIG_SUFFIX = '.anterior';

const KEY_OF = new Map<string, ConfigKey>(CONFIG_KEYS.map((key) => [key.key, key]));

export interface ConfigKeyView {
  clave: string;
  /** What the file says, over the values by default; null when nothing sets it. */
  valor: unknown;
  origen: 'archivo' | 'omision' | 'entorno';
  aplica: ConfigApplication;
  tipo: ConfigKind;
  ayuda: string;
  /** What the server runs with, when the file says something else: the change waits for a restart. */
  en_uso?: unknown;
}

export interface ServerConfigView {
  claves: ConfigKeyView[];
  pendiente_de_reinicio: string[];
  /** The certificate the server runs with. */
  certificado?: { vence: string; sujeto: string };
  /** A new certificate the file names and the server takes on restarting. */
  certificado_nuevo?: { vence: string; sujeto: string };
  /** People without a password, who lose their access when `auth.personalTokensUntil` comes; only with the accounts in the database. */
  sin_contrasena?: number;
  /** The file does not pass its own checks (edited by hand after the start): what is wrong. */
  problema?: string;
}

/** Where the panel request that changes the configuration comes from: the client's address and the server's one it reached. */
export interface Origin {
  address?: string;
  local?: string;
}

function configFile(config: KbConfig): string {
  return path.join(config.configDir, CONFIG_FILE_NAME);
}

/** The file as it is: its text (for the previous version) and its content; an empty one while it does not exist. */
async function readCurrent(file: string): Promise<{ text?: string; raw: Record<string, unknown> }> {
  let text: string;
  try {
    text = await whenFree(file, 'leer', () => readFile(file, 'utf8'));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { raw: {} };
    throw error;
  }
  try {
    const raw = JSON.parse(text) as unknown;
    if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('no es un objeto');
    return { text, raw: raw as Record<string, unknown> };
  } catch (error) {
    throw new KbError('INVALID_ARGUMENT', `${CONFIG_FILE_NAME} no es JSON válido (${(error as Error).message}): corríjalo en la máquina del servidor`);
  }
}

/** The configuration a file would start the server with; undefined, with why, when it would not start. */
function resolved(raw: Record<string, unknown>, config: KbConfig): { config?: KbConfig; problem?: string } {
  try {
    return { config: resolveConfig(raw, config.configDir) };
  } catch (error) {
    return { problem: (error as Error).message };
  }
}

/** Two values of a key are the same when they read the same as JSON; undefined and null are both «nothing». */
function same(a: unknown, b: unknown): boolean {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}

/** The keys whose value in the file is not the one the server runs with. */
function pendingKeys(running: KbConfig, file: KbConfig | undefined): string[] {
  if (!file) return [];
  return CONFIG_KEYS.filter(({ key }) => !same(valueAt(file, key), valueAt(running, key))).map(({ key }) => key);
}

function certificateView(info: { subject: string; expiresAt: Date } | undefined) {
  return info ? { vence: info.expiresAt.toISOString(), sujeto: info.subject } : undefined;
}

/** The persons (not service accounts) still active without a password: the ones a cut of the personal tokens leaves out. */
async function peopleWithoutPassword(ctx: ServiceContext): Promise<number | undefined> {
  const accounts = ctx.deps.accounts;
  if (!accounts) return undefined;
  await ctx.deps.users.refresh();
  let count = 0;
  for (const record of ctx.deps.users.list()) {
    if (record.active && !record.service && !(await accounts.password(record.user))) count++;
  }
  return count;
}

/** Sistema → Servidor → Configuración: every key, the ones waiting for a restart and the certificate (the administrator). */
export function serverConfig(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'ver_configuracion', 'audited', async () => {
    requireWholeServer(actor);
    const running = ctx.deps.config;
    const { raw } = await readCurrent(configFile(running));
    const file = resolved(raw, running);
    const shown = file.config ?? running;
    const claves = CONFIG_KEYS.map(({ key, applies, kind, help }): ConfigKeyView => {
      const variable = ENVIRONMENT_KEYS[key];
      const value = valueAt(shown, key);
      const inUse = valueAt(running, key);
      return {
        clave: key,
        valor: value ?? null,
        origen: variable && process.env[variable] !== undefined ? 'entorno' : valueAt(raw, key) !== undefined ? 'archivo' : 'omision',
        aplica: applies,
        tipo: kind,
        ayuda: help,
        ...(same(value, inUse) ? {} : { en_uso: inUse ?? null }),
      };
    });
    const certificate = certificateView(runningCertificate(running));
    let next: ServerConfigView['certificado_nuevo'];
    if (file.config?.tls && file.config.tls.certFile !== running.tls?.certFile) {
      try {
        next = certificateView(readCertificate(file.config));
      } catch {
        next = undefined;
      }
    }
    const withoutPassword = await peopleWithoutPassword(ctx);
    const value: ServerConfigView = {
      claves,
      pendiente_de_reinicio: pendingKeys(running, file.config),
      ...(certificate ? { certificado: certificate } : {}),
      ...(next ? { certificado_nuevo: next } : {}),
      ...(withoutPassword === undefined ? {} : { sin_contrasena: withoutPassword }),
      ...(file.problem ? { problema: file.problem } : {}),
    };
    return { value };
  });
}

/** One change at a time per file: two administrators saving at once never undo each other's. */
const queues = new Map<string, Promise<unknown>>();

function serially<T>(file: string, task: () => Promise<T>): Promise<T> {
  const run = (queues.get(file) ?? Promise.resolve()).then(task);
  queues.set(
    file,
    run.catch(() => undefined),
  );
  return run;
}

/** Writes the file whole and renames it over the old one, keeping the old one's text as the previous version. */
async function writeConfig(file: string, previous: string | undefined, content: Record<string, unknown>): Promise<void> {
  if (previous !== undefined) await writeFile(`${file}${PREVIOUS_CONFIG_SUFFIX}`, previous, 'utf8');
  const temporary = `${file}.${randomBytes(4).toString('hex')}.tmp`;
  try {
    await writeFile(temporary, `${JSON.stringify(content, null, 2)}\n`, 'utf8');
    await whenFree(file, 'escribir', () => rename(temporary, file));
  } catch (error) {
    throw new KbError('WRITE_FAILED', `No se pudo escribir ${CONFIG_FILE_NAME}: ${(error as Error).message}`, undefined, 'reintentar');
  } finally {
    await rm(temporary, { force: true });
  }
}

/** A refusal of the change that names each key and its problem, as the panel shows them next to the field. */
function invalid(message: string, problems: Array<{ clave: string; mensaje: string }>): KbError {
  return new KbError('INVALID_ARGUMENT', message, { problemas: problems.map(({ clave, mensaje }) => ({ campo: clave, mensaje })) });
}

/** Only an administrator of every project changes what the whole server does. */
function requireConfigAdmin(actor: Actor): void {
  requireWholeServer(actor, 'La configuración del servidor la cambia un administrador de todos los proyectos');
}

/** An IPv4 address reached over IPv6 (`::ffff:10.0.0.5`) is that IPv4 address. */
function plain(address: string): string {
  return address.startsWith('::ffff:') ? address.slice(7) : address;
}

/** Whether a listener on `host` takes the connections that reach the server at `local`. */
async function listensOn(host: string, local: string): Promise<boolean> {
  const target = plain(local);
  if (host === '::') return true;
  if (host === '0.0.0.0') return isIP(target) === 4;
  const addresses = isIP(host) ? [host] : (await lookup(host, { all: true }).catch(() => [])).map(({ address }) => address);
  return addresses.map(plain).includes(target);
}

/** Why the new address or networks of the panel would leave the session that saves them out, if they would. */
async function lockout(next: KbConfig, origin: Origin): Promise<string | undefined> {
  if (origin.address && !networkCheck(next.admin.allowedNetworks ?? LOOPBACK_NETWORKS)(origin.address)) {
    return `Con ese cambio el panel dejaría de responder a ${plain(origin.address)}, desde donde usted lo usa: incluya su red en "admin.allowedNetworks"`;
  }
  if (origin.local && !(await listensOn(next.admin.host, origin.local))) {
    return `Con ese cambio el panel dejaría de escuchar en ${plain(origin.local)}, la dirección por la que usted entra: use esa dirección o 0.0.0.0 en "admin.host"`;
  }
  return undefined;
}

/**
 * Sets the keys that apply on saving in the configuration the server runs with, in place: the routers, the service
 * and the graphs hold that same object. A cut of the personal tokens waits while the server runs without the
 * accounts in the database or without `publicUrl`: OAuth, the way in that replaces them, is mounted on starting.
 */
function applyNow(running: KbConfig, next: KbConfig, keys: readonly string[]): string[] {
  const applied: string[] = [];
  for (const key of keys) {
    if (KEY_OF.get(key)?.applies !== 'caliente') continue;
    if (key === 'auth.personalTokensUntil' && valueAt(next, key) !== undefined && !(running.auth.database && running.publicUrl)) continue;
    const steps = key.split('.');
    const last = steps.pop()!;
    // A key of the top level (`areas`, SC-2026-049) lives in the configuration itself.
    const parent = (steps.length ? valueAt(running, steps.join('.')) : running) as Record<string, unknown> | undefined;
    // A part the running configuration does not have yet (the mail server, SC-2026-051) is set whole below.
    if (!parent) {
      applied.push(key);
      continue;
    }
    const value = valueAt(next, key);
    if (value === undefined) delete parent[last];
    else parent[last] = value;
    applied.push(key);
  }
  // The mail server of the notices (SC-2026-051) is one object or none: it goes whole, as the file left it, never half made.
  if (applied.some((key) => key.startsWith('avisos.smtp.'))) {
    if (next.avisos.smtp) running.avisos.smtp = { ...next.avisos.smtp };
    else delete running.avisos.smtp;
  }
  return applied;
}

/**
 * Changes keys of `kb.config.json` (the administrator of every project, with a confirmed session): `null` takes a key
 * back to its value by default. Refused whole when a key is unknown (400) or of the installation (403), when the file
 * that results does not pass its checks (400, and the file stays as it was), or when the panel's address or networks
 * would leave the session out (409).
 */
export function changeServerConfig(ctx: ServiceContext, actor: Actor, changes: Record<string, unknown>, origin: Origin) {
  return applyConfigChanges(ctx, actor, changes, origin, 'cambiar_configuracion');
}

/** The same change under another name in the audit, such as the schedule of the backup (SC-2026-025, `programar_respaldo`). */
export function applyConfigChanges(ctx: ServiceContext, actor: Actor, changes: Record<string, unknown>, origin: Origin, tool: string) {
  return trackOperation(ctx, actor, tool, 'write', async () => {
    requireConfigAdmin(actor);
    const requested = Object.keys(changes);
    if (!requested.length) throw invalid('Indique al menos una clave que cambiar', [{ clave: 'cambios', mensaje: 'sin claves' }]);
    const unknown = requested.filter((key) => !KEY_OF.has(key));
    if (unknown.length) {
      throw invalid(
        `No son claves de ${CONFIG_FILE_NAME}: ${unknown.join(', ')}`,
        unknown.map((clave) => ({ clave, mensaje: 'clave desconocida' })),
      );
    }
    const installation = requested.filter((key) => KEY_OF.get(key)?.applies === 'instalacion');
    if (installation.length) {
      throw new KbError('FORBIDDEN', `${installation.join(', ')} se fija al instalar el servidor: el panel la muestra y no la cambia`);
    }
    for (const key of requested) {
      const variable = ENVIRONMENT_KEYS[key];
      if (variable && process.env[variable] !== undefined) {
        throw invalid(`${key} la fija la variable de entorno ${variable}: cambiarla en el archivo no tendría efecto`, [
          { clave: key, mensaje: `la fija la variable ${variable}` },
        ]);
      }
    }
    const running = ctx.deps.config;
    const file = configFile(running);
    return serially(file, async () => {
      const { text, raw } = await readCurrent(file);
      const next = requested.reduce((content, key) => withValueAt(content, key, changes[key] ?? undefined), raw);
      const problems = configProblems(next);
      if (problems.length) {
        throw invalid(`La configuración no se guardó: ${problems.map(({ clave, mensaje }) => `${clave}: ${mensaje}`).join('; ')}`, problems);
      }
      const after = resolved(next, running);
      if (!after.config) throw invalid(`La configuración no se guardó: ${after.problem ?? ''}`, []);
      // The rule between keys that `kb serve` checks before starting: a file it would not start with is never saved.
      const exposure = panelExposureIssue(after.config);
      if (exposure) throw invalid(`La configuración no se guardó: ${exposure}`, [{ clave: 'admin.host', mensaje: exposure }]);
      const before = resolved(raw, running).config ?? running;
      const changed: ConfigChange[] = requested
        .filter((key) => !same(valueAt(before, key), valueAt(after.config, key)))
        .map((key) => ({ clave: key, antes: valueAt(before, key) ?? null, despues: valueAt(after.config, key) ?? null }));
      if (changed.some(({ clave }) => clave === 'admin.host' || clave === 'admin.allowedNetworks')) {
        const why = await lockout(after.config, origin);
        if (why) throw new KbError('LOCKS_OUT_SESSION', why);
      }
      const confirmed = requireConfirmation(ctx, actor);
      if (!changed.length) {
        return { value: { aplicadas: [], pendiente_de_reinicio: pendingKeys(running, after.config) }, ids: [], confirmed };
      }
      await writeConfig(file, text, next);
      const applied = applyNow(
        running,
        after.config,
        changed.map(({ clave }) => clave),
      );
      return {
        value: { aplicadas: applied, pendiente_de_reinicio: pendingKeys(running, after.config) },
        ids: changed.map(({ clave }) => clave),
        changes: changed,
        confirmed,
      };
    });
  });
}

/** A name for a new certificate file that says until when it is valid and never matches an existing one. */
function certificateFileName(expires: Date, at: Date): string {
  const stamp = at
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d+Z$/, '');
  return `certificado-vence-${expires.toISOString().slice(0, 10)}-${stamp}.pem`;
}

/**
 * «Cambiar el certificado» (the administrator of every project, with a confirmed session): a PEM certificate, never
 * the private key, that matches the private key installed and is valid now. It goes to a new file next to the current
 * one, and `tls.certFile` names it: the current file is never written over, so if the server does not start with the
 * new one, the supervisor brings the previous configuration back and with it the previous certificate. It applies on
 * restarting.
 */
export function replaceCertificate(ctx: ServiceContext, actor: Actor, pem: string) {
  return trackOperation(ctx, actor, 'cambiar_certificado', 'write', async () => {
    requireConfigAdmin(actor);
    if (Buffer.byteLength(pem, 'utf8') > MAX_CERTIFICATE_BYTES) {
      throw invalid(`El certificado supera ${MAX_CERTIFICATE_BYTES / 1024} KB: envíe solo el certificado con su cadena`, [
        { clave: 'certificado', mensaje: 'demasiado grande' },
      ]);
    }
    const running = ctx.deps.config;
    const file = configFile(running);
    return serially(file, async () => {
      const { text, raw } = await readCurrent(file);
      const current = resolved(raw, running).config ?? running;
      const tls = current.tls;
      if (!tls) {
        throw new KbError(
          'NOT_CONFIGURED',
          'El servidor no usa TLS ("tls" en kb.config.json): no hay certificado que cambiar; el TLS se configura al instalarlo',
        );
      }
      let key: Buffer;
      try {
        key = await readFile(tls.keyFile);
      } catch (error) {
        throw new KbError('NOT_CONFIGURED', `No se pudo leer la clave privada instalada (${tls.keyFile}): ${(error as Error).message}`);
      }
      const at = now(ctx);
      const info = checkCertificate(pem, key, at);
      const confirmed = requireConfirmation(ctx, actor);
      const target = path.join(path.dirname(tls.certFile), certificateFileName(info.expiresAt, at));
      try {
        await writeFile(target, pem.endsWith('\n') ? pem : `${pem}\n`, { encoding: 'utf8', flag: 'wx' });
      } catch (error) {
        throw new KbError('WRITE_FAILED', `No se pudo guardar el certificado en ${target}: ${(error as Error).message}`, undefined, 'reintentar');
      }
      const next = withValueAt(raw, 'tls.certFile', target);
      const problems = configProblems(next);
      const after = resolved(next, running);
      if (problems.length || !after.config) {
        await rm(target, { force: true });
        throw invalid(`La configuración no se guardó: ${after.problem ?? problems.map(({ clave, mensaje }) => `${clave}: ${mensaje}`).join('; ')}`, problems);
      }
      await writeConfig(file, text, next);
      let previous: string | null = null;
      try {
        previous = readCertificate(current)?.expiresAt.toISOString() ?? null;
      } catch {
        previous = null;
      }
      const vence = info.expiresAt.toISOString();
      return {
        value: { archivo: target, vence, sujeto: info.subject, pendiente_de_reinicio: pendingKeys(running, after.config) },
        ids: ['tls.certFile'],
        changes: [
          { clave: 'tls.certFile', antes: tls.certFile, despues: target },
          { clave: 'certificado.vence', antes: previous, despues: vence },
        ],
        confirmed,
      };
    });
  });
}
