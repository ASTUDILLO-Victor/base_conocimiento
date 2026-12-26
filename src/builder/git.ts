import { createHash } from 'node:crypto';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { type GitCredential, scopeFor } from '../graph/credentials.ts';
import { repoUrlProblem } from '../knowledge/repo-url.ts';
import { withoutServerSecrets } from '../vault/git.ts';
import { type RunOptions, rememberSecrets, run } from './run.ts';

/**
 * The mirrors of the repositories the builder graphs: one folder per repository with the tree of the commit it
 * builds and nothing of the history (a shallow fetch), the graph and its ignore file kept out of git's way. git
 * never asks anything. The GitLab credential of each repository is the one of its scope among those the panel
 * loaded (SC-2026-011), which the server sends to the builder it runs; the builder the server runs needs one for
 * every repository (SC-2026-015), and one run apart, without any, uses KB_GITLAB_TOKEN (and KB_GITLAB_USUARIO) or the
 * credential manager of its account. Each git that talks with GitLab gets only the credential of its repository, in
 * its own environment. A repository's address is checked before any git runs, goes after `--`, and git reaches it
 * only by https.
 */

/** The credentials of the panel, as the server sent them; empty until it does. */
let panelCredentials: GitCredential[] = [];
/** Whether every repository needs a credential of the panel: the builder the server runs (SC-2026-015). */
let panelOnly = false;

/** From now on a repository no credential of the panel covers fails, even with KB_GITLAB_TOKEN in the environment. */
export function requirePanelCredentials(on = true): void {
  panelOnly = on;
}

/** An address that is not `https://<server>/<path>`: refused before any git runs (SC-2026-015). */
export class InvalidRepoUrlError extends Error {
  override readonly name = 'InvalidRepoUrlError';
}

/** `url` when it has the one form of a repository's address; else an InvalidRepoUrlError that never shows a password. */
function checked(url: string): string {
  const problem = repoUrlProblem(url);
  if (problem) throw new InvalidRepoUrlError(`La dirección del repositorio «${url.replace(/^([a-z+]+:\/\/)[^@/]+@/i, '$1')}» ${problem}`);
  return url;
}

/** The credentials the server sent: from now on each repository uses the one of its scope, and none else. */
export function setCredentials(list: readonly GitCredential[]): void {
  panelCredentials = list.map((credential) => ({ ...credential }));
  rememberSecrets(panelCredentials.map((credential) => credential.token));
}

/** The scope whose credential `url` uses, when the panel loaded credentials and one covers it. */
export function credentialScopeOf(url: string): string | undefined {
  return scopeFor(url, panelCredentials)?.alcance;
}

/** With credentials of the panel, a repository none of them covers is not tried with another one. */
export class MissingCredentialError extends Error {
  override readonly name = 'MissingCredentialError';
}

function credentialEnv(url: string | undefined): NodeJS.ProcessEnv {
  if (url === undefined || (!panelOnly && !panelCredentials.length)) return {};
  const credential = scopeFor(url, panelCredentials);
  if (!credential) throw new MissingCredentialError(`Sin credencial de GitLab para ${url}: cárguela en Sistema → Grafos del panel`);
  return { KB_GITLAB_TOKEN: credential.token, KB_GITLAB_USUARIO: credential.usuario };
}

/** The git the builder runs: KB_GIT names another one (a portable git, or a test's). */
export function gitProgram(env: NodeJS.ProcessEnv = process.env): string {
  return env['KB_GIT']?.trim() || 'git';
}

const REMOTE_MS = 2 * 60_000;
const FETCH_MS = 30 * 60_000;
const LOCAL_MS = 5 * 60_000;
/** What git leaves alone in a mirror: the graph graphify writes and the ignore file the builder writes. */
/** The account a builder run apart gets from its environment (SC-2026-015), by name: the only variables of the server a git needs. */
const BUILDER_ACCOUNT = ['KB_GITLAB_TOKEN', 'KB_GITLAB_USUARIO'] as const;

function accountOfTheBuilder(): NodeJS.ProcessEnv {
  return Object.fromEntries(BUILDER_ACCOUNT.flatMap((name) => (process.env[name] === undefined ? [] : [[name, process.env[name]]])));
}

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

/**
 * Runs git; with `url`, the one it talks to in GitLab, git gets the credential of that repository. git reaches a
 * remote only by https (SC-2026-015), unless the environment it inherits names other transports itself: whoever starts
 * the server chose them, as the tests do for their local repositories.
 */
