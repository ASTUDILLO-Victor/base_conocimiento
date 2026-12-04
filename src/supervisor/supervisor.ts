import { type ChildProcess, fork } from 'node:child_process';
import { appendFile, copyFile, mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultBackoff } from '../builder/supervisor.ts';
import { killTree, redact, rememberSecrets } from '../builder/run.ts';
import { JsonFile } from '../graph/json-file.ts';
import {
  isMessage,
  isSecretName,
  type ReadyMessage,
  type ReplyMessage,
  type Restart,
  type RestartRequest,
  SECRET_VARIABLES,
  type SecretName,
  type SecretRequest,
  type Secrets,
  type StartMessage,
  type StatusRequest,
  type StopMessage,
  SUPERVISED_VARIABLE,
  type SupervisorStatus,
} from './protocol.ts';
import type { SecretStore } from './secrets.ts';

/**
 * The supervisor of the server (SC-2026-023): `kb supervisor`, what the task «KB supervisor» starts with the machine.
 * It starts `kb serve` as its child with `fork`, hands it the secrets through the channel (never through its
 * environment), starts it again when it ends on its own (after 1, 2, 4… minutes, up to 30), stops it in order and
 * starts it again when the server asks, and keeps what it writes in `<configDir>/servidor.log` (rotated past 10 MB) and
 * its last lines in memory. It opens no port. Before starting the server with a `kb.config.json` other than the last
 * one that let it start (`kb.config.json.bueno`), it watches: if the server does not say it is ready within 90 seconds,
 * the changed file goes to `kb.config.json.rechazado`, the last good one comes back, and the server starts again.
 */

export const CONFIG_FILE = 'kb.config.json';
export const GOOD_CONFIG_FILE = 'kb.config.json.bueno';
export const REJECTED_CONFIG_FILE = 'kb.config.json.rechazado';
export const LOG_FILE = 'servidor.log';
export const HISTORY_FILE = 'servidor-reinicios.json';

const ENTRY = fileURLToPath(new URL('../cli/kb.ts', import.meta.url));
const LOG_LINES = 200;
const LOG_MAX_BYTES = 10 * 1024 * 1024;
const MINUTE = 60_000;
/** An hour without ending counts the ends from one again. */
const STABLE_MS = 60 * MINUTE;
/** What the panel shows of the restarts: the last seven days. */
const HISTORY_DAYS = 7;

export interface ServerSupervisorOptions {
  configDir: string;
  secrets: SecretStore;
  /** What runs as the server: `kb.ts` by default; a test runs a small server of its own. */
  entry?: string;
  /** Its arguments: `serve --config <configDir>` by default. */
  args?: string[];
  /** The environment it starts from; the supervisor's by default. The secrets never go in it. */
  env?: NodeJS.ProcessEnv;
  /** How long a server with a changed configuration has to say it is ready: 90 seconds. */
  readyTimeoutMs?: number;
  backoffMs?: (attempt: number) => number;
  /** How long a server told to stop has before it is killed with its children (the builder among them). */
  stopGraceMs?: number;
  now?: () => Date;
}

/** The environment the server starts with: the supervisor's, without the secrets, and with the mark of being supervised. */
export function serverEnv(base: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...base, [SUPERVISED_VARIABLE]: '1' };
  for (const name of Object.values(SECRET_VARIABLES)) delete env[name];
  return env;
}

async function readText(file: string): Promise<string | undefined> {
  return readFile(file, 'utf8').catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  });
}

function parseHistory(raw: unknown, file: string): { reinicios: Restart[] } {
  const data = raw as { reinicios?: unknown } | null;
  if (typeof data !== 'object' || data === null || !Array.isArray(data.reinicios)) throw new Error(`${file} no es el historial de reinicios`);
  return { reinicios: data.reinicios as Restart[] };
}

type Outcome = { ready: true } | { ready: false; why: string };

