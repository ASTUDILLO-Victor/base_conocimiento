import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import * as z from 'zod/v4';
import { cidrParts } from './access/networks.ts';

export interface KbConfig {
  vaultDir: string;
  configDir: string;
  host: string;
  port: number;
  /** Hostnames accepted in the Host header (DNS rebinding protection). */
  allowedHosts: string[];
  /** Origin hostnames accepted from browsers; defaults to `allowedHosts`. Requests without `Origin` always pass. */
  allowedOrigins?: string[];
  /** Express "trust proxy" setting: behind a reverse proxy it lets the per-address limit see the real client. */
  trustProxy?: boolean | string | number;
  tls?: { certFile: string; keyFile: string };
  /** Author recorded for edits made directly on the server (Obsidian). */
  manualAuthor: { name: string; email: string };
  limits: {
    maxBodyBytes: number;
    maxOperations: number;
    /** Requests per minute per authenticated user. */
    requestsPerMinute: number;
    /** Requests per minute per client address, counted before authentication (bounds token guessing). */
    requestsPerMinutePerIp: number;
    /** Largest HTTP request body the MCP endpoint accepts. */
    maxRequestBytes: number;
    maxDiffBytes: number;
    /** Largest attachment accepted in `doc/`. */
    maxDocumentBytes: number;
  };
  /** How often the server looks for edits made in Obsidian. */
  watchIntervalSeconds: number;
  /** How long those edits must stay unchanged before they are committed. */
  quietSeconds: number;
  /**
   * The administration panel (ADR-015): off by default; when on, it answers only on its own listener,
   * on loopback unless there is TLS. `allowedNetworks` (SC-2026-017): the networks it answers, in CIDR
   * notation; this machine only when absent.
   */
  admin: { enabled: boolean; host: string; port: number; allowedNetworks?: string[] };
  /**
   * Accounts (ADR-023): without `database`, users and their tokens stay in `usuarios.json` and there are
   * no passwords. `passwordMinLength`: 12 when absent. `personalTokensUntil` (`AAAA-MM-DD`): from that
   * day, at the server's midnight, the personal tokens of people stop working and they enter with OAuth;
   * those of service accounts go on. Only with `database` and `publicUrl`.
   */
  auth: { database?: DatabaseConfig; passwordMinLength?: number; personalTokensUntil?: string };
  /**
   * The address the team reaches the server at, as an origin (`https://kb-murano.viamatica.com:8787`):
   * the base of the links the server hands out, such as the one to set a new password (ADR-023).
   */
  publicUrl?: string;
  /**
   * Code graphs (ADR-025), kept in `<configDir>/grafos`. `maxGraphBytes`: largest `graph.json` accepted;
   * `prepareMemoryMb`: memory the worker that checks and compacts an upload may use; `maxLoaded` graphs stay
   * in memory, and each leaves it after `unloadAfterMinutes` without use. A new version with fewer nodes
   * than the current one by more than `shrinkTolerance` (a share) is refused unless it is forced. A graph
   * its builder has not sent for more than `staleAfterDays` is a warning: the builder may have stopped.
   */
  graphs: { maxGraphBytes: number; prepareMemoryMb: number; maxLoaded: number; unloadAfterMinutes: number; shrinkTolerance: number; staleAfterDays: number };
}

/** The MySQL database the accounts live in (`docs/sql/kb_usuarios-v1.sql`); its password is only in `KB_DB_PASSWORD`. */
export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  /** Encrypt the connection: only when the database server offers TLS. */
  tls: boolean;
}

const DATABASE_DEFAULTS = { port: 3306, database: 'kb_usuarios', tls: false };

const DEFAULTS: Omit<KbConfig, 'vaultDir' | 'configDir'> = {
  host: '127.0.0.1',
  port: 8787,
  allowedHosts: ['localhost', '127.0.0.1'],
  manualAuthor: { name: 'Administrador KB', email: 'admin-kb@localhost' },
  limits: {
    maxBodyBytes: 200 * 1024,
    maxOperations: 50,
    requestsPerMinute: 120,
    requestsPerMinutePerIp: 600,
    maxRequestBytes: 1024 * 1024,
    maxDiffBytes: 50 * 1024,
    maxDocumentBytes: 50 * 1024 * 1024,
  },
  watchIntervalSeconds: 10,
  quietSeconds: 20,
  admin: { enabled: false, host: '127.0.0.1', port: 8788 },
  auth: {},
  graphs: { maxGraphBytes: 200 * 1024 * 1024, prepareMemoryMb: 4096, maxLoaded: 3, unloadAfterMinutes: 30, shrinkTolerance: 0.2, staleAfterDays: 7 },
};

