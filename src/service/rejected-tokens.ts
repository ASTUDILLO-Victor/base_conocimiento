import { now, type ServiceContext } from './context.ts';
import { withRequest } from './request-context.ts';

/** Tokens the server rejected: someone guessing, or an agent whose token expired. Enough to warn, never enough to flood. */

const HOUR_MS = 3_600_000;
const MINUTE_MS = 60_000;

/** The rejections of the last hour, per address, and when each address was last audited. */
export class RejectedTokens {
  private readonly byAddress = new Map<string, { times: number[]; auditedAt: number }>();

  /** Records one rejection; says how many came from that address in the last hour and whether this one gets an audit line. */
  note(address: string, at = Date.now()): { count: number; audit: boolean } {
    this.sweep(at);
    const entry = this.byAddress.get(address) ?? { times: [], auditedAt: Number.NEGATIVE_INFINITY };
    entry.times.push(at);
    const audit = at - entry.auditedAt >= MINUTE_MS;
    if (audit) entry.auditedAt = at;
    this.byAddress.set(address, entry);
    return { count: entry.times.length, audit };
  }

  /** Rejections of the last hour by address (SC-2026-056): what the alert of repeated failures counts. */
  addresses(at = Date.now()): Array<{ address: string; count: number }> {
    this.sweep(at);
    return [...this.byAddress].map(([address, entry]) => ({ address, count: entry.times.length }));
  }

  /** Rejections of the last hour, from every address. */
  recent(at = Date.now()): number {
    this.sweep(at);
    let total = 0;
    for (const entry of this.byAddress.values()) total += entry.times.length;
    return total;
  }

  private sweep(at: number): void {
    for (const [address, entry] of this.byAddress) {
      entry.times = entry.times.filter((time) => at - time < HOUR_MS);
      if (!entry.times.length) this.byAddress.delete(address);
    }
  }
}

/**
 * A token the server rejected, from `address` through `client`: counted, and audited once per address
 * and minute (the line carries the address, which is what the administrator needs to act). Returns how
 * many came from there in the last hour and whether this one was audited.
 */
export async function noteRejectedToken(ctx: ServiceContext, address: string, client: string): Promise<{ count: number; audited: boolean }> {
  const at = now(ctx);
  const { count, audit } = ctx.rejected.note(address, at.getTime());
  if (audit) {
    await withRequest({ client }, (request) =>
      ctx.deps.audit.record(
        {
          user: 'desconocido',
          role: '',
          authenticated: false,
          client,
          request_id: request.requestId,
          tool: 'autenticar',
          ids: [],
          result: 'error',
          code: 'TOKEN_RECHAZADO',
          address,
          served: ctx.state.head,
        },
        at,
      ),
    );
  }
  return { count, audited: audit };
}
