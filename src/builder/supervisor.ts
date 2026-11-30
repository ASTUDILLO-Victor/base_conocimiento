import { type ChildProcess, fork } from 'node:child_process';
import { appendFile, mkdir, rename, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { graphifyVersion } from './graphify.ts';
import type { GitCredential } from '../graph/credentials.ts';
import {
  type BuilderAnswer,
  type BuilderReply,
  type BuilderRequest,
  type CredentialsMessage,
  isAnswer,
  isRequest,
  type QuestionBody,
  type StopMessage,
} from './ipc.ts';
import { killTree, redact, rememberSecrets } from './run.ts';
import { lockOwner } from './state.ts';

/**
 * The builder as a child of the server (SC-2026-010): `kb serve` starts `kb constructor --gestionado` with
 * `fork`, without a window and with the server's account, answers its requests through the IPC channel, keeps
 * what it writes (a file of its own and the last lines in memory, for the panel), starts it again when it ends
 * on its own (after 1, 2, 4… minutes, up to 30) and stops it when asked. Still a process apart (ADR-025): a big
 * graph read for the contracts does not hold the server back, and a failure of the builder does not bring it down.
 */

export const PROCESS_STATES = ['encendido', 'detenido', 'reiniciando', 'fallo'] as const;
export type ProcessState = (typeof PROCESS_STATES)[number];

/** Where the builder keeps its mirrors and which graphify it runs. */
export interface BuilderSettings {
  espejos: string;
  graphify: string;
}

export interface ProcessView {
  estado: ProcessState;
  pid?: number;
  /** Since when it runs, or since when it waits to start again (ISO 8601). */
  desde?: string;
  /** How many times in a row it ended on its own. */
  intento?: number;
  /** When it starts again (ISO 8601). */
  proximo_intento?: string;
  /** Why it ended or could not start. */
  mensaje?: string;
  espejos: string;
  graphify: { programa: string; version?: string };
  /** Its last lines, the oldest first. */
  registro: string[];
}

export type RequestHandler = (request: BuilderRequest) => Promise<unknown>;

export interface SupervisorOptions {
  handle: RequestHandler;
  /** The GitLab credentials of the panel, unsealed, sent to the builder when it starts and when they change (SC-2026-011). */
  credentials?: () => Promise<GitCredential[]>;
  /** Where its lines are kept: `<configDir>/grafos/constructor.log`, rotated past 10 MB. */
  logFile: string;
  /** The environment it starts from; the server's own by default. Its secrets never reach the builder. */
  env?: NodeJS.ProcessEnv;
  /** How long to wait before starting again after the n-th end in a row; 1, 2, 4… minutes up to 30 by default. */
  backoffMs?: (attempt: number) => number;
  /** How long a builder told to stop has before it is killed. */
  stopGraceMs?: number;
  /**
   * Folders the mirrors' folder may be neither in nor around (SC-2026-015): the vault and the server's configuration,
   * where `checkout --force` and `git clean` would erase what is not the builder's.
   */
  guarded?: readonly string[];
  now?: () => Date;
}

export class BuilderLockedError extends Error {}

/** A question for a builder that does not run (SC-2026-014): the wizard needs it on to reach GitLab. */
export class BuilderOffError extends Error {}

/** The builder answered a question with a failure, or did not answer in time, or ended before answering. */
export class BuilderAnswerError extends Error {}

interface PendingQuestion {
  child: ChildProcess;
  resolve: (value: unknown) => void;
  reject: (error: Error) => void;
  timer: NodeJS.Timeout;
}

const ENTRY = fileURLToPath(new URL('../cli/kb.ts', import.meta.url));
/**
 * What the builder's environment never carries: the server's secrets, and the GitLab account of a builder run apart
 * (SC-2026-015: the one the server runs takes its credentials from the panel only).
 */
const WITHHELD_ENV = ['KB_DB_PASSWORD', 'KB_RESPALDO_CLAVE', 'KB_TOKEN', 'KB_BD_PASSWORD', 'KB_GITLAB_TOKEN', 'KB_GITLAB_USUARIO'];
const LOG_LINES = 200;
const LOG_MAX_BYTES = 10 * 1024 * 1024;
const MINUTE = 60_000;
/** An hour without ending counts the ends from one again. */
const STABLE_MS = 60 * MINUTE;

export function defaultBackoff(attempt: number): number {
  return Math.min(2 ** Math.max(0, attempt - 1), 30) * MINUTE;
}

/** The environment the builder starts with: the server's, without what it must not see, and with its settings. */
export function builderEnv(base: NodeJS.ProcessEnv, settings: BuilderSettings): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...base, KB_GRAPHIFY: settings.graphify, KB_ESPEJOS: settings.espejos };
  for (const name of WITHHELD_ENV) delete env[name];
  return env;
}