export class ServerSupervisor {
  readonly #options: ServerSupervisorOptions;
  readonly #history: JsonFile<{ reinicios: Restart[] }>;
  #since: Date;
  #child: ChildProcess | undefined;
  #attempt = 0;
  #timer: NodeJS.Timeout | undefined;
  #stopping = false;
  /** The restart the server asked for, while the old one stops. */
  #restart: Restart | undefined;
  /** The secrets before the first one replaced since the last start that worked: what comes back if the next one fails. */
  #secretsBefore: Secrets | undefined;
  #lines: string[] = [];
  #writing: Promise<void> = Promise.resolve();
  #starting: Promise<void> = Promise.resolve();

  constructor(options: ServerSupervisorOptions) {
    this.#options = options;
    this.#history = new JsonFile(path.join(options.configDir, HISTORY_FILE), parseHistory, () => ({ reinicios: [] }));
    this.#since = this.#now();
  }

  /** The process of the server that runs now. */
  get pid(): number | undefined {
    return this.#child?.pid;
  }

  /** Starts the server; it resolves once the first start is settled (ready, reverted or waiting to try again). */
  start(): Promise<void> {
    this.#since = this.#now();
    this.#note('supervisor: arranca el servidor');
    this.#starting = this.#launch(undefined);
    return this.#starting;
  }

  /** Stops the server in order, past the grace time with its children, and starts nothing again. */
  async stop(): Promise<void> {
    this.#stopping = true;
    this.#cancelRetry();
    await this.#starting.catch(() => undefined);
    const child = this.#child;
    if (child) await this.#stopChild(child);
    this.#note('supervisor: servidor detenido');
    await this.#writing;
  }

