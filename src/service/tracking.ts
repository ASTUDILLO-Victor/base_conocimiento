import type { ConfigChange } from '../access/audit.ts';
import type { Actor } from '../access/roles.ts';
import { isoDate } from '../knowledge/ids.ts';
import type { Use } from '../usage/usage.ts';
import { GitTimeoutError } from '../vault/git.ts';
import { now, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { withRequest } from './request-context.ts';

/** The reads that count as using the base (SC-2026-034): searching, reading an entry and asking the graphs. */
const USE_OF: Readonly<Record<string, Use>> = {
  search_knowledge: 'busquedas',
  get_entry: 'lecturas',
  graph_query: 'consultas_grafos',
  graph_explain: 'consultas_grafos',
  graph_path: 'consultas_grafos',
  graph_summary: 'consultas_grafos',
};

/**
 * Counts a use of a person: never of a service account (a script), nor of the CLI, which runs apart from the
 * server and would write the same files. Counting never fails the operation.
 */
async function countUse(ctx: ServiceContext, actor: Actor, tool: string, ids: readonly string[] | undefined): Promise<void> {
  const use = USE_OF[tool];
  if (!use || actor.service || actor.client === 'cli') return;
  try {
    const at = now(ctx);
    await ctx.usage.note(actor.user, use, at, isoDate(at), use === 'lecturas' ? ids?.[0] : undefined);
  } catch (error) {
    console.error('[kb] uso de la base:', error);
  }
}

/** What a use case hands back: the response plus what the audit trail needs to know about it. */
export interface Tracked<T> {
  value: T;
  ids?: string[];
  commit?: string;
  restricted?: boolean;
  /** How much a bulk write did; the audit line keeps it. */
  counts?: Record<string, number>;
  /** An operation of high risk done with a confirmed session (SC-2026-016); the audit line says so. */
  confirmed?: boolean;
  /** The verdict a reviewer gave (SC-2026-019): the audit line names it, without its note. */
  verdict?: string;
  /**
   * The keys of the server's configuration a change set (SC-2026-024), or the role and projects of a user an edit
   * touched (SC-2026-041), with their values before and after.
   */
  changes?: ConfigChange[];
}

/**
 * `read` is recorded only if it fails or serves restricted content; `audited` is a read that is always
 * recorded (downloading an original, reloading the index); `write` is always recorded.
 */
export type OperationKind = 'read' | 'audited' | 'write';

/**
 * Runs a use case inside a request context and records it in the audit trail: every write, every
 * audited read, every read of restricted content and every failure. The audit line and the commit
 * trailers carry the same request id, so either can be found from the other.
 */
export function trackOperation<T>(ctx: ServiceContext, actor: Actor, tool: string, kind: OperationKind, task: () => Promise<Tracked<T>>): Promise<T> {
  return withRequest({ client: actor.client }, async (request) => {
    const who = {
      user: actor.user,
      role: actor.role,
      authenticated: actor.authenticated,
      client: request.client ?? actor.client,
      request_id: request.requestId,
      // Where an HTTP request came from (SC-2026-032); the console and the server have no address.
      ...(request.address ? { address: request.address } : {}),
    };
    // In flight until the audit line is written too: a server that stops waits for both.
    ctx.inflight.enter();
    try {
      const result = await task();
      if (kind === 'read') await countUse(ctx, actor, tool, result.ids);
      if (kind !== 'read' || result.restricted) {
        await ctx.deps.audit.record(
          {
            ...who,
            tool,
            ids: result.ids ?? [],
            result: 'ok',
            commit: result.commit,
            served: ctx.state.head,
            ...(result.counts ? { counts: result.counts } : {}),
            ...(result.confirmed ? { confirmada: true as const } : {}),
            ...(result.verdict ? { veredicto: result.verdict } : {}),
            ...(result.changes ? { cambios: result.changes } : {}),
            // What wrote, for the alerts of unusual use (SC-2026-056).
            ...(kind === 'write' ? { escritura: true as const } : {}),
          },
          // The service's clock, as the sign-in attempts: a test with a fixed clock finds every line in its month.
          now(ctx),
        );
      }
      return result.value;
    } catch (caught) {
      // A git that did not answer was cut and freed the lock (SC-2026-041): the request fails saying so; the git of the
      // vault keeps it for Inicio and Salud.
      const error = caught instanceof GitTimeoutError ? new KbError('GIT_TIMEOUT', caught.message, undefined, 'reintentar') : caught;
      await ctx.deps.audit.record(
        { ...who, tool, ids: [], result: 'error', code: error instanceof KbError ? error.code : 'INTERNAL', served: ctx.state.head },
        now(ctx),
      );
      throw error;
    } finally {
      ctx.inflight.leave();
    }
  });
}