const text = z.string().min(1);
const positiveInt = z.number().int().positive();
const port = z.number().int().min(1).max(65535);

/** An origin over HTTPS, or over HTTP on the server itself: a link sent in clear could be read on the way. */
function isPublicUrl(value: string): boolean {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  return (url.protocol === 'https:' || (url.protocol === 'http:' && local)) && url.pathname === '/' && !url.search && !url.hash && !url.username;
}

const publicUrl = z
  .string()
  .refine(isPublicUrl, 'debe ser la dirección con que el equipo entra al servidor, como https://kb.empresa:8787: https (http solo en localhost) y sin ruta');

/** A network the panel answers (SC-2026-017), in CIDR notation. */
const network = z.string().refine((value) => cidrParts(value) !== undefined, 'una red en notación CIDR, como 10.10.80.0/24 o ::1/128');

/**
 * What `kb.config.json` may say. Strict: the administrator edits this file by hand, and a misspelt key
 * (`alowedHosts`) ignored in silence would switch a protection off without anyone noticing.
 */
const fileSchema = z.strictObject({
  vaultDir: text.optional(),
  host: text.optional(),
  port: port.optional(),
  allowedHosts: z.array(text).optional(),
  allowedOrigins: z.array(text).optional(),
  trustProxy: z.union([z.boolean(), z.string(), z.number()]).optional(),
  tls: z.strictObject({ certFile: text, keyFile: text }).optional(),
  manualAuthor: z.strictObject({ name: text.optional(), email: text.optional() }).optional(),
  limits: z
    .strictObject({
      maxBodyBytes: positiveInt.optional(),
      maxOperations: positiveInt.optional(),
      requestsPerMinute: positiveInt.optional(),
      requestsPerMinutePerIp: positiveInt.optional(),
      maxRequestBytes: positiveInt.optional(),
      maxDiffBytes: positiveInt.optional(),
      maxDocumentBytes: positiveInt.optional(),
    })
    .optional(),
  watchIntervalSeconds: positiveInt.optional(),
  quietSeconds: z.number().int().min(0).optional(),
  admin: z
    .strictObject({
      enabled: z.boolean().optional(),
      host: text.optional(),
      port: port.optional(),
      allowedNetworks: z.array(network).min(1).max(50).optional(),
    })
    .optional(),
  auth: z
    .strictObject({
      database: z.strictObject({ host: text, port: port.optional(), database: text.optional(), user: text, tls: z.boolean().optional() }).optional(),
      passwordMinLength: z.number().int().min(12).max(64).optional(),
      personalTokensUntil: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'una fecha AAAA-MM-DD')
        // Zod runs this check even when the pattern failed: a date that does not parse must not throw.
        .refine((day) => {
          const time = Date.parse(`${day}T00:00:00Z`);
          return !Number.isNaN(time) && new Date(time).toISOString().startsWith(day);
        }, 'una fecha que existe')
        .optional(),
    })
    .optional(),
  publicUrl: publicUrl.optional(),
  graphs: z
    .strictObject({
      maxGraphBytes: positiveInt.optional(),
      prepareMemoryMb: z.number().int().min(256).optional(),
      maxLoaded: positiveInt.optional(),
      unloadAfterMinutes: positiveInt.optional(),
      shrinkTolerance: z.number().min(0).max(1).optional(),
      staleAfterDays: positiveInt.optional(),
    })
    .optional(),
});

/** Keys under which someone might write a password: it goes in an environment variable, never in the file. */
const PASSWORD_KEYS = new Set(['password', 'contrasena', 'contraseña', 'clave', 'pass', 'pwd']);

type FileConfig = z.infer<typeof fileSchema>;

const EXPECTED: Record<string, string> = {
  string: 'un texto',
  number: 'un número',
  boolean: 'verdadero o falso',
  array: 'una lista',
  object: 'un objeto',
};

/** One issue as the administrator reads it: the key, then what it should have been. */
function describeIssue(issue: z.core.$ZodIssue): string {
  const where = issue.path.map(String).join('.');
  switch (issue.code) {
    case 'unrecognized_keys':
      return issue.keys
        .map(
          (key) =>
            `${where ? `${where}.` : ''}${key}: ${PASSWORD_KEYS.has(key.toLowerCase()) ? 'la contraseña va en la variable KB_DB_PASSWORD, nunca en este archivo' : 'clave desconocida'}`,
        )
        .join('; ');
    case 'invalid_type':
      return `${where}: debe ser ${EXPECTED[issue.expected] ?? issue.expected}`;
    case 'too_small':
      if (issue.origin === 'array') return `${where}: debe tener al menos ${String(issue.minimum)} elemento(s)`;
      return issue.origin === 'string'
        ? `${where}: no puede estar vacío`
        : `${where}: debe ser un entero mayor que ${Number(issue.minimum) - (issue.inclusive ? 1 : 0)}`;
    case 'too_big':
      if (issue.origin === 'array') return `${where}: debe tener como mucho ${String(issue.maximum)} elementos`;
      return `${where}: debe ser un entero hasta ${String(issue.maximum)}`;
    case 'invalid_union':
      return `${where}: debe ser verdadero o falso, un texto o un número`;
    default:
      return `${where || '(raíz)'}: ${issue.message}`;
  }
}

