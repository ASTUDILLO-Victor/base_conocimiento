import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { type RunOptions, run } from './run.ts';

/**
 * The mirrors of the repositories the builder graphs: one folder per repository with the tree of the commit it
 * builds and nothing of the history (a shallow fetch), the graph and its ignore file kept out of git's way. git
 * never asks anything: the GitLab credential comes from KB_GITLAB_TOKEN (and KB_GITLAB_USUARIO, a deploy token's
 * user) or from the credential manager of the account that runs the builder.
 */

const REMOTE_MS = 2 * 60_000;
const FETCH_MS = 30 * 60_000;
const LOCAL_MS = 5 * 60_000;
/** What git leaves alone in a mirror: the graph graphify writes and the ignore file the builder writes. */
const KEPT = ['graphify-out/', '.graphifyignore'];

function credentialArgs(env: NodeJS.ProcessEnv): string[] {
  if (!env['KB_GITLAB_TOKEN']?.trim()) return [];
  // Only the variables' names go on the command line: git asks the helper, which reads their values from its environment.
  return [
    '-c',
    'credential.helper=',
    '-c',
    // biome-ignore lint/suspicious/noTemplateCurlyInString: shell syntax for the helper, expanded by git's shell, not by JavaScript.
    'credential.helper=!f() { echo "username=${KB_GITLAB_USUARIO:-kb-constructor}"; echo "password=$KB_GITLAB_TOKEN"; }; f',
  ];
}

export function git(args: string[], options: RunOptions): Promise<string> {
  const env = { ...process.env, ...options.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' };
  return run('git', [...credentialArgs(env), ...args], { ...options, env });
}

async function exists(target: string): Promise<boolean> {
  return stat(target).then(
    () => true,
    () => false,
  );
}

/** GitLab answered, but without the branch asked for: the credential works, the configuration does not. */
export class MissingBranchError extends Error {
  override readonly name = 'MissingBranchError';
}

/** The commit at the head of `branch` in GitLab; with no branch, the repository's default one and its head. */
export async function remoteHead(url: string, branch: string | null): Promise<{ rama: string; commit: string }> {
  if (branch === null) {
    const out = await git(['ls-remote', '--symref', url, 'HEAD'], { timeoutMs: REMOTE_MS });
    const named = /^ref: refs\/heads\/(\S+)\s+HEAD$/m.exec(out)?.[1];
    const commit = /^([0-9a-f]{40})\s+HEAD$/m.exec(out)?.[1];
    if (!named || !commit) throw new MissingBranchError('El repositorio no dice cuál es su rama por omisión: configure la rama');
    return { rama: named, commit };
  }
  const out = await git(['ls-remote', url, `refs/heads/${branch}`], { timeoutMs: REMOTE_MS });
  const commit = /^([0-9a-f]{40})\s+refs\/heads\//m.exec(out)?.[1];
  if (!commit) throw new MissingBranchError(`La rama ${branch} no existe en el repositorio`);
  return { rama: branch, commit };
}

/**
 * Leaves the mirror in `dir` at the head of `branch` as GitLab has it now: fetched without history, checked out
 * by force, and without the files that commit does not have (what git ignores stays: the graph and its ignore
 * file). Returns the commit it left, which is the one built even if the branch moved since it was asked.
 */
export async function checkout(dir: string, url: string, branch: string): Promise<string> {
  await mkdir(dir, { recursive: true });
  if (!(await exists(path.join(dir, '.git')))) await git(['init', '--quiet', dir], { timeoutMs: LOCAL_MS });
  const exclude = path.join(dir, '.git', 'info', 'exclude');
  const excluded = await readFile(exclude, 'utf8').catch(() => '');
  const missing = KEPT.filter((line) => !excluded.split(/\r?\n/).includes(line));
  if (missing.length) {
    await mkdir(path.dirname(exclude), { recursive: true });
    await writeFile(exclude, `${excluded.replace(/\s*$/, excluded ? '\n' : '')}${missing.join('\n')}\n`, 'utf8');
  }
  await git(['-C', dir, 'config', 'remote.origin.url', url], { timeoutMs: LOCAL_MS });
  const tracking = `refs/remotes/origin/${branch}`;
  await git(['-C', dir, 'fetch', '--quiet', '--no-tags', '--depth', '1', 'origin', `+refs/heads/${branch}:${tracking}`], { timeoutMs: FETCH_MS });
  await git(['-C', dir, 'checkout', '--quiet', '--force', '--detach', tracking], { timeoutMs: LOCAL_MS });
  await git(['-C', dir, 'clean', '-fdq'], { timeoutMs: LOCAL_MS });
  return (await git(['-C', dir, 'rev-parse', 'HEAD'], { timeoutMs: LOCAL_MS })).trim();
}

/** When the mirror's commit was made (ISO 8601). */
export async function commitDate(dir: string): Promise<string> {
  return (await git(['-C', dir, 'log', '-1', '--format=%cI', 'HEAD'], { timeoutMs: LOCAL_MS })).trim();
}