  /** What the panel shows: since when it supervises, the restarts of the last week and its last lines. */
  async status(): Promise<SupervisorStatus> {
    return { desde: this.#since.toISOString(), reinicios: await this.restarts(), registro: [...this.#lines] };
  }

  /** The restarts of the last week, the oldest first. */
  async restarts(): Promise<Restart[]> {
    const since = this.#now().getTime() - HISTORY_DAYS * 24 * 60 * MINUTE;
    return (await this.#history.read()).reinicios.filter((one) => Date.parse(one.en) >= since);
  }

  /** Resolves once its lines are written down. */
  flushed(): Promise<void> {
    return this.#writing;
  }

  #now(): Date {
    return this.#options.now?.() ?? new Date();
  }

  #file(name: string): string {
    return path.join(this.#options.configDir, name);
  }

  async #launch(cause: Restart | undefined): Promise<void> {
    this.#cancelRetry();
    if (this.#stopping) return;
    const current = await readText(this.#file(CONFIG_FILE));
    const good = await readText(this.#file(GOOD_CONFIG_FILE));
    // A configuration other than the last one that started is on trial: if the server does not start, it goes back.
    const configTrial = good !== undefined && current !== undefined && current !== good;
    // So is a secret replaced since the last start: a wrong password of the database would leave no panel to fix it.
    const secretsBefore = this.#secretsBefore;
    const trial = configTrial || secretsBefore !== undefined;
    let secrets: Secrets = {};
    try {
      secrets = await this.#options.secrets.read();
    } catch (error) {
      this.#note(`supervisor: no se pudieron abrir los secretos: ${redact((error as Error).message)}`);
    }
    rememberSecrets(Object.values(secrets).filter((value): value is string => typeof value === 'string'));

    const child = fork(this.#options.entry ?? ENTRY, this.#options.args ?? ['serve', '--config', this.#options.configDir], {
      env: serverEnv(this.#options.env ?? process.env),
      execArgv: [],
      stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
      windowsHide: true,
    });
    this.#child = child;
    const started = this.#now().getTime();
    this.#read(child.stdout);
    this.#read(child.stderr);
    child.send({ tipo: 'arranque', secretos: secrets, ...(cause ? { causa: cause } : {}) } satisfies StartMessage, () => undefined);
    const onTrial = [configTrial ? 'una configuración cambiada' : '', secretsBefore ? 'un secreto reemplazado' : ''].filter(Boolean).join(' y ');
    this.#note(`supervisor: servidor en el proceso ${child.pid}${onTrial ? ` (con ${onTrial}, a prueba)` : ''}`);

    const outcome = await this.#readiness(child, started, trial);
    if (outcome.ready) {
      // This configuration and these secrets started: they are the ones to come back to.
      if (current !== undefined && current !== good) await writeFile(this.#file(GOOD_CONFIG_FILE), current, 'utf8');
      this.#secretsBefore = undefined;
      this.#note(`supervisor: servidor listo (proceso ${child.pid})`);
      return;
    }
    if (this.#child === child) this.#child = undefined;
    if (this.#stopping) return;
    if (trial) {
      const undone: string[] = [];
      if (configTrial && good !== undefined) {
        await copyFile(this.#file(CONFIG_FILE), this.#file(REJECTED_CONFIG_FILE));
        await writeFile(this.#file(CONFIG_FILE), good, 'utf8');
        undone.push(`volvió la configuración anterior (la rechazada quedó en ${REJECTED_CONFIG_FILE})`);
      }
      if (secretsBefore) {
        for (const [name, value] of Object.entries(secretsBefore) as Array<[SecretName, string | undefined]>) {
          if (value !== undefined && value !== secrets[name]) await this.#options.secrets.write(name, value);
        }
        this.#secretsBefore = undefined;
        undone.push('volvieron los secretos anteriores');
      }
      const what = [configTrial ? 'kb.config.json' : '', secretsBefore ? 'el secreto reemplazado' : ''].filter(Boolean).join(' y ');
      const reverted: Restart = {
        en: this.#now().toISOString(),
        causa: 'configuracion_revertida',
        detalle: `${what} no dejó arrancar el servidor (${outcome.why}): ${undone.join('; ')}`,
      };
      await this.#record(reverted);
      this.#note(`supervisor: ${reverted.detalle}`);
      return this.#launch(reverted);
    }
    this.#retryLater(outcome.why);
  }

  /**
   * Waits for the server to say it is ready. One that ends first did not start; one with a configuration on trial that
   * takes longer than `readyTimeoutMs` neither, and it is stopped. After it is ready, its end is a fall or a restart.
   */
  #readiness(child: ChildProcess, started: number, trial: boolean): Promise<Outcome> {
    return new Promise((resolve) => {
      let ready = false;
      let late = false;
      const limit = this.#options.readyTimeoutMs ?? 90_000;
      const timer = trial
        ? setTimeout(() => {
            late = true;
            this.#note(`supervisor: el servidor no dijo que estaba listo en ${Math.round(limit / 1000)} s; se detiene`);
            void this.#stopChild(child);
          }, limit)
        : undefined;
      timer?.unref();
      child.on('message', (message: unknown) => {
        if (isMessage<ReadyMessage>(message, 'listo')) {
          if (timer) clearTimeout(timer);
          if (!ready && !late) {
            ready = true;
            resolve({ ready: true });
          }
          return;
        }
        void this.#handle(child, message);
      });
      child.once('error', (error) => {
        if (child.pid === undefined) {
          if (timer) clearTimeout(timer);
          resolve({ ready: false, why: `no se pudo arrancar: ${error.message}` });
        }
      });
      child.once('exit', (code, signal) => {
        if (timer) clearTimeout(timer);
        const why = signal ? `terminó por ${signal}` : `terminó con el código ${code}`;
        this.#note(`supervisor: el servidor (proceso ${child.pid}) ${why}`);
        if (!ready) resolve({ ready: false, why: late ? `no dijo que estaba listo en ${Math.round(limit / 1000)} s` : why });
        else void this.#ended(child, started, why);
      });
    });
  }

  /** A server that had started ended: asked to restart, it starts at once; on its own, after the wait. */
  async #ended(child: ChildProcess, started: number, why: string): Promise<void> {
    if (this.#child !== child) return;
    this.#child = undefined;
    if (this.#stopping) return;
    const restart = this.#restart;
    if (restart) {
      this.#restart = undefined;
      this.#starting = this.#launch(restart);
      return;
    }
    const fall: Restart = { en: this.#now().toISOString(), causa: 'caida', detalle: why };
    await this.#record(fall);
    if (this.#now().getTime() - started >= STABLE_MS) this.#attempt = 0;
    this.#retryLater(why);
  }

  #retryLater(why: string): void {
    this.#attempt += 1;
    const wait = (this.#options.backoffMs ?? defaultBackoff)(this.#attempt);
    this.#note(`supervisor: ${why}; otro intento en ${Math.round(wait / 1000)} s`);
    this.#timer = setTimeout(() => {
      this.#timer = undefined;
      this.#starting = this.#launch({ en: this.#now().toISOString(), causa: 'caida', detalle: why });
    }, wait);
  }

  #cancelRetry(): void {
    if (this.#timer) clearTimeout(this.#timer);
    this.#timer = undefined;
  }

  /** Tells the server to stop and waits for it; past the grace time, kills it with its children. */
  async #stopChild(child: ChildProcess): Promise<void> {
    const ended = new Promise<void>((resolve) => {
      if (child.exitCode !== null || child.signalCode !== null) resolve();
      else child.once('exit', () => resolve());
    });
    if (child.connected) child.send({ tipo: 'detener' } satisfies StopMessage, () => undefined);
    const grace = this.#options.stopGraceMs ?? 20_000;
    const late = await Promise.race([ended.then(() => false), new Promise<boolean>((resolve) => setTimeout(() => resolve(true), grace).unref())]);
    if (late && child.pid !== undefined) {
      this.#note(`supervisor: el servidor no se detuvo en ${Math.round(grace / 1000)} s; se termina con sus procesos`);
      killTree(child.pid);
      await ended;
    }
  }

  /** What the server asks: a restart, the state, or keeping a secret. */
  async #handle(child: ChildProcess, message: unknown): Promise<void> {
    if (isMessage<RestartRequest>(message, 'reiniciar')) {
      if (this.#restart || this.#child !== child) return;
      const restart: Restart = { en: this.#now().toISOString(), causa: 'pedido', detalle: redact(String(message.detalle ?? '')).slice(0, 300) };
      this.#restart = restart;
      await this.#record(restart);
      this.#note(`supervisor: reinicio pedido (${restart.detalle})`);
      await this.#stopChild(child);
      return;
    }
    if (isMessage<StatusRequest>(message, 'estado')) {
      this.#reply(child, { tipo: 'respuesta', id: message.id, ok: true, data: await this.status() });
      return;
    }
    if (isMessage<SecretRequest>(message, 'secreto')) {
      try {
        if (!isSecretName(message.nombre)) throw new Error(`no hay un secreto ${String(message.nombre)}`);
        if (typeof message.valor !== 'string' || !message.valor.trim()) throw new Error('el secreto está vacío');
        rememberSecrets([message.valor]);
        this.#secretsBefore ??= await this.#options.secrets.read();
        await this.#options.secrets.write(message.nombre, message.valor);
        this.#note(`supervisor: secreto «${message.nombre}» reemplazado`);
        this.#reply(child, { tipo: 'respuesta', id: message.id, ok: true });
      } catch (error) {
        this.#reply(child, { tipo: 'respuesta', id: message.id, ok: false, error: redact((error as Error).message) });
      }
    }
  }

  #reply(child: ChildProcess, reply: ReplyMessage): void {
    if (child.connected) child.send(reply, () => undefined);
  }

  async #record(restart: Restart): Promise<void> {
    const since = this.#now().getTime() - HISTORY_DAYS * 24 * 60 * MINUTE;
    await this.#history
      .update((current) => ({
        next: { reinicios: [...current.reinicios.filter((one) => Date.parse(one.en) >= since), restart].slice(-500) },
        result: undefined,
      }))
      .catch((error: Error) => this.#note(`supervisor: no se pudo anotar el reinicio: ${error.message}`));
  }

  #read(stream: NodeJS.ReadableStream | null): void {
    if (!stream) return;
    let rest = '';
    stream.setEncoding('utf8');
    stream.on('data', (chunk: string) => {
      const lines = (rest + chunk).split(/\r?\n/);
      rest = lines.pop() ?? '';
      for (const line of lines) if (line.trim()) this.#note(line);
    });
    stream.on('end', () => {
      if (rest.trim()) this.#note(rest);
    });
  }

  /** One line, with its time: in memory for the panel and at the end of its file. */
  #note(text: string): void {
    const line = `${this.#now().toISOString()} ${redact(text.trimEnd())}`;
    this.#lines.push(line);
    if (this.#lines.length > LOG_LINES) this.#lines.splice(0, this.#lines.length - LOG_LINES);
    const file = this.#file(LOG_FILE);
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
