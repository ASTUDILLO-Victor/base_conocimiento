import { readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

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
   * on loopback unless there is TLS.
   */
  admin: { enabled: boolean; host: string; port: number };
}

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
};

export function defaultConfigDir(): string {
  return process.env['KB_CONFIG_DIR'] ?? path.join(os.homedir(), '.kb-mcp');
}

/** Reads `kb.config.json` from the configuration folder; environment variables override the vault path and port. */
export async function loadConfig(configDir = defaultConfigDir()): Promise<KbConfig> {
  return resolveConfig(await readConfigFile(configDir), configDir);
}

/** What `kb.config.json` says, as written; empty while the file does not exist. */
export async function readConfigFile(configDir: string): Promise<Partial<KbConfig>> {
  try {
    return JSON.parse(await readFile(path.join(configDir, 'kb.config.json'), 'utf8')) as Partial<KbConfig>;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    return {};
  }
}

/** The file's settings over the defaults; environment variables override the vault path and port. */
export function resolveConfig(fileConfig: Partial<KbConfig>, configDir: string): KbConfig {
  const vaultDir = process.env['KB_VAULT'] ?? fileConfig.vaultDir;
  if (!vaultDir) throw new Error(`Falta "vaultDir" en ${path.join(configDir, 'kb.config.json')} (o la variable KB_VAULT)`);
  return {
    ...DEFAULTS,
    ...fileConfig,
    limits: { ...DEFAULTS.limits, ...fileConfig.limits },
    manualAuthor: { ...DEFAULTS.manualAuthor, ...fileConfig.manualAuthor },
    admin: { ...DEFAULTS.admin, ...fileConfig.admin },
    port: Number(process.env['KB_PORT'] ?? fileConfig.port ?? DEFAULTS.port),
    vaultDir: path.resolve(vaultDir),
    configDir: path.resolve(configDir),
  };
}
