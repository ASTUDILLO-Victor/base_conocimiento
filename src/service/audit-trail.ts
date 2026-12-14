import type { AuditFilter, AuditRecord } from '../access/audit.ts';
import type { Actor } from '../access/roles.ts';
import { auditCatalog, operationLabel } from './audit-catalog.ts';
import { requireRole, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { paginate } from './summaries.ts';
import { trackOperation } from './tracking.ts';

/** The audit trail, read, exported and verified by the administrator. Nothing here writes to it. */

/**
 * Which records: those of a month, or those of one request (`request_id`), one entry or some days, looked for
 * in every month they can be in.
 */
export interface AuditSelection {
  /** `AAAA-MM`. Optional with `request_id`, `entry`, `from` or `to`, which look in every month they can be in. */
  month?: string;
  user?: string;
  tool?: string;
  result?: 'ok' | 'error';
  /** The channel: http, stdio, cli, scheduler, panel, api, oauth, cuenta, constructor. */
  client?: string;
  /** The reference the panel shows next to an error, the same as the `KB-Request-Id` of its commit. */
  request_id?: string;
  /** One entry, or a user as `USR-<usuario>`, among the ids of the record (SC-2026-032). */
  entry?: string;
  /** Where the request came from (SC-2026-032). */
  address?: string;
  /** From and up to a day, `AAAA-MM-DD`, both included, by the server's local date (SC-2026-032). */
  from?: string;
  to?: string;
}

export interface AuditQuery extends AuditSelection {
  limit: number;
  cursor?: string;
}

/** The format of an export: the lines of the file, or a table for a spreadsheet (SC-2026-032). */
export type ExportFormat = 'jsonl' | 'csv';

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;
const DAY = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** Recomputes the chain: `ok`, how many records, where it breaks and why, since when the key rules, and the anchors. */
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

/** The operations and the channels by the names a person reads (SC-2026-032): what the filters of the panel offer. */
export function auditOperations(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'leer_auditoria', 'read', async () => {
    requireRole(actor, 'admin');
    return { value: auditCatalog() };
  });
}

/** The filters of a selection that have a value. */
function filterOf(selection: AuditSelection): AuditFilter {
  const { user, tool, result, client, request_id, entry, address, from, to } = selection;
  return Object.fromEntries(Object.entries({ user, tool, result, client, request_id, entry, address, from, to }).filter(([, value]) => value)) as AuditFilter;
}

/** The month (`AAAA-MM`) of a day moved by some days: a record's month is its UTC one, its day the local one. */
function monthAround(day: string, days: number): string {
  const at = new Date(`${day}T12:00:00.000Z`);
  at.setUTCDate(at.getUTCDate() + days);
  return at.toISOString().slice(0, 7);
}

/** The months with records that can hold a record of the days asked for: one day of margin on each side. */
function monthsOf(months: readonly string[], from: string | undefined, to: string | undefined): string[] {
  const first = from ? monthAround(from, -1) : undefined;
  const last = to ? monthAround(to, 1) : undefined;
  return months.filter((month) => (!first || month >= first) && (!last || month <= last));
}

/**
 * Every record of the selection, newest first, and the months they are in. Without a month, a request, an
 * entry or some days are looked for in every month they can be in: a reference copied from an error does not
 * say when it happened, and an entry has a history of many months.
 */
async function select(ctx: ServiceContext, selection: AuditSelection): Promise<{ records: AuditRecord[]; months: string[] }> {
  const filter = filterOf(selection);
  if (selection.month === undefined && !filter.request_id && !filter.entry && !filter.from && !filter.to) {
    throw new KbError('INVALID_ARGUMENT', 'Indique el mes, la referencia, la entrada o las fechas');
  }
  if (selection.month !== undefined && !MONTH.test(selection.month)) throw new KbError('INVALID_ARGUMENT', `Mes inválido: ${selection.month}; use AAAA-MM`);
  for (const day of [filter.from, filter.to]) {
    if (day !== undefined && !DAY.test(day)) throw new KbError('INVALID_ARGUMENT', `Fecha inválida: ${day}; use AAAA-MM-DD`);
  }
  if (filter.from && filter.to && filter.from > filter.to)
    throw new KbError('INVALID_ARGUMENT', `«Desde» (${filter.from}) es posterior a «hasta» (${filter.to})`);
  const months = selection.month === undefined ? monthsOf(await ctx.deps.audit.months(), filter.from, filter.to) : [selection.month];
  const records: AuditRecord[] = [];
  const found: string[] = [];
  for (const month of months) {
    const read = await ctx.deps.audit.read(month, { ...filter, limit: Number.MAX_SAFE_INTEGER });
    if (read.records.length) found.push(month);
    records.push(...read.records);
  }
  return { records, months: found };
}

