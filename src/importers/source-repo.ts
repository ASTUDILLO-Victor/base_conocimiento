import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);
const UTF8 = new TextDecoder('utf-8', { fatal: true });
const WINDOWS_1252 = new TextDecoder('windows-1252');

/** Legacy sources mix UTF-8 and Windows-1252; strict UTF-8 first, then the single-byte fallback. */
export function decodeSource(bytes: Uint8Array): string {
  let text: string;
  try {
    text = UTF8.decode(bytes);
  } catch {
    text = WINDOWS_1252.decode(bytes);
  }
  return text.replace(/^﻿/, '').replace(/\r\n?/g, '\n');
}

/**
 * Read-only view of a code repository. Everything is read from a commit (never the working tree),
 * so the commit cited in `fuentes` is exactly what was read. No command here writes to the repository.
 */
export class GitSourceRepo {
  readonly dir: string;

  constructor(dir: string) {
    this.dir = dir;
  }

  private async git(args: string[]): Promise<string> {
    const { stdout } = await run('git', ['-c', 'core.quotepath=off', ...args], {
      cwd: this.dir,
      maxBuffer: 64 * 1024 * 1024,
      windowsHide: true,
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_OPTIONAL_LOCKS: '0' },
    });
    return stdout;
  }

  async head(): Promise<string> {
    return (await this.git(['rev-parse', 'HEAD'])).trim();
  }

  async remoteUrl(remote = 'origin'): Promise<string | undefined> {
    try {
      return (await this.git(['remote', 'get-url', remote])).trim() || undefined;
    } catch {
      return undefined;
    }
  }

  async listFiles(commit: string): Promise<string[]> {
    return (await this.git(['ls-tree', '-r', '--name-only', '-z', commit])).split('\0').filter(Boolean);
  }

  /** Tracked files whose working copy differs from HEAD; informative only, since reads come from the commit. */
  async modifiedFiles(): Promise<string[]> {
    const output = await this.git(['status', '--porcelain=v1', '-z', '--untracked-files=no']);
    return output
      .split('\0')
      .filter(Boolean)
      .map((entry) => entry.slice(3));
  }

  /** Reads many blobs through a single `git cat-file --batch` process. Missing paths are left out. */
  readFiles(commit: string, paths: string[]): Promise<Map<string, string>> {
    return new Promise((resolve, reject) => {
      const child = spawn('git', ['cat-file', '--batch'], { cwd: this.dir, windowsHide: true, env: { ...process.env, GIT_OPTIONAL_LOCKS: '0' } });
      const chunks: Buffer[] = [];
      const errors: Buffer[] = [];
      child.stdout.on('data', (chunk: Buffer) => chunks.push(chunk));
      child.stderr.on('data', (chunk: Buffer) => errors.push(chunk));
      child.on('error', reject);
      child.on('close', (code) => {
        if (code !== 0) {
          reject(new Error(`git cat-file terminó con código ${code}: ${Buffer.concat(errors).toString('utf8').trim()}`));
          return;
        }
        try {
          resolve(parseBatch(Buffer.concat(chunks), paths));
        } catch (error) {
          reject(error as Error);
        }
      });
      child.stdin.end(paths.map((file) => `${commit}:${file}\n`).join(''));
    });
  }
}

function parseBatch(output: Buffer, paths: string[]): Map<string, string> {
  const files = new Map<string, string>();
  let offset = 0;
  for (const file of paths) {
    const lineEnd = output.indexOf(0x0a, offset);
    if (lineEnd < 0) throw new Error('Salida de git cat-file incompleta');
    const header = output.subarray(offset, lineEnd).toString('utf8');
    offset = lineEnd + 1;
    if (header.endsWith(' missing') || header.endsWith(' ambiguous')) continue;
    const size = Number(header.split(' ')[2]);
    if (!Number.isInteger(size)) throw new Error(`Cabecera inesperada de git cat-file: ${header}`);
    if (header.split(' ')[1] === 'blob') files.set(file, decodeSource(output.subarray(offset, offset + size)));
    offset += size + 1;
  }
  return files;
}
