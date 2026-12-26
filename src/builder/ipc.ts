import path from 'node:path';
import type { BuilderStatus } from '../graph/builder-state.ts';
import type { GitCredential } from '../graph/credentials.ts';
import { redact } from './run.ts';
import type { BuilderLink, BuilderPlan, Uploaded, UploadQuery } from './server.ts';

/**
 * The channel between the server and the builder it runs (SC-2026-010): the IPC channel of the `fork`, with no
 * token nor HTTP. The builder asks for its plan, reports its state and uploads a graph by its path, which the
 * server reads only inside the mirrors' folder; the server answers each request by its number and can tell the
 * builder to stop.
 */

export type BuilderRequest =
  | { id: number; tipo: 'plan' }
  | { id: number; tipo: 'estado'; cuerpo: BuilderStatus }
  | { id: number; tipo: 'subir'; archivo: string; consulta: UploadQuery };

export interface BuilderReply {
  id: number;
  ok: boolean;
  data?: unknown;
  error?: { code: string; message: string };
}

/** What the server tells the builder besides the answers: to stop. */
export interface StopMessage {
  tipo: 'detener';
}

/** The GitLab credentials of the panel (SC-2026-011), when the builder starts and whenever they change. */
export interface CredentialsMessage {
  tipo: 'credenciales';
  lista: GitCredential[];
}

/**
 * A question of the server to the builder it runs (SC-2026-014), for the graphs' wizard: only the builder talks
 * with GitLab. Numbered apart from the builder's own requests (`pregunta`, not `id`), and answered by that number.
 */
export type BuilderQuestion =
  | { pregunta: number; tipo: 'probar'; url: string; rama: string | null }
  | { pregunta: number; tipo: 'ramas'; url: string }
  | { pregunta: number; tipo: 'vista_previa'; proyecto: string; repo: string; url: string; rama: string; lineas: string[] }
  /** Whether the commits an entry declares are on its branch (SC-2026-020). */
  | { pregunta: number; tipo: 'commits'; url: string; rama: string; commits: string[] }
  /** Whether the commits of a verified change reached the main branch (SC-2026-045), the same or an equivalent one. */
  | { pregunta: number; tipo: 'integracion'; url: string; rama: string; origen: string; commits: string[] }
  /** The merges into the main branch since the last one the server saw (SC-2026-060). */
  | { pregunta: number; tipo: 'integraciones'; url: string; rama: string; desde?: string };

/** A question before it gets its number. */
export type QuestionBody = BuilderQuestion extends infer Q ? (Q extends BuilderQuestion ? Omit<Q, 'pregunta'> : never) : never;

export interface BuilderAnswer {
  pregunta: number;
  ok: boolean;
  data?: unknown;
  error?: { message: string };
}

const QUESTIONS = new Set(['probar', 'ramas', 'vista_previa', 'commits', 'integracion', 'integraciones']);

export function isQuestion(value: unknown): value is BuilderQuestion {
  return isObject(value) && Number.isInteger(value['pregunta']) && typeof value['tipo'] === 'string' && QUESTIONS.has(value['tipo']) && !('ok' in value);
}

export function isAnswer(value: unknown): value is BuilderAnswer {
  return isObject(value) && Number.isInteger(value['pregunta']) && typeof value['ok'] === 'boolean';
}

const KINDS = new Set(['plan', 'estado', 'subir']);

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isRequest(value: unknown): value is BuilderRequest {
  return isObject(value) && Number.isInteger(value['id']) && typeof value['tipo'] === 'string' && KINDS.has(value['tipo']);
}

export function isReply(value: unknown): value is BuilderReply {
  return isObject(value) && Number.isInteger(value['id']) && typeof value['ok'] === 'boolean';
}

export function isStop(value: unknown): value is StopMessage {
  return isObject(value) && value['tipo'] === 'detener' && !('id' in value);
}

export function isCredentials(value: unknown): value is CredentialsMessage {
  return (
    isObject(value) &&
    value['tipo'] === 'credenciales' &&
    Array.isArray(value['lista']) &&
    value['lista'].every(
      (item: unknown) => isObject(item) && typeof item['alcance'] === 'string' && typeof item['usuario'] === 'string' && typeof item['token'] === 'string',
    )
  );
}

type Pending = { resolve: (value: unknown) => void; reject: (error: Error) => void; tipo: string };
/** A request before it gets its number. */
type Unnumbered = BuilderRequest extends infer R ? (R extends BuilderRequest ? Omit<R, 'id'> : never) : never;

/** The builder's side of the channel: every request waits for the answer with its number. */
export class IpcLink implements BuilderLink {
  readonly #send: (message: BuilderRequest) => void;
  readonly #pending = new Map<number, Pending>();
  #next = 1;
  #closed?: string;

  constructor(send: (message: BuilderRequest) => void) {
    this.#send = send;
  }

  plan(): Promise<BuilderPlan> {
    return this.#ask({ tipo: 'plan' }) as Promise<BuilderPlan>;
  }

  async report(status: BuilderStatus): Promise<void> {
    await this.#ask({ tipo: 'estado', cuerpo: status });
  }

  upload(file: string, query: UploadQuery): Promise<Uploaded> {
    return this.#ask({ tipo: 'subir', archivo: path.resolve(file), consulta: query }) as Promise<Uploaded>;
  }

  /** An answer from the server; false when the message is not one. */
  receive(message: unknown): boolean {
    if (!isReply(message)) return false;
    const pending = this.#pending.get(message.id);
    if (!pending) return true;
    this.#pending.delete(message.id);
    if (message.ok) pending.resolve(message.data);
    else pending.reject(new Error(redact(`${pending.tipo}: ${message.error?.code ?? 'ERROR'}: ${message.error?.message ?? 'el servidor no dijo por qué'}`)));
    return true;
  }

  /** The channel closed: what waits fails, and nothing more is asked. */
  close(why: string): void {
    this.#closed = why;
    for (const pending of this.#pending.values()) pending.reject(new Error(`${pending.tipo}: ${why}`));
    this.#pending.clear();
  }

  #ask(request: Unnumbered): Promise<unknown> {
    if (this.#closed) return Promise.reject(new Error(`${request.tipo}: ${this.#closed}`));
    const id = this.#next++;
    return new Promise((resolve, reject) => {
      this.#pending.set(id, { resolve, reject, tipo: request.tipo });
      try {
        this.#send({ ...request, id } as BuilderRequest);
      } catch (error) {
        this.#pending.delete(id);
        reject(error as Error);
      }
    });
  }
}