export async function git(args: string[], options: RunOptions & { url?: string }): Promise<string> {
  const { url, ...rest } = options;
  // No variable of the server reaches git (SC-2026-048) but the account of a builder run apart, which the helper reads.
  const inherited = { ...withoutServerSecrets(process.env), ...accountOfTheBuilder(), ...rest.env };
  const env = {
    ...inherited,
    ...credentialEnv(url),
    GIT_ALLOW_PROTOCOL: inherited['GIT_ALLOW_PROTOCOL']?.trim() || 'https',
    GIT_TERMINAL_PROMPT: '0',
    GCM_INTERACTIVE: 'never',
  };
  return run(gitProgram({ ...process.env, ...rest.env }), [...credentialArgs(env), ...args], { ...rest, env });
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

/** GitLab refused the credential, as git says it: not a network failure. */
const REFUSED = /authentication failed|access denied|http basic|could not read username|\b40[13]\b/i;

export function refusedByGitlab(message: string): boolean {
  return REFUSED.test(message);
}

/** The branches of a repository in GitLab, sorted, and its default one (SC-2026-014: the wizard offers them). */
export async function remoteBranches(url: string): Promise<{ ramas: string[]; por_omision: string | null }> {
  const out = await git(['ls-remote', '--symref', '--', checked(url), 'HEAD', 'refs/heads/*'], { timeoutMs: REMOTE_MS, url });
  const ramas = [...out.matchAll(/^[0-9a-f]{40}\s+refs\/heads\/(\S+)$/gm)].map((match) => match[1]!).sort((a, b) => a.localeCompare(b));
  return { ramas, por_omision: /^ref: refs\/heads\/(\S+)\s+HEAD$/m.exec(out)?.[1] ?? null };
}

/**
 * The head of `branch` in a bare copy for the wizard (SC-2026-014), apart from the mirrors, so a question never
 * touches a mirror a build may be using: without history, and without the files' contents when GitLab allows it
 * (a partial clone: the contents come only when asked, like the repository's own `.graphifyignore`). Returns its commit.
 */
export async function fetchTree(dir: string, url: string, branch: string): Promise<string> {
  checked(url);
  const local = { timeoutMs: LOCAL_MS };
  if (!(await exists(path.join(dir, 'HEAD')))) {
    await mkdir(path.dirname(dir), { recursive: true });
    await git(['init', '--bare', '--quiet', dir], local);
    for (const [key, value] of [
      ['core.repositoryformatversion', '1'],
      ['extensions.partialClone', 'origin'],
      ['remote.origin.promisor', 'true'],
      ['remote.origin.partialclonefilter', 'blob:none'],
    ] as const) {
      await git(['-C', dir, 'config', key, value], local);
    }
  }
  await git(['-C', dir, 'config', '--', 'remote.origin.url', url], local);
  const ref = `refs/asistente/${branch}`;
  await git(['-C', dir, 'fetch', '--quiet', '--no-tags', '--depth', '1', '--filter=blob:none', 'origin', `+refs/heads/${branch}:${ref}`], {
    timeoutMs: FETCH_MS,
    url,
  });
  return (await git(['-C', dir, 'rev-parse', ref], local)).trim();
}

/** The files of the commit `fetchTree` left for `branch`, with `/`. */
export async function treeFiles(dir: string, branch: string): Promise<string[]> {
  const out = await git(['-C', dir, 'ls-tree', '-r', '--name-only', '-z', `refs/asistente/${branch}`], { timeoutMs: LOCAL_MS });
  return out.split('\0').filter(Boolean);
}

/** A file of that commit; its contents may come from GitLab now (a partial clone), with the repository's credential. */
export async function fileAt(dir: string, url: string, branch: string, file: string): Promise<string> {
  return git(['-C', dir, 'show', `refs/asistente/${branch}:${file}`], { timeoutMs: REMOTE_MS, url: checked(url) });
}

/**
 * Which of `files` a set of ignore lines leaves out, asked to git with the rules graphify 0.9.57 reads its
 * `.graphifyignore` with (negations included, the last line that matches wins), in a folder of its own and
 * without the account's global ignore file.
 */
export async function ignoredBy(folder: string, lines: readonly string[], files: readonly string[]): Promise<Set<string>> {
  await mkdir(folder, { recursive: true });
  if (!(await exists(path.join(folder, '.git')))) await git(['init', '--quiet', folder], { timeoutMs: LOCAL_MS });
  await writeFile(path.join(folder, '.gitignore'), lines.length ? `${lines.join('\n')}\n` : '', 'utf8');
  if (!files.length) return new Set();
  const out = await git(['-c', 'core.excludesFile=', '-C', folder, 'check-ignore', '--no-index', '--stdin', '-z'], {
    timeoutMs: LOCAL_MS,
    input: `${files.join('\0')}\0`,
    okCodes: [1],
  });
  return new Set(out.split('\0').filter(Boolean));
}

/** The commit at the head of `branch` in GitLab; with no branch, the repository's default one and its head. */
export async function remoteHead(url: string, branch: string | null): Promise<{ rama: string; commit: string }> {
  checked(url);
  if (branch === null) {
    const out = await git(['ls-remote', '--symref', '--', url, 'HEAD'], { timeoutMs: REMOTE_MS, url });
    const named = /^ref: refs\/heads\/(\S+)\s+HEAD$/m.exec(out)?.[1];
    const commit = /^([0-9a-f]{40})\s+HEAD$/m.exec(out)?.[1];
    if (!named || !commit) throw new MissingBranchError('El repositorio no dice cuál es su rama por omisión: configure la rama');
    return { rama: named, commit };
  }
  const out = await git(['ls-remote', '--', url, `refs/heads/${branch}`], { timeoutMs: REMOTE_MS, url });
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
  checked(url);
  await mkdir(dir, { recursive: true });
  if (!(await exists(path.join(dir, '.git')))) await git(['init', '--quiet', dir], { timeoutMs: LOCAL_MS });
  const exclude = path.join(dir, '.git', 'info', 'exclude');
  const excluded = await readFile(exclude, 'utf8').catch(() => '');
  const missing = KEPT.filter((line) => !excluded.split(/\r?\n/).includes(line));
  if (missing.length) {
    await mkdir(path.dirname(exclude), { recursive: true });
    await writeFile(exclude, `${excluded.replace(/\s*$/, excluded ? '\n' : '')}${missing.join('\n')}\n`, 'utf8');
  }
  await git(['-C', dir, 'config', '--', 'remote.origin.url', url], { timeoutMs: LOCAL_MS });
  const tracking = `refs/remotes/origin/${branch}`;
  await git(['-C', dir, 'fetch', '--quiet', '--no-tags', '--depth', '1', 'origin', `+refs/heads/${branch}:${tracking}`], { timeoutMs: FETCH_MS, url });
  await git(['-C', dir, 'checkout', '--quiet', '--force', '--detach', tracking], { timeoutMs: LOCAL_MS });
  await git(['-C', dir, 'clean', '-fdq'], { timeoutMs: LOCAL_MS });
  return (await git(['-C', dir, 'rev-parse', 'HEAD'], { timeoutMs: LOCAL_MS })).trim();
}

/** When the mirror's commit was made (ISO 8601). */
export async function commitDate(dir: string): Promise<string> {
  return (await git(['-C', dir, 'log', '-1', '--format=%cI', 'HEAD'], { timeoutMs: LOCAL_MS })).trim();
}

/** A commit as an entry declares it: its hash, whole or from 7 characters. */
const COMMIT = /^[0-9a-f]{7,40}$/i;
/** A branch git takes as such, never an option. */
const BRANCH = /^(?!-)(?!.*\.\.)[\w./-]{1,200}$/;

/**
 * Where the builder keeps the history of a repository's commits (SC-2026-020): apart from its mirror, which has one
 * commit only, under `_historia/` in the mirrors' folder, by the address.
 */
export function historyDir(root: string, url: string): string {
  const key = url
    .trim()
    .replace(/\/+$/, '')
    .replace(/\.git$/i, '')
    .toLowerCase();
  return path.join(root, '_historia', `${createHash('sha256').update(key).digest('hex').slice(0, 16)}.git`);
}

/**
 * Which of `commits` reached `main`, the main branch (SC-2026-045): the same commit, or an equivalent one, which is how
 * a cherry-pick or a rebase leaves it (recommendation 1). The history keeps no file contents (`--filter=tree:0`), so the content
 * is recognised by what a commit keeps when it is applied again: who wrote it, when and its subject, or the line
 * «cherry picked from commit <hash>». A squash merge that rewrites the subject is not recognised: it stays missing.
 * `origin`, the branch where the change was made, is fetched first when its commits are not known yet.
 */
export async function integratedCommits(
  dir: string,
  url: string,
  main: string,
  origin: string,
  commits: readonly string[],
): Promise<{ estan: string[]; equivalentes: Array<{ commit: string; en: string }>; faltan: string[] }> {
  if (!BRANCH.test(origin)) throw new MissingBranchError(`«${origin}» no es una rama`);
  const local = { timeoutMs: LOCAL_MS, env: { GIT_NO_LAZY_FETCH: '1' } };
  const known = async (commit: string) =>
    COMMIT.test(commit) ? (await git(['-C', dir, 'rev-parse', '--verify', '--quiet', `${commit}^{commit}`], { ...local, okCodes: [1] })).trim() : '';
  // The commits of the change, from the branch where it was made, so they can be compared.
  if ((await exists(dir)) === false || (await Promise.all(commits.map(known))).some((sha) => !sha)) {
    await commitsOnBranch(dir, url, origin, commits).catch(() => undefined);
  }
  const { estan, faltan } = await commitsOnBranch(dir, url, main, commits);
  const ref = `refs/heads/${main}`;
  const equivalentes: Array<{ commit: string; en: string }> = [];
  const missing: string[] = [];
  for (const commit of faltan) {
    const sha = await known(commit);
    if (!sha) {
      missing.push(commit);
      continue;
    }
    const picked = (await git(['-C', dir, 'log', '--format=%H', '--fixed-strings', `--grep=cherry picked from commit ${sha}`, ref], local))
      .trim()
      .split('\n')[0];
    const [email = '', date = '', subject = ''] = (await git(['-C', dir, 'log', '-1', '--format=%ae%x1f%at%x1f%s', sha], local)).trim().split('\x1f');
    const same = picked
      ? picked
      : (await git(['-C', dir, 'log', '--format=%H%x1f%ae%x1f%at%x1f%s', `--since=${Number(date) - 1}`, ref], local))
          .trim()
          .split('\n')
          .map((line) => line.split('\x1f'))
          .find(([hash, mail, at, line]) => hash !== sha && mail === email && at === date && line === subject)?.[0];
    if (same) equivalentes.push({ commit, en: same });
    else missing.push(commit);
  }
  return { estan, equivalentes, faltan: missing };
}

/**
 * Which of `commits` are on `branch` as GitLab has it now (SC-2026-020). The mirror has a single commit (a shallow
 * fetch), so the builder keeps apart the history of the branch: its commits, without trees nor files
 * (`--filter=tree:0`), fetched again before answering, which is light even for a big repository. A commit is on the
 * branch when the branch contains it; one git does not know, or a hash that is not one, is missing.
 */
export async function commitsOnBranch(dir: string, url: string, branch: string, commits: readonly string[]): Promise<{ estan: string[]; faltan: string[] }> {
  checked(url);
  if (!BRANCH.test(branch)) throw new MissingBranchError(`«${branch}» no es una rama`);
  if (!(await exists(dir))) {
    await mkdir(dir, { recursive: true });
    await git(['init', '--quiet', '--bare', dir], { timeoutMs: LOCAL_MS });
  }
  await git(['-C', dir, 'config', '--', 'remote.origin.url', url], { timeoutMs: LOCAL_MS });
  const ref = `refs/heads/${branch}`;
  await git(['-C', dir, 'fetch', '--quiet', '--no-tags', '--filter=tree:0', 'origin', `+${ref}:${ref}`], { timeoutMs: FETCH_MS, url });
  // What the history does not have is missing: git does not go to GitLab for each unknown commit.
  const local = { timeoutMs: LOCAL_MS, env: { GIT_NO_LAZY_FETCH: '1' } };
  const estan: string[] = [];
  const faltan: string[] = [];
  for (const commit of commits) {
    const sha = COMMIT.test(commit)
      ? (await git(['-C', dir, 'rev-parse', '--verify', '--quiet', `${commit}^{commit}`], { ...local, okCodes: [1] })).trim()
      : '';
    const contained = sha ? (await git(['-C', dir, 'for-each-ref', '--format=%(refname)', '--contains', sha, ref], local)).trim() : '';
    (contained ? estan : faltan).push(commit);
  }
  return { estan, faltan };
}

/** A merge into the main branch (SC-2026-060): its source branch, its commits, who wrote them and the files it touched. */
export interface MergeFound {
  merge: string;
  rama_origen: string;
  commits: string[];
  autor_correo: string;
  titulo: string;
  archivos: string[];
  fecha: string;
}

/** The merges one question returns, at most: the next round goes on from the last one returned. */
export const MAX_MERGES = 30;
const MAX_MERGE_COMMITS = 200;
const MAX_MERGE_FILES = 500;

/**
 * Where the builder keeps the history the merges are read from (SC-2026-060): apart from the one of the evidence, since
 * this one has the trees (never the file contents), to tell the files a merge touched.
 */
export function mergesDir(root: string, url: string): string {
  return path.join(root, '_integraciones', path.basename(historyDir(root, url)));
}

/** The branch a merge names in its subject: «Merge branch 'x' into 'y'» (GitLab and git), or GitHub's pull request. */
export function sourceBranchOf(subject: string): string {
  const named =
    /^Merge branch '([^']+)'/.exec(subject) ??
    /^Merge remote-tracking branch '(?:origin\/)?([^']+)'/.exec(subject) ??
    /^Merge pull request #\d+ from [^/\s]+\/(\S+)/.exec(subject);
  return named?.[1] ?? '';
}

