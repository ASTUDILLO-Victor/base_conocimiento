// @ts-check

/**
 * The audit trail as the panel asks for it: the filters that go to the API, the names of the operations
 * and channels the server gives, and the reference a person pastes from an error.
 * @typedef {{
 *   user: string,
 *   tool: string,
 *   result: string,
 *   client: string,
 *   request_id: string,
 *   entrada: string,
 *   direccion: string,
 *   desde: string,
 *   hasta: string,
 * }} AuditFilters The names are those of the query (SC-2026-032 added `entrada`, `direccion`, `desde` and `hasta`).
 * @typedef {{ nombre: string, etiqueta: string }} CatalogItem
 * @typedef {{ operaciones: CatalogItem[], canales: CatalogItem[] }} AuditCatalog What `/audit/operations` gives.
 */

export const PAGE_SIZE = 50;

/** @type {AuditFilters} */
export const NO_FILTERS = { user: '', tool: '', result: '', client: '', request_id: '', entrada: '', direccion: '', desde: '', hasta: '' };

/** The filters a link can open the page with (`#/auditoria?entrada=…`), by the name of the query of the page. */
const LINKED = /** @type {const} */ ([
  ['usuario', 'user'],
  ['entrada', 'entrada'],
  ['direccion', 'direccion'],
  ['desde', 'desde'],
  ['hasta', 'hasta'],
]);

/** A day as the filters take it, `AAAA-MM-DD`; anything else is not sent. */
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** A reference (`request_id`): the id the server gives each request, a UUID. */
export const REQUEST_ID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;

/**
 * The name a person reads of an operation or a channel: the server's label, or the internal name when it has none.
 * @param {CatalogItem[] | undefined} items
 * @param {string | undefined} name
 */
export function labelOf(items, name) {
  if (!name) return '—';
  return items?.find((item) => item.nombre === name)?.etiqueta ?? name;
}

/**
 * The options of a filter, «Todos» first, from what the server lists.
 * @param {CatalogItem[] | undefined} items
 */
export function catalogOptions(items) {
  return [{ value: '', label: 'Todos' }, ...(items ?? []).map((item) => ({ value: item.nombre, label: item.etiqueta }))];
}

/**
 * The filters a link opened the page with: `#/auditoria?entrada=FIX-…` or `?usuario=jperez`, the rest empty.
 * @param {Record<string, string>} params
 * @returns {AuditFilters}
 */
export function filtersFromParams(params) {
  /** @type {AuditFilters} */
  const filters = { ...NO_FILTERS, request_id: referenceOf(params['referencia'] ?? '') ?? '' };
  for (const [param, key] of LINKED) if (params[param]) filters[key] = params[param];
  return filters;
}

/**
 * The path of the page with these filters, for «Ver en la auditoría» (a `Link`'s `to`).
 * @param {{ entrada?: string, usuario?: string }} filters
 */
export function auditLink(filters) {
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
  return `/auditoria?${query}`;
}

/**
 * Whether the server looks for these records in every month: a reference, an entry or some days do not say
 * which month they are in.
 * @param {AuditFilters} filters
 */
export function searchesEveryMonth(filters) {
  return [filters.request_id, filters.entrada, filters.desde, filters.hasta].some((value) => value.trim() !== '');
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
 * The query of a selection: the month, unless the server looks in every month (a reference, an entry or
 * some days), and only the filters with a value; a day that is not `AAAA-MM-DD` is not sent.
 * @param {string} month
 * @param {AuditFilters} filters
 * @param {Record<string, string>} [page]
 */
function selection(month, filters, page = {}) {
  const query = new URLSearchParams();
  if (!searchesEveryMonth(filters)) query.set('month', month);
  for (const [key, value] of Object.entries(page)) query.set(key, value);
  for (const [key, value] of Object.entries(filters)) {
    const text = value.trim();
    if (!text || ((key === 'desde' || key === 'hasta') && !DAY.test(text))) continue;
    query.set(key, text);
  }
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
 * The address of the export of the same records, without pages: JSONL by default, or CSV (SC-2026-032).
 * @param {string} month
 * @param {AuditFilters} filters
 * @param {'jsonl' | 'csv'} [format]
 */
export function exportPath(month, filters, format = 'jsonl') {
  return `/audit/export?${selection(month, filters, format === 'csv' ? { formato: 'csv' } : {})}`;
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
