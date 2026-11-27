import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { Readable } from 'node:stream';
import type { BuilderStatus } from '../graph/builder-state.ts';
import type { PlannedProject } from '../service/graph-builder.ts';
import { redact } from './run.ts';

/** What the builder asks the server and sends it, with the token of its service account (SC-2026-004). */

export interface BuilderPlan {
  intervaloMinutos: number;
  paralelo: number;
  reconstruirCadaDias: number;
  horaReconstruccion: number;
  /**
   * The lanes and the window (SC-2026-013). A server before them sends none: then no build counts as heavy and
   * no rebuild waits, as before.
   */
  pesados?: number;
  umbralPesadoMinutos?: number;
  ventana?: { desde: string; hasta: string };
  proyectos: PlannedProject[];
}

export interface UploadQuery {
  project: string;
  repositorio: string;
  rama: string;
  commit: string;
  fecha_commit?: string;
  graphify?: string;
}

export interface Uploaded {
  cambio: boolean;
  nodos: number;
}

/**
 * How the builder talks with the server: by HTTP with the token of a service account (`BuilderServer`, a
 * builder of its own), or through the channel of the server that started it (`IpcLink`, SC-2026-010).
 */
export interface BuilderLink {
  plan(): Promise<BuilderPlan>;
  report(status: BuilderStatus): Promise<void>;
  upload(file: string, query: UploadQuery): Promise<Uploaded>;
}

export class BuilderServer implements BuilderLink {
  readonly #base: string;
  readonly #token: string;
  readonly #fetch: typeof fetch;

  /** `base`: the server's address, the same one of the MCP, with or without `/mcp`. */
  constructor(base: string, token: string, fetchImpl: typeof fetch = fetch) {
    this.#base = base
      .trim()
      .replace(/\/+$/, '')
      .replace(/\/mcp$/, '');
    this.#token = token;
    this.#fetch = fetchImpl;
  }

  plan(): Promise<BuilderPlan> {
    return this.#call('GET', '/api/graphs/plan');
  }

  async report(status: BuilderStatus): Promise<void> {
    await this.#call('POST', '/api/graphs/status', { body: JSON.stringify(status), type: 'application/json' });
  }

  /** Sends a `graph.json` as it reads it, without loading it whole. */
  async upload(file: string, query: UploadQuery): Promise<Uploaded> {
    const { size } = await stat(file);
    const params = new URLSearchParams(Object.entries(query).filter((entry): entry is [string, string] => entry[1] !== undefined));
    return this.#call('POST', `/api/graphs?${params}`, {
      body: Readable.toWeb(createReadStream(file)) as ReadableStream,
      type: 'application/octet-stream',
      length: size,
    });
  }

  async #call<T>(method: string, route: string, payload?: { body: string | ReadableStream; type: string; length?: number }): Promise<T> {
    const headers: Record<string, string> = { Authorization: `Bearer ${this.#token}` };
    if (payload) headers['Content-Type'] = payload.type;
    if (payload?.length !== undefined) headers['Content-Length'] = String(payload.length);
    const init: RequestInit & { duplex?: 'half' } = { method, headers, ...(payload ? { body: payload.body, duplex: 'half' } : {}) };
    const response = await this.#fetch(`${this.#base}${route}`, init);
    const text = await response.text();
    let answer: { ok?: boolean; data?: T; error?: { code?: string; message?: string } } | undefined;
    try {
      answer = JSON.parse(text);
    } catch {
      answer = undefined;
    }
    if (!response.ok || !answer?.ok) {
      const why = answer?.error ? `${answer.error.code}: ${answer.error.message}` : text.slice(0, 200);
      throw new Error(redact(`${method} ${route.split('?')[0]} respondió ${response.status}: ${why}`));
    }
    return answer.data as T;
  }
}
