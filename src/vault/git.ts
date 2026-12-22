import { execFile } from 'node:child_process';
import { access, mkdtemp, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const MAX_INLINE_PATHSPEC = 6000;
/**
 * The prefix of the server's own variables (SC-2026-040, SC-2026-048): a server started by hand has its secrets among
 * them (the passphrase of the backup, the password of the accounts' database, a token), and every git it runs, with
 * its hooks and its credential helpers, would inherit them. None goes to a git, whatever its case: Windows reads
 * `kb_respaldo_clave` as `KB_RESPALDO_CLAVE`, and a copy of the environment keeps the case it was written in.
 */
const SERVER_VARIABLES = 'KB_';

/** `env` without the server's own variables (`KB_*`, in any case): what a git child of the server inherits. What a git needs of them is passed by name. */
export function withoutServerSecrets(env: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  return Object.fromEntries(Object.entries(env).filter(([name]) => !name.toUpperCase().startsWith(SERVER_VARIABLES)));
}
/** An `index.lock` older than this was left by a git that died; a younger one is another git at work. */
const STALE_LOCK_MS = 60_000;
/** How long a git of the vault may take (SC-2026-041): past it, it is cut, so that it never holds the write lock for good. */
export const GIT_TIMEOUT_MS = 60_000;

/** A git of the vault that did not answer in its time and was cut: the request fails with this, and the lock is freed. */
export class GitTimeoutError extends Error {
  override readonly name = 'GitTimeoutError';
}

/**
 * A git that was cut is not an empty answer (SC-2026-041): an empty history or «no such commit» would be a lie. The
 * calls that take a failure as «nothing» let this one through.
 */
function passCut(error: unknown): void {
  if (error instanceof GitTimeoutError) throw error;
}

/** How the vault's git runs: another program before git's arguments (a test's), and its time. */
export interface LocalGitOptions {
  /** The program that runs git; `git` when absent. */
  program?: string;
  /** Arguments that go before git's own, as a script for `program`. */
  prefix?: string[];
  timeoutMs?: number;
}

/**
 * Why the vault cannot take commits. `no-repo`: the folder is missing or git does not know it.
 * `blocked`: a repository in a state git refuses to commit in, until a person fixes it.
 */
export interface GitProblem {
  kind: 'no-repo' | 'blocked';
  code: 'propiedad' | 'merge' | 'rebase' | 'lock' | 'git';
  detail: string;
}

/** Milliseconds since the file was last modified, or undefined when it does not exist. */
async function ageOf(file: string, now: number): Promise<number | undefined> {
  try {
    return now - (await stat(file)).mtimeMs;
  } catch {
    return undefined;
  }
}

export interface GitAuthor {
  name: string;
  email: string;
}

export interface CommitInfo {
  sha: string;
  date: string;
  author: string;
  email: string;
  subject: string;
  operation?: string;
}

/** A commit that removed files: the paths it removed and its first parent, the last commit where they existed. */
export interface DeletionCommit {
  sha: string;
  parent: string;
  paths: string[];
  date: string;
  author: string;
  subject: string;
}

const FIELD = '\x1f';
const RECORD = '\x1e';

/** Thin wrapper over the git CLI; arguments are passed as an array, never through a shell. */
export class LocalGit {
  readonly dir: string;
  private readonly env: NodeJS.ProcessEnv;
  private readonly options: LocalGitOptions;
  private cut: { at: string; message: string } | undefined;

  /**
   * The last call that did not answer in its time and was cut (SC-2026-041), even one whose caller took the failure in
   * (a check of the vault does): Inicio and Salud say it.
   */
  lastTimeout(): { at: string; message: string } | undefined {
    return this.cut;
  }

  /** `env` adds to the process environment of every git call; tests use it to make git behave as another user. */
  constructor(dir: string, env: NodeJS.ProcessEnv = {}, options: LocalGitOptions = {}) {
    this.dir = dir;
    this.env = env;
    this.options = options;
  }

  private async git(args: string[], maxBuffer = 20 * 1024 * 1024): Promise<string> {
    return (await this.gitBytes(args, maxBuffer)).toString('utf8');
  }

  private async gitBytes(args: string[], maxBuffer = 20 * 1024 * 1024): Promise<Buffer> {
    const timeout = this.options.timeoutMs ?? GIT_TIMEOUT_MS;
    try {
      // core.longpaths: on Windows, git refuses paths over 260 characters (deep vault folder + module doc/).
      const { stdout } = await run(
        this.options.program ?? 'git',
        [...(this.options.prefix ?? []), '-c', 'core.quotepath=off', '-c', 'core.longpaths=true', ...args],
        {
          cwd: this.dir,
          maxBuffer,
          windowsHide: true,
          encoding: 'buffer',
          timeout,
          killSignal: 'SIGKILL',
          env: {
            ...withoutServerSecrets(process.env),
            ...this.env,
            GIT_TERMINAL_PROMPT: '0',
            GIT_COMMITTER_NAME: 'kb-mcp',
            GIT_COMMITTER_EMAIL: 'kb-mcp@localhost',
          },
        },
      );
      return stdout;
    } catch (error) {
      const failed = error as { killed?: boolean; signal?: string | null };
      if (failed.killed && failed.signal) {
        const command = args.find((arg) => /^[a-z][a-z-]*$/.test(arg)) ?? 'git';
        const message = `git no respondió en ${Math.round(timeout / 1000)} s (${command}) y se cortó: el pedido no se aplicó; reintente`;
        this.cut = { at: new Date().toISOString(), message };
        throw new GitTimeoutError(message);
      }
      throw error;
    }
  }

  async init(): Promise<void> {
    await this.git(['init', '--initial-branch=main']);
    await this.git(['config', 'core.autocrlf', 'false']);
    await this.git(['config', 'core.safecrlf', 'false']);
  }

  /**
   * A repository cloned from a bundle, left as `init()` leaves one: no remote (a bundle is not a place
   * to push to), line endings untouched, and long paths allowed for whoever opens it without this
   * wrapper. `dir` does not exist yet or holds nothing; its parent folder must exist. With `allBranches`,
   * every branch of the bundle stays as a local one (the code's repository has several; a vault, one).
   */
  static async cloneBundle(bundle: string, dir: string, env: NodeJS.ProcessEnv = {}, options: { allBranches?: boolean } = {}): Promise<LocalGit> {
    const target = path.resolve(dir);
    // `clone -c` writes each setting into the new repository and already applies it to the first checkout:
    // with a global autocrlf=true, a checkout before the setting would leave every file "modified".
    const settings = ['core.longpaths=true', 'core.autocrlf=false', 'core.safecrlf=false'].flatMap((setting) => ['-c', setting]);
    await new LocalGit(path.dirname(target), env).git(['clone', '--quiet', ...settings, bundle, target]);
    const git = new LocalGit(target, env);
    // A clone keeps the other branches as the remote's only: they would go away with it.
    if (options.allBranches) await git.git(['fetch', '--quiet', '--update-head-ok', 'origin', '+refs/heads/*:refs/heads/*']);
    await git.git(['remote', 'remove', 'origin']);
    return git;
  }

  /**
   * Whether the vault can take commits right now. A merge or rebase left half done, a folder git
   * considers another user's ("dubious ownership") or an `index.lock` of a git that died all make every
   * commit fail; a person has to fix them. A young `index.lock` is another git at work and is not reported.
   */
  async check(now = Date.now()): Promise<GitProblem | undefined> {
    try {
      await access(this.dir);
    } catch {
      return { kind: 'no-repo', code: 'git', detail: `no existe la carpeta ${this.dir}` };
    }
    try {
      if ((await this.git(['rev-parse', '--is-inside-work-tree'])).trim() !== 'true')
        return { kind: 'no-repo', code: 'git', detail: 'no es un repositorio git' };
    } catch (error) {
      // git explains itself on stderr; a git that could not start (Windows out of resources, a path that is not a
      // folder) leaves it empty, and then the error's message is all there is to tell.
      const stderr = String((error as { stderr?: unknown }).stderr ?? '').trim() || (error instanceof Error ? error.message : String(error)).trim();
      if (/not a git repository/i.test(stderr)) return { kind: 'no-repo', code: 'git', detail: stderr.split('\n')[0]! };
      // git names the command that marks the folder as safe; the administrator needs it verbatim.
      if (/dubious ownership/i.test(stderr)) return { kind: 'blocked', code: 'propiedad', detail: stderr.replace(/\s+/g, ' ') };
      return { kind: 'blocked', code: 'git', detail: stderr.split('\n').slice(0, 3).join(' | ') };
    }
    const [merge, rebaseMerge, rebaseApply, lock] = (
      await this.git(['rev-parse', '--git-path', 'MERGE_HEAD', '--git-path', 'rebase-merge', '--git-path', 'rebase-apply', '--git-path', 'index.lock'])
    )
      .split('\n')
      .map((line) => path.resolve(this.dir, line.trim()));
    if ((await ageOf(merge!, now)) !== undefined) {
      return { kind: 'blocked', code: 'merge', detail: 'hay un merge pendiente en el vault: resuélvalo o abórtelo con "git merge --abort"' };
    }
    if ((await ageOf(rebaseMerge!, now)) !== undefined || (await ageOf(rebaseApply!, now)) !== undefined) {
      return { kind: 'blocked', code: 'rebase', detail: 'hay un rebase pendiente en el vault: termínelo o abórtelo con "git rebase --abort"' };
    }
    const lockAge = await ageOf(lock!, now);
    if (lockAge !== undefined && lockAge > STALE_LOCK_MS) {
      return {
        kind: 'blocked',
        code: 'lock',
        detail: `.git/index.lock lleva ${Math.round(lockAge / 60_000)} min: lo dejó un git que se cortó; si ningún git corre sobre el vault, bórrelo a mano`,
      };
    }
    return undefined;
  }

  /**
   * Frees a vault `check()` finds blocked by what a person would undo by hand (SC-2026-031): aborts the merge or the
   * rebase left half done, or removes an `index.lock` old enough to be from a git that died. With a young lock another
   * git is at work, and nothing is touched. A folder git considers another user's is not freed here: marking it safe
   * needs the administrator of the machine.
   */
  async release(now = Date.now()): Promise<{ result: 'liberado' | 'en-marcha' | 'sin-bloqueo' | 'no-se-libera'; problem?: GitProblem }> {
    const problem = await this.check(now);
    if (problem && problem.code !== 'merge' && problem.code !== 'rebase' && problem.code !== 'lock') return { result: 'no-se-libera', problem };
    const lock = path.resolve(this.dir, (await this.git(['rev-parse', '--git-path', 'index.lock'])).trim());
    const lockAge = await ageOf(lock, now);
    if (lockAge !== undefined && lockAge <= STALE_LOCK_MS) return { result: 'en-marcha' };
    if (!problem) return { result: 'sin-bloqueo' };
    if (problem.code === 'merge') await this.git(['merge', '--abort']);
    else if (problem.code === 'rebase') await this.git(['rebase', '--abort']);
    else await rm(lock, { force: true });
    return { result: 'liberado', problem };
  }

  /** Whether the folder is a git repository, in whatever state. */
  async isRepository(): Promise<boolean> {
    return (await this.check())?.kind !== 'no-repo';
  }

  async head(): Promise<string> {
    try {
      return (await this.git(['rev-parse', 'HEAD'])).trim();
    } catch (error) {
      passCut(error);
      return '';
    }
  }

  /** Commits only the given paths, so pending manual edits elsewhere are not swept in. */
  async commitPaths(paths: string[], message: string, author: GitAuthor, trailers: Record<string, string> = {}): Promise<string> {
    const full = Object.keys(trailers).length
      ? `${message}\n\n${Object.entries(trailers)
          .map(([key, value]) => `${key}: ${value}`)
          .join('\n')}`
      : message;
    const commitArgs = ['commit', '--no-verify', '--quiet', `--author=${author.name} <${author.email}>`, '-m', full];
    if (paths.join(' ').length <= MAX_INLINE_PATHSPEC) {
      await this.git(['add', '--all', '--', ...paths]);
      await this.unstagedIfFails(() => this.git([...commitArgs, '--', ...paths]), ['--', ...paths]);
      return this.head();
    }
    // Bulk writes (imports) exceed the Windows command-line limit, so the paths travel in a file.
    const folder = await mkdtemp(path.join(os.tmpdir(), 'kb-pathspec-'));
    const pathspec = path.join(folder, 'paths');
    try {
      await writeFile(pathspec, paths.join('\0'), 'utf8');
      const fromFile = [`--pathspec-from-file=${pathspec}`, '--pathspec-file-nul'];
      await this.git(['add', '--all', ...fromFile]);
      await this.unstagedIfFails(() => this.git([...commitArgs, ...fromFile]), fromFile);
    } finally {
      await rm(folder, { recursive: true, force: true });
    }
    return this.head();
  }

  /**
   * A commit that did not end (it failed, or it was cut, SC-2026-041) leaves its paths staged: they go back out of the
   * index, so that the caller's rollback of the files leaves the vault as it was and the next commit does not trip on
   * them. Best effort: the failure of the commit is what the caller hears.
   */
  private async unstagedIfFails(commit: () => Promise<unknown>, pathspec: string[]): Promise<void> {
    try {
      await commit();
    } catch (error) {
      await this.git(['reset', '--quiet', ...pathspec]).catch(() => undefined);
      throw error;
    }
  }

  async changedPaths(): Promise<string[]> {
    const output = await this.git(['status', '--porcelain=v1', '-z', '--untracked-files=all']);
    const paths: string[] = [];
    const parts = output.split('\0').filter(Boolean);
    for (let i = 0; i < parts.length; i++) {
      const entry = parts[i]!;
      const status = entry.slice(0, 2);
      paths.push(entry.slice(3));
      if (status.includes('R') || status.includes('C')) i++;
    }
    return paths;
  }

  /** Commits newest first; `skip` leaves out that many before the page (SC-2026-027). */
  async log(options: { path?: string; since?: string; limit: number; skip?: number; author?: string }): Promise<CommitInfo[]> {
    const format = ['%H', '%aI', '%an', '%ae', '%s', '%(trailers:key=KB-Operation,valueonly,separator=%x2C)'].join('%x1f') + '%x1e';
    const args = ['log', `--format=${format}`, `-n`, String(options.limit)];
    if (options.skip) args.push(`--skip=${options.skip}`);
    if (options.since) args.push(`--since=${options.since}`);
    if (options.author) args.push(`--author=${options.author}`);
    if (options.path) args.push('--', options.path);
    let output: string;
    try {
      output = await this.git(args);
    } catch (error) {
      passCut(error);
      return [];
    }
    return output
      .split(RECORD)
      .map((record) => record.trim())
      .filter(Boolean)
      .map((record) => {
        const [sha, date, author, email, subject, operation] = record.split(FIELD);
        return { sha: sha!, date: date!, author: author!, email: email!, subject: subject!, operation: operation?.trim() || undefined };
      });
  }

  async show(commit: string, path: string): Promise<string> {
    return this.git(['show', `${commit}:${path}`]);
  }

  /** The file as it was at `commit`, byte for byte: an attachment, or a note still to decode. */
  async showBytes(commit: string, path: string): Promise<Buffer> {
    return this.gitBytes(['show', `${commit}:${path}`]);
  }

  /**
   * Commits that removed files, newest first, each with the paths it removed and its first parent (the
   * last commit where those files still existed). `pathspecs` narrows both the commits and the paths
   * listed; a renamed file is not a removed one. Each one says who made it, when and its subject (the papelera of
   * SC-2026-027). There is no `--skip`: with `--diff-filter`, git counts it over other commits than `-n`, and the
   * same commit would come back on the next page.
   */
  async deletedPaths({ limit, pathspecs = [] }: { limit: number; pathspecs?: string[] }): Promise<DeletionCommit[]> {
    const args = ['log', '--diff-filter=D', '--name-only', `--format=${RECORD}%H${FIELD}%P${FIELD}%aI${FIELD}%an${FIELD}%s`, '-n', String(limit)];
    if (pathspecs.length) args.push('--', ...pathspecs);
    let output: string;
    try {
      output = await this.git(args);
    } catch (error) {
      passCut(error);
      return [];
    }
    return output
      .split(RECORD)
      .map((record) => record.trim())
      .filter(Boolean)
      .map((record) => {
        const [header, ...lines] = record.split('\n');
        const [sha, parents, date, author, subject] = header!.split(FIELD);
        return {
          sha: sha!.trim(),
          parent: parents?.trim().split(' ')[0] ?? '',
          paths: lines.map((line) => line.trim()).filter(Boolean),
          date: date ?? '',
          author: author ?? '',
          subject: subject ?? '',
        };
      });
  }

  async diff(from: string, to: string, path: string, maxBytes: number): Promise<{ diff: string; truncated: boolean }> {
    const output = await this.git(['diff', '--no-color', from, to, '--', path]);
    const truncated = Buffer.byteLength(output, 'utf8') > maxBytes;
    return { diff: truncated ? output.slice(0, maxBytes) : output, truncated };
  }

  async isCommit(ref: string): Promise<boolean> {
    if (!/^[0-9a-f]{7,40}$/.test(ref)) return false;
    try {
      await this.git(['cat-file', '-e', `${ref}^{commit}`]);
      return true;
    } catch (error) {
      passCut(error);
      return false;
    }
  }

  /** Every ref with every commit behind it, in one file git can clone from: what a backup carries. */
  async bundle(file: string): Promise<void> {
    await this.git(['bundle', 'create', file, '--all']);
  }

  /** The branch HEAD is on (`main` in a vault made by `kb init`); empty when HEAD is detached. */
  async branch(): Promise<string> {
    const name = (await this.git(['rev-parse', '--abbrev-ref', 'HEAD'])).trim();
    return name === 'HEAD' ? '' : name;
  }

  /** How many commits lead to `ref`. */
  async commitCount(ref = 'HEAD'): Promise<number> {
    return Number((await this.git(['rev-list', '--count', ref])).trim());
  }

  /** The folder of the working tree `dir` is in: `dir` itself, or a folder above it when `dir` is inside a repository. */
  async topLevel(): Promise<string> {
    return (await this.git(['rev-parse', '--show-toplevel'])).trim();
  }

  /** The local branches, by name. */
  async branches(): Promise<string[]> {
    return (await this.git(['for-each-ref', '--format=%(refname:short)', 'refs/heads'])).split('\n').filter(Boolean).sort();
  }

  /** Every file committed at `ref`, as posix paths relative to the vault; the working tree is not consulted. */
  async listTree(ref = 'HEAD'): Promise<string[]> {
    return (await this.git(['ls-tree', '-r', '--name-only', '-z', ref])).split('\0').filter(Boolean);
  }
}