/** The settings of the file, checked; every problem goes in one error, so one read of it is enough. */
function parseFileConfig(fileConfig: unknown, file: string): FileConfig {
  const parsed = fileSchema.safeParse(fileConfig);
  if (parsed.success) return parsed.data;
  throw new Error(`${file}: ${parsed.error.issues.map(describeIssue).join('; ')}`);
}

/** `KB_PORT` when set: a port, or an error that names the variable. */
function parsePort(fromEnv: string | undefined, fromFile: number | undefined): number {
  if (fromEnv === undefined) return fromFile ?? DEFAULTS.port;
  const parsed = z.coerce.number().pipe(port).safeParse(fromEnv.trim());
  if (!parsed.success) throw new Error(`KB_PORT: debe ser un entero entre 1 y 65535 (vale "${fromEnv}")`);
  return parsed.data;
}

export function defaultConfigDir(): string {
  return process.env['KB_CONFIG_DIR'] ?? path.join(os.homedir(), '.kb-mcp');
}

/** Reads `kb.config.json` from the configuration folder; environment variables override the vault path and port. */
export async function loadConfig(configDir = defaultConfigDir()): Promise<KbConfig> {
  return resolveConfig(await readConfigFile(configDir), configDir);
}

/** What `kb.config.json` says, as written and unchecked; empty while the file does not exist. */
export async function readConfigFile(configDir: string): Promise<Record<string, unknown>> {
  const file = path.join(configDir, 'kb.config.json');
  let raw: string;
  try {
    raw = await readFile(file, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    return {};
  }
  try {
    return JSON.parse(raw) as Record<string, unknown>;
  } catch (error) {
    throw new SyntaxError(`${file}: ${(error as Error).message}`);
  }
}

/**
 * The file's settings, checked, over the defaults; environment variables override the vault path and
 * port. Paths in the file are relative to the configuration folder, never to where the server was
 * started from (a scheduled task starts in `C:\Windows\System32`); `KB_VAULT` is relative to that cwd.
 */
export function resolveConfig(fileConfig: unknown, configDir: string): KbConfig {
  const resolvedConfigDir = path.resolve(configDir);
  const file = path.join(resolvedConfigDir, 'kb.config.json');
  const settings = parseFileConfig(fileConfig, file);
  const envVault = process.env['KB_VAULT'];
  const vaultDir =
    envVault !== undefined ? path.resolve(envVault) : settings.vaultDir !== undefined ? path.resolve(resolvedConfigDir, settings.vaultDir) : undefined;
  if (!vaultDir) throw new Error(`Falta "vaultDir" en ${file} (o la variable KB_VAULT)`);
  const { tls, auth, publicUrl: address, ...rest } = settings;
  if (auth?.personalTokensUntil && !(auth.database && address)) {
    throw new Error(
      `"auth.personalTokensUntil" en ${file} corta los tokens personales: exige "auth.database" y "publicUrl", para que el equipo entre con OAuth`,
    );
  }
  return {
    ...DEFAULTS,
    ...rest,
    limits: { ...DEFAULTS.limits, ...settings.limits },
    manualAuthor: { ...DEFAULTS.manualAuthor, ...settings.manualAuthor },
    admin: { ...DEFAULTS.admin, ...settings.admin },
    graphs: { ...DEFAULTS.graphs, ...settings.graphs },
    auth: {
      ...(auth?.database ? { database: { ...DATABASE_DEFAULTS, ...auth.database } } : {}),
      ...(auth?.passwordMinLength ? { passwordMinLength: auth.passwordMinLength } : {}),
      ...(auth?.personalTokensUntil ? { personalTokensUntil: auth.personalTokensUntil } : {}),
    },
    ...(tls ? { tls: { certFile: path.resolve(resolvedConfigDir, tls.certFile), keyFile: path.resolve(resolvedConfigDir, tls.keyFile) } } : {}),
    ...(address ? { publicUrl: new URL(address).origin } : {}),
    port: parsePort(process.env['KB_PORT'], settings.port),
    vaultDir,
    configDir: resolvedConfigDir,
  };
}