/** The title of a merge: GitLab writes the request's title after a blank line; without it, the subject. */
export function mergeTitleOf(subject: string, body: string): string {
  const line = body
    .split('\n')
    .map((one) => one.trim())
    .find((one) => one && !/^See merge request /i.test(one) && !/^(Closes|Fixes|Resolves|Related to) /i.test(one) && !/^\(cherry picked/i.test(one));
  return (line ?? subject).slice(0, 200);
}

/**
 * The merges into `main` after `since` (SC-2026-060), oldest first, from the first parent of the branch: each with its
 * source branch, the commits it brought, the e-mail of who wrote the last of them, its title, its date and the files it
 * touched against the main branch. Without a starting point it knows (the first round, or a history rewritten), it
 * returns none and the head: nothing before the start counts. `cabeza` is where the next round goes on from.
 */
export async function mergesSince(dir: string, url: string, main: string, since?: string): Promise<{ cabeza: string; integraciones: MergeFound[] }> {
  checked(url);
  if (!BRANCH.test(main)) throw new MissingBranchError(`«${main}» no es una rama`);
  if (!(await exists(dir))) {
    await mkdir(dir, { recursive: true });
    await git(['init', '--quiet', '--bare', dir], { timeoutMs: LOCAL_MS });
  }
  await git(['-C', dir, 'config', '--', 'remote.origin.url', url], { timeoutMs: LOCAL_MS });
  const ref = `refs/heads/${main}`;
  // The trees, never the files: what a merge touched is told by its trees.
  await git(['-C', dir, 'fetch', '--quiet', '--no-tags', '--filter=blob:none', 'origin', `+${ref}:${ref}`], { timeoutMs: FETCH_MS, url });
  const local = { timeoutMs: LOCAL_MS, env: { GIT_NO_LAZY_FETCH: '1' } };
  const head = (await git(['-C', dir, 'rev-parse', ref], local)).trim();
  const start =
    since && COMMIT.test(since) ? (await git(['-C', dir, 'rev-parse', '--verify', '--quiet', `${since}^{commit}`], { ...local, okCodes: [1] })).trim() : '';
  if (!start) return { cabeza: head, integraciones: [] };
  const listed = (await git(['-C', dir, 'log', '--first-parent', '--merges', '--reverse', '--format=%H%x1f%P%x1f%cI%x1f%s', `${start}..${ref}`], local))
    .trim()
    .split('\n')
    .filter(Boolean);
  const taken = listed.slice(0, MAX_MERGES);
  const integraciones: MergeFound[] = [];
  for (const line of taken) {
    const [merge = '', parents = '', fecha = '', subject = ''] = line.split('\x1f');
    const [first, second] = parents.split(' ');
    if (!first || !second) continue;
    const body = await git(['-C', dir, 'log', '-1', '--format=%b', merge], local);
    const commits = (await git(['-C', dir, 'rev-list', '--no-merges', `--max-count=${MAX_MERGE_COMMITS}`, `${first}..${second}`], local))
      .trim()
      .split('\n')
      .filter(Boolean)
      .reverse();
    const author = (await git(['-C', dir, 'log', '-1', '--format=%ae', second], local)).trim().toLowerCase();
    const files = (await git(['-C', dir, 'diff-tree', '--no-commit-id', '--name-only', '-r', first, merge], local))
      .trim()
      .split('\n')
      .filter(Boolean)
      .slice(0, MAX_MERGE_FILES);
    integraciones.push({
      merge,
      rama_origen: sourceBranchOf(subject),
      commits,
      autor_correo: author,
      titulo: mergeTitleOf(subject, body),
      archivos: files,
      fecha,
    });
  }
  // With more merges than a round takes, the next one goes on from the last one taken.
  const last = taken.at(-1)?.split('\x1f')[0];
  return { cabeza: listed.length > MAX_MERGES && last ? last : head, integraciones };
}
