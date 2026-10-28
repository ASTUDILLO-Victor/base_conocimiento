import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const run = promisify(execFile);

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

const FIELD = '\x1f';
const RECORD = '\x1e';

/** Thin wrapper over the git CLI; arguments are passed as an array, never through a shell. */
export class LocalGit {
  readonly dir: string;

  constructor(dir: string) {
    this.dir = dir;
  }

  private async git(args: string[], maxBuffer = 20 * 1024 * 1024): Promise<string> {
    const { stdout } = await run('git', ['-c', 'core.quotepath=off', ...args], {
      cwd: this.dir,
      maxBuffer,
      windowsHide: true,
      env: {
        ...process.env,
        GIT_TERMINAL_PROMPT: '0',
        GIT_COMMITTER_NAME: 'kb-mcp',
        GIT_COMMITTER_EMAIL: 'kb-mcp@localhost',
      },
    });
    return stdout;
  }

  async init(): Promise<void> {
    await this.git(['init', '--initial-branch=main']);
    await this.git(['config', 'core.autocrlf', 'false']);
    await this.git(['config', 'core.safecrlf', 'false']);
  }

  async isRepository(): Promise<boolean> {
    try {
      return (await this.git(['rev-parse', '--is-inside-work-tree'])).trim() === 'true';
    } catch {
      return false;
    }
  }

  async head(): Promise<string> {
    try {
      return (await this.git(['rev-parse', 'HEAD'])).trim();
    } catch {
      return '';
    }
  }

  /** Commits only the given paths, so pending manual edits elsewhere are not swept in. */
  async commitPaths(paths: string[], message: string, author: GitAuthor, trailers: Record<string, string> = {}): Promise<string> {
    await this.git(['add', '--all', '--', ...paths]);
    const full = Object.keys(trailers).length
      ? `${message}\n\n${Object.entries(trailers)
          .map(([key, value]) => `${key}: ${value}`)
          .join('\n')}`
      : message;
    await this.git(['commit', '--no-verify', '--quiet', `--author=${author.name} <${author.email}>`, '-m', full, '--', ...paths]);
    return this.head();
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

  async log(options: { path?: string; since?: string; limit: number; author?: string }): Promise<CommitInfo[]> {
    const format = ['%H', '%aI', '%an', '%ae', '%s', '%(trailers:key=KB-Operation,valueonly,separator=%x2C)'].join('%x1f') + '%x1e';
    const args = ['log', `--format=${format}`, `-n`, String(options.limit)];
    if (options.since) args.push(`--since=${options.since}`);
    if (options.author) args.push(`--author=${options.author}`);
    if (options.path) args.push('--', options.path);
    let output: string;
    try {
      output = await this.git(args);
    } catch {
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
    } catch {
      return false;
    }
  }
}
