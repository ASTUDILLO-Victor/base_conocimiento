import {
  isMessage,
  type ReplyMessage,
  type RestartRequest,
  SECRET_VARIABLES,
  type SecretName,
  type SecretRequest,
  type Secrets,
  type StartMessage,
  type StatusRequest,
  type StopMessage,
  type SupervisorLink,
  SUPERVISED_VARIABLE,
  type SupervisorStatus,
} from './protocol.ts';

/**
 * The server's side of the channel with its supervisor (SC-2026-023). A `kb serve` that its supervisor started (the
 * mark in its environment and the IPC channel of `fork`) waits for the secrets before opening anything, says when it
 * listens, stops in order when told, and asks the supervisor for its state, to keep a secret and to restart it.
 */

/** The process the server runs in, as far as the channel goes: `process` itself, or a test's stand-in. */
export interface ChannelProcess {
  send?: (message: unknown, callback?: (error: Error | null) => void) => boolean;
  on(event: 'message', listener: (message: unknown) => void): unknown;
  off(event: 'message', listener: (message: unknown) => void): unknown;
  disconnect?: () => void;
}

export interface Supervised {
  link: SupervisorLink;
  /** The secrets, only in this process's memory: never in its environment, which its own children inherit. */
  secrets: Secrets;
  /** Tells the supervisor the server listens. */
  ready(): void;
  /** What runs when the supervisor says to stop. */
  onStop(handler: () => void): void;
  /** Closes the channel, so the process can end once the server stopped. */
  close(): void;
}

/** The secrets as the variables a server started by hand would read them from. */
export function secretEnv(secrets: Secrets): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [name, value] of Object.entries(secrets) as Array<[SecretName, string | undefined]>) if (value) env[SECRET_VARIABLES[name]] = value;
  return env;
}

interface Pending {
  resolve: (value: unknown) => void;
  reject: (error: Error) => void;
  timer: NodeJS.Timeout;
}

/**
 * The supervisor of this server, once it handed over the secrets; nothing for a server started by hand. A supervisor
 * that does not hand them over within `timeoutMs` is an error: the server does not start without them.
 */
export async function connectSupervisor(
  options: { process?: ChannelProcess; env?: NodeJS.ProcessEnv; timeoutMs?: number } = {},
): Promise<Supervised | undefined> {
  const channel = options.process ?? (process as unknown as ChannelProcess);
  const env = options.env ?? process.env;
  if (env[SUPERVISED_VARIABLE] !== '1' || typeof channel.send !== 'function') return undefined;
  const send = (message: unknown) => channel.send?.(message, () => undefined);
  const timeoutMs = options.timeoutMs ?? 30_000;
  const start = await new Promise<StartMessage>((resolve, reject) => {
    const timer = setTimeout(() => {
      channel.off('message', listener);
      reject(new Error(`El supervisor no envió los secretos en ${Math.round(timeoutMs / 1000)} s`));
    }, timeoutMs);
    const listener = (message: unknown) => {
      if (!isMessage<StartMessage>(message, 'arranque')) return;
      clearTimeout(timer);
      channel.off('message', listener);
      resolve(message);
    };
    channel.on('message', listener);
  });

  const pending = new Map<number, Pending>();
  const stopHandlers: Array<() => void> = [];
  let nextId = 1;
  channel.on('message', (message: unknown) => {
    if (isMessage<ReplyMessage>(message, 'respuesta')) {
      const waiting = pending.get(message.id);
      if (!waiting) return;
      pending.delete(message.id);
      clearTimeout(waiting.timer);
      if (message.ok) waiting.resolve(message.data);
      else waiting.reject(new Error(message.error ?? 'el supervisor no dijo por qué'));
    } else if (isMessage<StopMessage>(message, 'detener')) {
      for (const handler of stopHandlers) handler();
    }
  });
  const ask = (body: Omit<StatusRequest, 'id'> | Omit<SecretRequest, 'id'>, limitMs: number) =>
    new Promise<unknown>((resolve, reject) => {
      const id = nextId++;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`el supervisor no respondió en ${Math.round(limitMs / 1000)} s`));
      }, limitMs);
      timer.unref();
      pending.set(id, { resolve, reject, timer });
      send({ ...body, id });
    });

  const link: SupervisorLink = {
    ...(start.causa ? { startCause: start.causa } : {}),
    status: async () => (await ask({ tipo: 'estado' }, 10_000)) as SupervisorStatus,
    // DPAPI takes a second or two per secret.
    saveSecret: async (name, value) => {
      await ask({ tipo: 'secreto', nombre: name, valor: value }, 60_000);
    },
    restart: (detail) => {
      send({ tipo: 'reiniciar', detalle: detail } satisfies RestartRequest);
    },
  };
  return {
    link,
    secrets: start.secretos ?? {},
    ready: () => send({ tipo: 'listo' }),
    onStop: (handler) => stopHandlers.push(handler),
    close: () => channel.disconnect?.(),
  };
}
