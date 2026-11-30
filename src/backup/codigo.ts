import { readFile, realpath } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LocalGit } from '../vault/git.ts';

/** The folder of the server's own code: the one this file runs from. */
export const CODE_DIR = fileURLToPath(new URL('../../', import.meta.url));

/**
 * What code a server runs (SC-2026-037): the version of the package and, when its folder is a git
 * repository, the commit it stands on. `sin_confirmar` counts the files changed or new and not committed:
 * with any, what runs is not exactly `commit`, and a backup of the code (commits only) does not carry them.
 * A folder that is no repository (code copied without its history) says so in `problema`.
 */
export interface CodeVersion {
  kb_mcp: string;
  carpeta: string;
  commit?: string;
  /** Empty when HEAD is not on a branch (a clone left at a known commit). */
  rama?: string;
  commits?: number;
  sin_confirmar?: number;
  problema?: string;
}

export async function packageVersion(): Promise<string> {
  const raw = await readFile(new URL('../../package.json', import.meta.url), 'utf8');
  return (JSON.parse(raw) as { version: string }).version;
}

/** The first line of what git answered, without the command it was. */
export function gitFailure(error: unknown): string {
  const text = String((error as { stderr?: unknown }).stderr || (error as Error).message).trim();
  return text.split('\n')[0] ?? text;
}

/** Whether two paths name one folder, however each one is written (short names, slashes, upper case on Windows). */
async function sameFolder(one: string, other: string): Promise<boolean> {
  const [a, b] = await Promise.all([realpath(one), realpath(other)]);
  return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b;
}

export async function codeVersion(dir: string = CODE_DIR): Promise<CodeVersion> {
  const carpeta = path.resolve(dir);
  const base = { kb_mcp: await packageVersion(), carpeta };
  const git = new LocalGit(carpeta);
  const problem = await git.check();
  if (problem?.kind === 'no-repo') return { ...base, problema: problem.detail };
  try {
    // Inside the folder of another repository, git would answer for that one: its commits are not this code's.
    if (!(await sameFolder(await git.topLevel(), carpeta))) return { ...base, problema: 'no es la carpeta de un repositorio git' };
    const [commit, rama, commits, pending] = await Promise.all([git.head(), git.branch(), git.commitCount(), git.changedPaths()]);
    return { ...base, commit, rama, commits, sin_confirmar: pending.length };
  } catch (error) {
    return { ...base, problema: gitFailure(error) };
  }
}