/** One page of the records of a month, or of a request, an entry or some days in every month, newest first. */
export function auditEvents(ctx: ServiceContext, actor: Actor, input: AuditQuery) {
  return trackOperation(ctx, actor, 'leer_auditoria', 'read', async () => {
    requireRole(actor, 'admin');
    const { records, months } = await select(ctx, input);
    const { page, next_cursor } = paginate(records, input.cursor, input.limit);
    return { value: { total: records.length, registros: page, next_cursor, meses: months } };
  });
}

/** The columns of the table an export in CSV gives, in order, each with what it takes from a record. */
const CSV_COLUMNS: ReadonlyArray<readonly [string, (record: AuditRecord) => unknown]> = [
  ['fecha', (record) => record.ts],
  ['usuario', (record) => record.user],
  ['rol', (record) => record.role],
  ['canal', (record) => record.client],
  ['direccion', (record) => record.address],
  ['operacion', (record) => record.tool],
  ['descripcion', (record) => operationLabel(record.tool)],
  ['entradas', (record) => (Array.isArray(record.ids) ? record.ids.join(' ') : '')],
  ['resultado', (record) => record.result],
  ['codigo', (record) => record.code],
  ['commit', (record) => record.commit],
  ['referencia', (record) => record.request_id],
  ['confirmada', (record) => (record.confirmada ? 'si' : '')],
  ['veredicto', (record) => record.veredicto],
  ['cantidades', (record) => (record.counts ? JSON.stringify(record.counts) : '')],
  ['cambios', (record) => (record.cambios ? JSON.stringify(record.cambios) : '')],
  ['huella', (record) => record.hash],
];

/**
 * One cell of the CSV (RFC 4180): quoted when it has a comma, a quote or a line break. A text a spreadsheet would
 * run as a formula (it starts with `=`, `+`, `-`, `@` or a tab) starts with an apostrophe: the trail holds what
 * people typed, such as a title, and opening the export must not run it.
 */
export function csvCell(value: unknown): string {
  let text = value === undefined || value === null ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** The name of the exported file: what it holds, in letters, digits and hyphens. */
function exportName(input: AuditSelection, filtered: boolean): string {
  if (input.month !== undefined) return `auditoria-${input.month}${filtered ? '-filtrada' : ''}`;
  if (input.request_id) return `auditoria-${input.request_id}`;
  if (input.entry) return `auditoria-${input.entry.replace(/[^0-9A-Za-z-]/g, '-')}`;
  return `auditoria-${input.from ?? 'inicio'}-a-${input.to ?? 'hoy'}`;
}

/**
 * The records of the selection, oldest first, to take out of the server: as JSONL, the lines of the month's file
 * in its order when there are no filters, so each one can be checked against its hash; as CSV (SC-2026-032), a
 * table with a header row. The export is always recorded, like the download of an original.
 */
export function auditExport(ctx: ServiceContext, actor: Actor, input: AuditSelection & { format?: ExportFormat }) {
  return trackOperation<{ archivo: string; formato: ExportFormat; lineas: string[] }>(ctx, actor, 'exportar_auditoria', 'audited', async () => {
    requireRole(actor, 'admin');
    const { format = 'jsonl', ...selection } = input;
    const { records } = await select(ctx, selection);
    const name = exportName(selection, Object.keys(filterOf(selection)).length > 0);
    const oldestFirst = records.reverse();
    if (format === 'csv') {
      const lineas = [
        CSV_COLUMNS.map(([column]) => column).join(','),
        ...oldestFirst.map((record) => CSV_COLUMNS.map(([, take]) => csvCell(take(record))).join(',')),
      ];
      return { value: { archivo: `${name}.csv`, formato: format, lineas } };
    }
    return { value: { archivo: `${name}.jsonl`, formato: format, lineas: oldestFirst.map((record) => JSON.stringify(record)) } };
  });
}
