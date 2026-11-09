import type { AuditFilter, AuditRecord } from '../access/audit.ts';
import type { Actor } from '../access/roles.ts';
import { requireRole, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { paginate } from './summaries.ts';
import { trackOperation } from './tracking.ts';

/** The audit trail, read, exported and verified by the administrator. Nothing here writes to it. */

/** Which records: those of a month, or those of one request (`request_id`) in every month. */
export interface AuditSelection {
  /** `AAAA-MM`. Optional only with `request_id`, which is then looked for in every month. */
  month?: string;
  user?: string;
  tool?: string;
  result?: 'ok' | 'error';
  /** The channel: http, stdio, cli, scheduler, panel. */
  client?: string;
  /** The reference the panel shows next to an error, the same as the `KB-Request-Id` of its commit. */
  request_id?: string;
}

export interface AuditQuery extends AuditSelection {
  limit: number;
  cursor?: string;
}

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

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

/** The filters of a selection that have a value. */
function filterOf(selection: AuditSelection): AuditFilter {
  const { user, tool, result, client, request_id } = selection;
  return Object.fromEntries(Object.entries({ user, tool, result, client, request_id }).filter(([, value]) => value)) as AuditFilter;
}

/**
 * Every record of the selection, newest first, and the months they are in. Without a month, one
 * request is looked for in all of them: a reference copied from an error does not say when it happened.
 */
async function select(ctx: ServiceContext, selection: AuditSelection): Promise<{ records: AuditRecord[]; months: string[] }> {
  const filter = filterOf(selection);
  if (selection.month === undefined && !filter.request_id) throw new KbError('INVALID_ARGUMENT', 'Indique el mes o la referencia');
  if (selection.month !== undefined && !MONTH.test(selection.month)) throw new KbError('INVALID_ARGUMENT', `Mes inválido: ${selection.month}; use AAAA-MM`);
  const months = selection.month === undefined ? await ctx.deps.audit.months() : [selection.month];
  const records: AuditRecord[] = [];
  const found: string[] = [];
  for (const month of months) {
    const read = await ctx.deps.audit.read(month, { ...filter, limit: Number.MAX_SAFE_INTEGER });
    if (read.records.length) found.push(month);
    records.push(...read.records);
  }
  return { records, months: found };
}

/** One page of the records of a month, or of one request in every month, newest first. */
export function auditEvents(ctx: ServiceContext, actor: Actor, input: AuditQuery) {
  return trackOperation(ctx, actor, 'leer_auditoria', 'read', async () => {
    requireRole(actor, 'admin');
    const { records, months } = await select(ctx, input);
    const { page, next_cursor } = paginate(records, input.cursor, input.limit);
    return { value: { total: records.length, registros: page, next_cursor, meses: months } };
  });
}

/**
 * The records of the selection as JSONL, oldest first, to take out of the server. Without filters the
 * lines are those of the month's file, in its order, so each one can be checked against its hash. The
 * export is always recorded, like the download of an original.
 */
export function auditExport(ctx: ServiceContext, actor: Actor, input: AuditSelection) {
  return trackOperation(ctx, actor, 'exportar_auditoria', 'audited', async () => {
    requireRole(actor, 'admin');
    const { records } = await select(ctx, input);
    const filtered = Object.keys(filterOf(input)).length > 0;
    const name = input.month === undefined ? `auditoria-${input.request_id}` : `auditoria-${input.month}${filtered ? '-filtrada' : ''}`;
    return { value: { archivo: `${name}.jsonl`, lineas: records.reverse().map((record) => JSON.stringify(record)) } };
  });
}
