// @ts-check

/**
 * The audit trail as the panel asks for it: the filters that go to the API, the channels and the
 * reference a person pastes from an error.
 * @typedef {{ user: string, tool: string, result: string, client: string, request_id: string }} AuditFilters
 */

export const PAGE_SIZE = 50;

/** @type {AuditFilters} */
export const NO_FILTERS = { user: '', tool: '', result: '', client: '', request_id: '' };

/** Where each request came from (`client` in the audit trail). */
export const CHANNELS = { http: 'MCP', stdio: 'MCP local', cli: 'CLI', scheduler: 'Servidor', panel: 'Panel', constructor: 'Constructor de grafos' };

/** A reference (`request_id`): the id the server gives each request, a UUID. */
export const REQUEST_ID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

/** @param {string | undefined} client */
export function channelLabel(client) {
  return client ? (CHANNELS[/** @type {keyof typeof CHANNELS} */ (client)] ?? client) : '—';
}

/** The channels to filter by, «Todos» first. */
export function channelOptions() {
  return [{ value: '', label: 'Todos' }, ...Object.entries(CHANNELS).map(([value, label]) => ({ value, label }))];
}

/**
 * The reference inside what a person pasted («Referencia: 5f0c…» from a notice, or the id alone), in
 * lowercase; an empty text stays empty, and a text without one is undefined.
 * @param {string} text
 * @returns {string | undefined}
 */
export function referenceOf(text) {
  if (!text.trim()) return '';
  return REQUEST_ID.exec(text)?.[0].toLowerCase();
}

/** @param {AuditFilters} filters */
export function hasFilters(filters) {
  return Object.values(filters).some((value) => value !== '');
}

/**
 * The query of a selection: the month, unless there is a reference (the server looks for it in every
 * month), and only the filters with a value.
 * @param {string} month
 * @param {AuditFilters} filters
 * @param {Record<string, string>} [page]
 */
function selection(month, filters, page = {}) {
  const query = new URLSearchParams();
  if (!filters.request_id.trim()) query.set('month', month);
  for (const [key, value] of Object.entries(page)) query.set(key, value);
  for (const [key, value] of Object.entries(filters)) if (value.trim()) query.set(key, value.trim());
  return query;
}

/**
 * The address of one page of the records.
 * @param {string} month
 * @param {AuditFilters} filters
 * @param {number} offset
 */
export function eventsPath(month, filters, offset) {
  return `/audit/events?${selection(month, filters, { limit: String(PAGE_SIZE), ...(offset ? { cursor: String(offset) } : {}) })}`;
}

/**
 * The address of the JSONL export of the same records, without pages.
 * @param {string} month
 * @param {AuditFilters} filters
 */
export function exportPath(month, filters) {
  return `/audit/export?${selection(month, filters)}`;
}

/**
 * When a month of the audit trail starts and ends: its files follow the UTC calendar, so near midnight
 * a record falls in the neighbouring local month. Undefined where local time is UTC.
 * @param {string} month `AAAA-MM`
 * @returns {{ from: string, to: string } | undefined}
 */
export function monthSpan(month) {
  const [year, number] = month.split('-').map(Number);
  if (!year || !number) return undefined;
  const from = new Date(Date.UTC(year, number - 1, 1));
  const to = new Date(Date.UTC(year, number, 1));
  return from.getTimezoneOffset() === 0 && to.getTimezoneOffset() === 0 ? undefined : { from: from.toISOString(), to: to.toISOString() };
}
