import { DATABASE_PASSWORD_VARIABLE } from '../access/db.ts';
import { PASSPHRASE_VARIABLE } from '../backup/cifrado.ts';

/**
 * The channel between the supervisor and the server it runs (SC-2026-023): the IPC channel of `fork`, the only way
 * the secrets reach the server, never its environment. The supervisor sends the secrets when the server starts and
 * tells it to stop; the server says when it is ready, asks to be restarted, to keep a secret and for the supervisor's
 * state (its restarts and its last lines).
 */

/** The mark that tells `kb serve` its supervisor waits on the channel with the secrets. */
export const SUPERVISED_VARIABLE = 'KB_SUPERVISADO';

/** The secrets the server starts with: the password of the accounts database and the key of the backups. */
export const SECRET_NAMES = ['db', 'respaldo'] as const;
export type SecretName = (typeof SECRET_NAMES)[number];
export type Secrets = Partial<Record<SecretName, string>>;

/** The variable each secret travels in for whoever starts the server by hand. */
export const SECRET_VARIABLES: Record<SecretName, string> = { db: DATABASE_PASSWORD_VARIABLE, respaldo: PASSPHRASE_VARIABLE };

/**
 * Why the server started again: someone asked from the panel (or a secret was replaced), it ended on its own, or a
 * changed `kb.config.json` did not let it start and the supervisor went back to the last one that did.
 */
export const RESTART_CAUSES = ['pedido', 'caida', 'configuracion_revertida'] as const;
export type RestartCause = (typeof RESTART_CAUSES)[number];

export interface Restart {
  en: string;
  causa: RestartCause;
  detalle?: string;
}

/** What the supervisor knows that the server does not: since when it supervises, the restarts and its last lines. */
export interface SupervisorStatus {
  desde: string;
  reinicios: Restart[];
  registro: string[];
}

// ---------------------------------------------------------------- supervisor → server

/** The secrets, and, when it was not a plain start, why this one happened. */
export interface StartMessage {
  tipo: 'arranque';
  secretos: Secrets;
  causa?: Restart;
}

export interface StopMessage {
  tipo: 'detener';
}

export interface ReplyMessage {
  tipo: 'respuesta';
  id: number;
  ok: boolean;
  data?: unknown;
  error?: string;
}

// ---------------------------------------------------------------- server → supervisor

/** The server listens: its ports are open and it answers. */
export interface ReadyMessage {
  tipo: 'listo';
}

export interface RestartRequest {
  tipo: 'reiniciar';
  detalle: string;
}

export interface StatusRequest {
  tipo: 'estado';
  id: number;
}

export interface SecretRequest {
  tipo: 'secreto';
  id: number;
  nombre: SecretName;
  valor: string;
}

export type ServerMessage = ReadyMessage | RestartRequest | StatusRequest | SecretRequest;
export type SupervisorMessage = StartMessage | StopMessage | ReplyMessage;

/** Whether `message` is one of the channel's, of the kind `tipo`. */
export function isMessage<T extends { tipo: string }>(message: unknown, tipo: T['tipo']): message is T {
  return typeof message === 'object' && message !== null && (message as { tipo?: unknown }).tipo === tipo;
}

export function isSecretName(value: unknown): value is SecretName {
  return typeof value === 'string' && (SECRET_NAMES as readonly string[]).includes(value);
}

/**
 * What the server holds of its supervisor (SC-2026-023): why it started, and what it asks of it. A server started by
 * hand has none.
 */
export interface SupervisorLink {
  readonly startCause?: Restart;
  status(): Promise<SupervisorStatus>;
  saveSecret(name: SecretName, value: string): Promise<void>;
  /** Asks to be restarted; the supervisor stops this process in order and starts another. */
  restart(detail: string): void;
}
