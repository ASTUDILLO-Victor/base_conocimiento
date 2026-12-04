import { spawn } from 'node:child_process';
import { JsonFile } from '../graph/json-file.ts';
import { SECRET_NAMES, type SecretName, type Secrets } from './protocol.ts';

/**
 * The secrets the server starts with, kept by its supervisor (SC-2026-023) in `<configDir>/secretos-servidor.json`,
 * each one sealed with DPAPI: only the Windows account that sealed them opens them, on this machine. The installer
 * runs as an administrator and seals them for the machine (`maquina`), with the file readable only by the supervisor's
 * account and the administrators; the first time the supervisor reads them it seals them again for its own account
 * (`usuario`), and from then on nobody else opens them, an administrator neither.
 */

export const SECRETS_FILE = 'secretos-servidor.json';

/** Whose the seal is: the account that sealed it, or any account of the machine. */
export type Scope = 'usuario' | 'maquina';

/** Seals and opens a text; DPAPI on Windows, another one in a test. */
export interface Protector {
  protect(plain: string, scope: Scope): Promise<string>;
  unprotect(sealed: string, scope: Scope): Promise<string>;
}

export interface SecretStore {
  read(): Promise<Secrets>;
  write(name: SecretName, value: string): Promise<void>;
}

/** Bound to these bytes: a value sealed by another program with DPAPI does not open here, nor this one there. */
const ENTROPY = 'kb-mcp-supervisor';
const SCOPES: Record<Scope, string> = { usuario: 'CurrentUser', maquina: 'LocalMachine' };

/**
 * The PowerShell that seals or opens what reaches its standard input, as base64 both ways (the console's code page does
 * not touch it). The text never goes in the command line, where another process could read it.
 */
function dpapiScript(operation: 'Protect' | 'Unprotect', scope: Scope): string {
  return [
    "$ErrorActionPreference = 'Stop'",
    'Add-Type -AssemblyName System.Security',
    '$data = [Convert]::FromBase64String([Console]::In.ReadToEnd().Trim())',
    `$entropy = [Text.Encoding]::UTF8.GetBytes('${ENTROPY}')`,
    `$out = [Security.Cryptography.ProtectedData]::${operation}($data, $entropy, [Security.Cryptography.DataProtectionScope]::${SCOPES[scope]})`,
    '[Console]::Out.Write([Convert]::ToBase64String($out))',
  ].join('; ');
}

function runDpapi(operation: 'Protect' | 'Unprotect', scope: Scope, input: string): Promise<string> {
  if (process.platform !== 'win32') return Promise.reject(new Error('DPAPI existe solo en Windows'));
  return new Promise((resolve, reject) => {
    const child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', dpapiScript(operation, scope)], {
      windowsHide: true,
    });
    let out = '';
    let errors = '';
    const timer = setTimeout(() => child.kill(), 60_000);
    child.stdout.setEncoding('utf8').on('data', (chunk: string) => (out += chunk));
    child.stderr.setEncoding('utf8').on('data', (chunk: string) => (errors += chunk));
    child.once('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.once('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve(out.trim());
      // PowerShell says why in its error stream; the value never travels in it.
      else reject(new Error(`DPAPI (${operation === 'Protect' ? 'sellar' : 'abrir'}) falló: ${errors.trim().split(/\r?\n/)[0] ?? `código ${code}`}`));
    });
    child.stdin.end(input);
  });
}

/** DPAPI through PowerShell, the one of every Windows. */
export const dpapi: Protector = {
  protect: async (plain, scope) => runDpapi('Protect', scope, Buffer.from(plain, 'utf8').toString('base64')),
  unprotect: async (sealed, scope) => Buffer.from(await runDpapi('Unprotect', scope, sealed), 'base64').toString('utf8'),
};

interface StoredSecrets {
  version: 1;
  alcance: Scope;
  valores: Partial<Record<SecretName, string>>;
}

function parseStored(raw: unknown, file: string): StoredSecrets {
  const data = raw as Partial<StoredSecrets> | null;
  const valid =
    typeof data === 'object' &&
    data !== null &&
    data.version === 1 &&
    (data.alcance === 'usuario' || data.alcance === 'maquina') &&
    typeof data.valores === 'object' &&
    data.valores !== null &&
    Object.entries(data.valores).every(([name, value]) => (SECRET_NAMES as readonly string[]).includes(name) && typeof value === 'string');
  if (!valid) throw new Error(`${file} no son los secretos del servidor: falta version, alcance o valores`);
  return data as StoredSecrets;
}

export class DpapiSecretStore implements SecretStore {
  readonly #file: JsonFile<StoredSecrets>;
  readonly #protector: Protector;

  constructor(file: string, protector: Protector = dpapi) {
    this.#file = new JsonFile(file, parseStored, () => ({ version: 1, alcance: 'usuario', valores: {} }));
    this.#protector = protector;
  }

  /** The secrets, opened; what the installer sealed for the machine is sealed again for this account. */
  async read(): Promise<Secrets> {
    const stored = await this.#file.read();
    const secrets: Secrets = {};
    for (const name of SECRET_NAMES) {
      const sealed = stored.valores[name];
      if (sealed) secrets[name] = await this.#protector.unprotect(sealed, stored.alcance);
    }
    if (stored.alcance === 'maquina') await this.#save(secrets);
    return secrets;
  }

  /** Replaces one secret; the others stay as they were. */
  async write(name: SecretName, value: string): Promise<void> {
    await this.#save({ ...(await this.read()), [name]: value });
  }

  async #save(secrets: Secrets): Promise<void> {
    const valores: StoredSecrets['valores'] = {};
    for (const name of SECRET_NAMES) {
      const value = secrets[name];
      if (value) valores[name] = await this.#protector.protect(value, 'usuario');
    }
    await this.#file.update(() => ({ next: { version: 1, alcance: 'usuario', valores }, result: undefined }));
  }
}
