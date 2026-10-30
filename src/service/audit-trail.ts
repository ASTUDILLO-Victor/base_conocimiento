import type { Actor } from '../access/roles.ts';
import { requireRole, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { trackOperation } from './tracking.ts';

/** The audit trail, read and verified by the administrator. Nothing here writes to it. */

export interface AuditQuery {
  /** `AAAA-MM`. */
  month: string;
  user?: string;
  tool?: string;
  result?: 'ok' | 'error';
  limit: number;
  cursor?: string;
}

/** Recomputes the hash chain: `ok`, how many records, and where it breaks if it does. */
export function verifyAudit(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'verificar_auditoria', 'read', async () => {
    requireRole(actor, 'admin');
    return { value: await ctx.deps.audit.verify() };
  });
}

/** The months with records, newest first. */
export function auditMonths(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'meses_de_auditoria', 'read', async () => {
    requireRole(actor, 'admin');
    return { value: await ctx.deps.audit.months() };
  });
}

/** One page of the records of a month, newest first. */
export function auditEvents(ctx: ServiceContext, actor: Actor, input: AuditQuery) {
  return trackOperation(ctx, actor, 'leer_auditoria', 'read', async () => {
    requireRole(actor, 'admin');
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(input.month)) throw new KbError('INVALID_ARGUMENT', `Mes inválido: ${input.month}; use AAAA-MM`);
    const offset = input.cursor ? Number.parseInt(input.cursor, 10) || 0 : 0;
    const { total, records } = await ctx.deps.audit.read(input.month, { user: input.user, tool: input.tool, result: input.result, offset, limit: input.limit });
    return { value: { total, registros: records, next_cursor: offset + input.limit < total ? String(offset + input.limit) : undefined } };
  });
}
