import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';

/** Identity of one request, visible to everything that runs on its behalf. */
export interface RequestContext {
  /** Shared by the audit line and the `KB-Request-Id` trailer of the commit of one operation. */
  requestId: string;
  /** Channel that originated the request: http, stdio, cli, scheduler, panel, api. */
  client?: string;
  /** The address an HTTP request came from (SC-2026-032): every audit line of the request names it. */
  address?: string;
}

const storage = new AsyncLocalStorage<RequestContext>();

export function currentRequestId(): string | undefined {
  return storage.getStore()?.requestId;
}

/**
 * Runs `task` inside a request context. An open context is kept, so nested operations share the
 * outer request's id; otherwise a new one starts with the given values (and a fresh id by default).
 */
export function withRequest<T>(context: Partial<RequestContext>, task: (request: RequestContext) => Promise<T>): Promise<T> {
  const current = storage.getStore();
  if (current) return task(current);
  const request: RequestContext = {
    requestId: context.requestId ?? randomUUID(),
    ...(context.client ? { client: context.client } : {}),
    ...(context.address ? { address: context.address } : {}),
  };
  return storage.run(request, () => task(request));
}
