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
  tls?: { certFile: string; keyFile: string };
  /** Author recorded for edits made directly on the server (Obsidian). */
  manualAuthor: { name: string; email: string };
  limits: {
    maxBodyBytes: number;
    maxOperations: number;
    requestsPerMinute: number;
    maxDiffBytes: number;
    /** Largest attachment accepted in `doc/`. */
    maxDocumentBytes: number;
  };
  watchIntervalSeconds: number;
}

const DEFAULTS: Omit<KbConfig, 'vaultDir' | 'configDir'> = {
  host: '127.0.0.1',
  port: 8787,
  allowedHosts: ['localhost', '127.0.0.1'],
  manualAuthor: { name: 'Administrador KB', email: 'admin-kb@localhost' },
  limits: { maxBodyBytes: 200 * 1024, maxOperations: 50, requestsPerMinute: 120, maxDiffBytes: 50 * 1024, maxDocumentBytes: 50 * 1024 * 1024 },
  watchIntervalSeconds: 30,
};

export function defaultConfigDir(): string {
  return process.env['KB_CONFIG_DIR'] ?? path.join(os.homedir(), '.kb-mcp');
}

/** Reads `kb.config.json` from the configuration folder; environment variables override the vault path and port. */
export async function loadConfig(configDir = defaultConfigDir()): Promise<KbConfig> {
  let fileConfig: Partial<KbConfig> = {};
  try {
    fileConfig = JSON.parse(await readFile(path.join(configDir, 'kb.config.json'), 'utf8')) as Partial<KbConfig>;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
  const vaultDir = process.env['KB_VAULT'] ?? fileConfig.vaultDir;
  if (!vaultDir) throw new Error(`Falta "vaultDir" en ${path.join(configDir, 'kb.config.json')} (o la variable KB_VAULT)`);
  return {
    ...DEFAULTS,
    ...fileConfig,
    limits: { ...DEFAULTS.limits, ...fileConfig.limits },
    manualAuthor: { ...DEFAULTS.manualAuthor, ...fileConfig.manualAuthor },
    port: Number(process.env['KB_PORT'] ?? fileConfig.port ?? DEFAULTS.port),
    vaultDir: path.resolve(vaultDir),
    configDir: path.resolve(configDir),
  };
}
