import { type ChildProcess, spawn, spawnSync } from 'node:child_process';

/**
 * Runs the programs the graph builder needs (git, graphify) without a shell, with a time limit, and turns
 * their failures into messages that carry no secret: no credentials in a URL, no token of the environment.
 * A builder that is told to stop (SC-2026-010) kills what is running, with the processes they started.
 */

/** The programs running now, so a stop can kill them. */
const running = new Set<ChildProcess>();
let stopping = false;

/** Kills a process and every process it started: graphify runs Python under a launcher of its own. */
export function killTree(pid: number): void {
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
    return;
  }
  try {
    process.kill(pid, 'SIGKILL');
  } catch {
    // Already gone.
  }
}

/** From now on nothing new runs, and what runs is killed with its children. */
export function stopAll(): void {
  stopping = true;
  for (const child of running) if (child.pid !== undefined) killTree(child.pid);
}

/** The variables whose values never reach a message: the GitLab credential and the builder's own token. */
const SECRET_VARIABLES = ['KB_GITLAB_TOKEN', 'KB_TOKEN'];
const MAX_MESSAGE = 1500;
/** Secrets this process knows besides its variables: the GitLab tokens of the panel (SC-2026-011). */
const secrets = new Set<string>();

/** From now on `redact` hides these values too. */
export function rememberSecrets(values: Iterable<string>): void {
  for (const value of values) if (value.trim().length >= 4) secrets.add(value.trim());
}

/** `text` without the user and password a URL may carry nor the value of a secret, and short enough for the state. */
export function redact(text: string, env: NodeJS.ProcessEnv = process.env): string {
  let clean = text.replace(/([a-z+]+:\/\/)[^@/\s]+@/gi, '$1');
  const values = [...SECRET_VARIABLES.map((name) => env[name]?.trim()), ...secrets];
  for (const value of values) if (value && value.length >= 4) clean = clean.split(value).join('***');
  return clean.length > MAX_MESSAGE ? `${clean.slice(0, MAX_MESSAGE)}…` : clean;
}

export class RunError extends Error {}

export interface RunOptions {
  cwd?: string;
  timeoutMs: number;
  env?: NodeJS.ProcessEnv;
  /** What the program reads from its standard input (SC-2026-014: the paths `git check-ignore --stdin` checks). */
  input?: string;
  /** Exit codes that are not a failure besides 0: `git check-ignore` exits 1 when nothing is ignored. */
  okCodes?: readonly number[];
}

/** A script (`.mjs`, `.js`, `.ts`) runs with this same Node; anything else, as a program. */
function commandOf(program: string, args: string[]): [string, string[]] {
  return /\.(mjs|js|ts)$/i.test(program) ? [process.execPath, [program, ...args]] : [program, args];
}

/** Runs `program` and gives its standard output; a failure, a time out or a missing program is a RunError with a clean message. */
export function run(program: string, args: string[], options: RunOptions): Promise<string> {
  const [command, argv] = commandOf(program, args);
  const env = options.env ?? process.env;
  if (stopping) return Promise.reject(new RunError(`${program}: el constructor se está deteniendo`));
  return new Promise((resolve, reject) => {
    const input = options.input;
    const child = spawn(command, argv, {
      cwd: options.cwd,
      env,
      windowsHide: true,
      timeout: options.timeoutMs,
      stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'],
    });
    running.add(child);
    const out: Buffer[] = [];
    const err: Buffer[] = [];
    child.stdout?.on('data', (chunk: Buffer) => out.push(chunk));
    child.stderr?.on('data', (chunk: Buffer) => err.push(chunk));
    if (input !== undefined && child.stdin) {
      // A program that ends before reading all of it closes the pipe: what it said is what counts.
      child.stdin.on('error', () => undefined);
      child.stdin.end(input, 'utf8');
    }
    child.on('error', (error) => {
      running.delete(child);
      reject(new RunError(redact(`${program}: ${error.message}`, env)));
    });
    child.on('close', (code, signal) => {
      running.delete(child);
      if (code === 0 || (code !== null && options.okCodes?.includes(code))) {
        resolve(Buffer.concat(out).toString('utf8'));
        return;
      }
      const why = signal ? `se detuvo (${signal}; ¿pasó de ${Math.round(options.timeoutMs / 1000)} s?)` : `salió con ${code}`;
      const detail = Buffer.concat(err).toString('utf8').trim() || Buffer.concat(out).toString('utf8').trim();
      reject(new RunError(redact(`${program} ${args[0] ?? ''} ${why}${detail ? `: ${detail}` : ''}`, env)));
    });
  });
}