/** A path on another machine (`\\server\share\…`, `//server/share/…`): neither value may name one. */
function remote(target: string): boolean {
  return /^[\\/]{2}/.test(target);
}

function absolute(target: string): boolean {
  return process.platform === 'win32' ? /^[A-Za-z]:[\\/]/.test(target) : target.startsWith('/');
}

/** Whether `inner` is `outer` or lies inside it. */
function within(inner: string, outer: string): boolean {
  const relative = path.relative(path.resolve(outer), path.resolve(inner));
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

/**
 * Why the builder may not run with `settings` (SC-2026-015), or nothing. graphify is `graphify` of the PATH, the one the
 * server's environment names in KB_GRAPHIFY (whoever starts the server chose it, as they chose the PATH), or an absolute
 * path of this machine to an `.exe` that exists: a script would run with the server's Node. The mirrors' folder is an
 * absolute path of this machine, neither inside a `guarded` folder nor holding one. A path on another machine is never
 * taken, and nothing is looked up on one.
 */
export async function settingsProblem(settings: BuilderSettings, guarded: readonly string[], env: NodeJS.ProcessEnv): Promise<string | undefined> {
  const { espejos, graphify } = settings;
  if (remote(espejos) || !absolute(espejos)) return `la carpeta de espejos (${espejos}) no es una ruta absoluta de esta máquina`;
  const crossed = guarded.find((folder) => within(espejos, folder) || within(folder, espejos));
  if (crossed) return `la carpeta de espejos (${espejos}) se cruza con ${crossed}: el constructor borra en ella lo que no es suyo`;
  if (graphify === 'graphify' || graphify === env['KB_GRAPHIFY']?.trim()) return undefined;
  if (remote(graphify) || !absolute(graphify)) return `graphify (${graphify}) no es «graphify» ni una ruta absoluta de esta máquina`;
  if (process.platform === 'win32' ? !/\.exe$/i.test(graphify) : /\.[cm]?[jt]s$/i.test(graphify)) {
    return `graphify (${graphify}) no es un programa .exe: un script correría con el Node del servidor`;
  }
  const found = await stat(graphify).catch(() => undefined);
  if (!found?.isFile()) return `graphify (${graphify}) no existe`;
  return undefined;
}

export class BuilderSupervisor {
  readonly #options: SupervisorOptions;
  #child: ChildProcess | undefined;
  #settings: BuilderSettings | undefined;
  #state: ProcessState = 'detenido';
  #since: Date | undefined;
  #attempt = 0;
  #next: Date | undefined;
  #timer: NodeJS.Timeout | undefined;
  #message: string | undefined;
  #lastError: string | undefined;
  #version: string | undefined;
  #stopping = false;
  #lines: string[] = [];
  #writing: Promise<void> = Promise.resolve();
  readonly #questions = new Map<number, PendingQuestion>();
  #nextQuestion = 1;

  constructor(options: SupervisorOptions) {
    this.#options = options;
  }

  /** The settings it runs with, or last ran with. */
  get settings(): BuilderSettings | undefined {
    return this.#settings;
  }

  get running(): boolean {
    return this.#child !== undefined;
  }

  view(settings: BuilderSettings): ProcessView {
    const shown = this.#child || this.#state === 'reiniciando' ? (this.#settings ?? settings) : settings;
    return {
      estado: this.#state,
      ...(this.#child?.pid !== undefined ? { pid: this.#child.pid } : {}),
      ...(this.#since && this.#state !== 'detenido' ? { desde: this.#since.toISOString() } : {}),
      ...(this.#attempt && this.#state === 'reiniciando' ? { intento: this.#attempt } : {}),
      ...(this.#next && this.#state === 'reiniciando' ? { proximo_intento: this.#next.toISOString() } : {}),
      ...(this.#message && this.#state !== 'encendido' && this.#state !== 'detenido' ? { mensaje: this.#message } : {}),
      espejos: shown.espejos,
      graphify: { programa: shown.graphify, ...(this.#version ? { version: this.#version } : {}) },
      registro: [...this.#lines],
    };
  }

  /**
   * Starts the builder. Another builder on the same mirrors' folder is a `BuilderLockedError`, or, with `retry`
   * (the server starting), a new try later; a graphify that does not answer leaves it failed until someone acts.
   */
  async start(settings: BuilderSettings, options: { retry?: boolean } = {}): Promise<void> {
    this.#cancelRetry();
    if (this.#child) return;
    this.#settings = settings;
    this.#stopping = false;
    const problem = await settingsProblem(settings, this.#options.guarded ?? [], this.#options.env ?? process.env);
    if (problem) {
      // Nothing runs, not even `graphify --version`: the installation has to fix grafos/config.json first.
      this.#version = undefined;
      this.#fail(problem);
      return;
    }
    try {
      this.#version = await graphifyVersion(settings.graphify);
    } catch (error) {
      this.#version = undefined;
      this.#fail(`graphify no responde (${settings.graphify}): ${redact((error as Error).message)}`);
      return;
    }
    const owner = await lockOwner(settings.espejos);
    if (owner !== undefined) {
      const message = `Otro constructor (proceso ${owner}) usa ${settings.espejos}: deténgalo antes de encender este`;
      if (!options.retry) throw new BuilderLockedError(message);
      this.#retryLater(message);
      return;
    }
    this.#spawn(settings);
  }

  /** Tells the builder to stop and waits for it; past the grace time, kills it with its children. */
  async stop(): Promise<void> {
    this.#cancelRetry();
    const child = this.#child;
    if (!child) {
      this.#state = 'detenido';
      this.#attempt = 0;
      return;
    }
    this.#stopping = true;
    const ended = new Promise<void>((resolve) => {
      if (child.exitCode !== null || child.signalCode !== null) resolve();
      else child.once('exit', () => resolve());
    });
    if (child.connected) child.send({ tipo: 'detener' } satisfies StopMessage, () => undefined);
    const grace = this.#options.stopGraceMs ?? 5000;
    const late = await Promise.race([ended.then(() => false), new Promise<boolean>((resolve) => setTimeout(() => resolve(true), grace).unref())]);
    if (late && child.pid !== undefined) {
      killTree(child.pid);
      await ended;
    }
    this.#state = 'detenido';
    this.#attempt = 0;
    await this.#writing;
  }

  /** The credentials changed in the panel: the builder that runs gets them now, and uses them from its next git. */
  async refreshCredentials(): Promise<void> {
    if (this.#child) await this.#sendCredentials(this.#child);
  }

  /**
   * Asks the builder that runs what only it can answer (SC-2026-014: GitLab and the files of a branch), and waits
   * for its answer up to `timeoutMs`. A builder that does not run is a `BuilderOffError`; a failure, a late answer
   * or a builder that ends before answering, a `BuilderAnswerError`.
   */
  ask(question: QuestionBody, timeoutMs: number): Promise<unknown> {
    const child = this.#child;
    if (!child?.connected) {
      return Promise.reject(new BuilderOffError('El constructor no está encendido: enciéndalo en Sistema → Grafos para que el asistente consulte GitLab'));
    }
    const pregunta = this.#nextQuestion++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.#questions.delete(pregunta);
        reject(new BuilderAnswerError(`El constructor no respondió en ${Math.round(timeoutMs / 1000)} s`));
      }, timeoutMs);
      timer.unref();
      this.#questions.set(pregunta, { child, resolve, reject, timer });
      child.send({ ...question, pregunta }, (error) => {
        if (error) this.#settle({ pregunta, ok: false, error: { message: `no se pudo preguntar al constructor: ${error.message}` } });
      });
    });
  }

  #settle(answer: BuilderAnswer): void {
    const pending = this.#questions.get(answer.pregunta);
    if (!pending) return;
    this.#questions.delete(answer.pregunta);
    clearTimeout(pending.timer);
    if (answer.ok) pending.resolve(answer.data);
    else pending.reject(new BuilderAnswerError(redact(answer.error?.message ?? 'el constructor no dijo por qué')));
  }

  async #sendCredentials(child: ChildProcess): Promise<void> {
    const lista = (await this.#options.credentials?.()) ?? [];
    // This process hides them too: a line of the builder that carried one never reaches the panel nor the file.
    rememberSecrets(lista.map((credential) => credential.token));
    if (child.connected) child.send({ tipo: 'credenciales', lista } satisfies CredentialsMessage, () => undefined);
  }

  /** Resolves once its lines are written down. */
  flushed(): Promise<void> {
    return this.#writing;
  }

  #now(): Date {
    return this.#options.now?.() ?? new Date();
  }

  #fail(message: string): void {
    this.#state = 'fallo';
    this.#message = message;
    this.#since = this.#now();
    this.#note(`no arrancó: ${message}`);
  }

  #retryLater(message: string): void {
    this.#attempt += 1;
    this.#message = message;
    const wait = (this.#options.backoffMs ?? defaultBackoff)(this.#attempt);
    this.#state = 'reiniciando';
    this.#since = this.#now();
    this.#next = new Date(this.#now().getTime() + wait);
    this.#note(`${message}; otro intento en ${Math.round(wait / 1000)} s`);
    const settings = this.#settings!;
    this.#timer = setTimeout(() => {
      this.#timer = undefined;
      this.start(settings, { retry: true }).catch((error: Error) => this.#retryLater(redact(error.message)));
    }, wait);
    this.#timer.unref();
  }

  #cancelRetry(): void {
    if (this.#timer) clearTimeout(this.#timer);
    this.#timer = undefined;
    this.#next = undefined;
  }

  #spawn(settings: BuilderSettings): void {
    const child = fork(ENTRY, ['constructor', '--gestionado'], {
      env: builderEnv(this.#options.env ?? process.env, settings),
      execArgv: [],
      stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
      windowsHide: true,
    });
    this.#child = child;
    this.#state = 'encendido';
    this.#since = this.#now();
    this.#message = undefined;
    this.#lastError = undefined;
    const started = this.#since.getTime();
    // The credentials first: the builder waits for them before its first cycle.
    this.#sendCredentials(child).catch((error: Error) => this.#note(`no se pudieron enviar las credenciales de GitLab: ${redact(error.message)}`, true));
    this.#read(child.stdout, false);
    this.#read(child.stderr, true);
    child.on('message', (message: unknown) => {
      if (isAnswer(message)) this.#settle(message);
      else void this.#answer(child, message);
    });
    child.once('error', (error) => {
      // A process that could not even start never says it ended.
      if (child.pid === undefined) this.#ended(child, started, `no se pudo arrancar: ${error.message}`);
    });
    child.once('exit', (code, signal) => this.#ended(child, started, signal ? `terminó por ${signal}` : `terminó con el código ${code}`));
  }

  #ended(child: ChildProcess, started: number, why: string): void {
    // Its questions are left without an answer: they fail now instead of at their time limit.
    for (const [pregunta, pending] of this.#questions) {
      if (pending.child === child) this.#settle({ pregunta, ok: false, error: { message: `el constructor terminó antes de responder (${why})` } });
    }
    if (this.#child !== child) return;
    this.#child = undefined;
    if (this.#stopping) {
      this.#state = 'detenido';
      return;
    }
    if (this.#now().getTime() - started >= STABLE_MS) this.#attempt = 0;
    this.#retryLater(this.#lastError ? `${why}: ${this.#lastError}` : why);
  }

  /** Answers a request of the builder with its number; a refusal travels with the service's code. */
  async #answer(child: ChildProcess, message: unknown): Promise<void> {
    if (!isRequest(message)) return;
    let reply: BuilderReply;
    try {
      reply = { id: message.id, ok: true, data: await this.#options.handle(message) };
    } catch (error) {
      const code = typeof (error as { code?: unknown }).code === 'string' ? (error as { code: string }).code : 'INTERNAL';
      reply = { id: message.id, ok: false, error: { code, message: redact((error as Error).message) } };
    }
    if (child.connected) child.send(reply, () => undefined);
  }

  #read(stream: NodeJS.ReadableStream | null, errors: boolean): void {
    if (!stream) return;
    let rest = '';
    stream.setEncoding('utf8');
    stream.on('data', (chunk: string) => {
      const lines = (rest + chunk).split(/\r?\n/);
      rest = lines.pop() ?? '';
      for (const line of lines) if (line.trim()) this.#note(line, errors);
    });
    stream.on('end', () => {
      if (rest.trim()) this.#note(rest, errors);
    });
  }

  /** One line: in memory for the panel and at the end of its file. */
  #note(text: string, error = false): void {
    const line = redact(text.trimEnd());
    if (error) this.#lastError = line.replace(/^\S+Z\s+/, '').slice(0, 300);
    this.#lines.push(line);
    if (this.#lines.length > LOG_LINES) this.#lines.splice(0, this.#lines.length - LOG_LINES);
    const file = this.#options.logFile;
    this.#writing = this.#writing
      .then(async () => {
        await mkdir(path.dirname(file), { recursive: true });
        const size = await stat(file).then(
          (info) => info.size,
          () => 0,
        );
        if (size > LOG_MAX_BYTES) {
          await rm(`${file}.1`, { force: true });
          await rename(file, `${file}.1`);
        }
        await appendFile(file, `${line}\n`, 'utf8');
      })
      .catch(() => undefined);
  }
}
