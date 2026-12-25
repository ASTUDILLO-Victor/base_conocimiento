// @ts-check

/**
 * The filters of Entradas (SC-2026-027): what the list and the search send to the API, and how they go in the route of
 * the page, so a link of the panel (an alert of Inicio, a list of another page) opens it filtered.
 *
 * @typedef {{
 *   q: string,
 *   proyecto: string,
 *   familia: string,
 *   tipo: string,
 *   excluir: string,
 *   modulo: string,
 *   estado: string,
 *   etiqueta: string,
 *   desde: string,
 *   orden: string,
 *   verificacion: string,
 *   autor: string,
 * }} EntryFilters `excluir` is `'1'` when the type is left out instead of chosen; `desde`, the day since it was updated.
 */

export const PAGE_SIZE = 50;

/**
 * «Tipo» when nothing is chosen leaves out the tables of the map of the database (SC-2026-030): they are almost half of
 * the base and have their own tab in each project. This choice brings every type, the tables too.
 */
export const ALL_TYPES = '*';
export const WITH_TABLES = { value: ALL_TYPES, label: 'Todos, también las tablas' };

/** @type {EntryFilters} */
export const NO_FILTERS = {
  q: '',
  proyecto: '',
  familia: '',
  tipo: '',
  excluir: '',
  modulo: '',
  estado: '',
  etiqueta: '',
  desde: '',
  orden: '',
  verificacion: '',
  autor: '',
};

/** The states the server filters by, of any type: `estado`, `estado_cambio` and `estado_decision`. */
export const STATES = [
  'vigente',
  'borrador',
  'obsoleto',
  'archivado',
  'reportado',
  'en-analisis',
  'resuelto',
  'descartado',
  'propuesta',
  'aceptada',
  'reemplazada',
  'rechazada',
];

export const ORDERS = [
  { value: '', label: 'Actualizadas primero' },
  { value: 'creado', label: 'Creadas primero' },
  { value: 'titulo', label: 'Por título' },
];

/**
 * The groups of types the list filters by as one more choice of «Tipo» (SC-2026-028): the Obsidian views of the notes
 * name them, and the API takes a list of types. They are the server's `CHANGE_TYPES`, `KNOWLEDGE_TYPES` and
 * `CATALOG_TYPES`.
 */
export const TYPE_GROUPS = [
  { value: 'fix,funcionalidad,opcion-nueva', label: 'Cambios (fix, funcionalidad y opción nueva)' },
  { value: 'fix,funcionalidad,decision,conocimiento,opcion-nueva,arquitectura', label: 'Conocimiento (todos sus tipos)' },
  { value: 'proyecto,modulo,opcion,documento', label: 'Catálogo (proyecto, módulo, opción y documento)' },
];

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const KEYS = /** @type {Array<keyof EntryFilters>} */ (Object.keys(NO_FILTERS));

/**
 * The address of a page of entries: a search by relevance when there is text, otherwise the list. Both filter by
 * verification, date and author (the search since SC-2026-054); only the list changes order. Leaving a type out sends
 * every other one.
 * @param {Partial<EntryFilters>} filters
 * @param {number} offset
 * @param {string[]} [types] Every type, to leave one out.
 */
export function entriesPath(filters, offset, types = []) {
  const all = { ...NO_FILTERS, ...filters };
  const query = new URLSearchParams({ limit: String(PAGE_SIZE) });
  if (offset) query.set('cursor', String(offset));
  if (all.proyecto) query.set('project', all.proyecto);
  if (all.familia) query.set('familia', all.familia);
  // A group of types is a list: leaving it out leaves out each of them. Nothing chosen leaves out the tables.
  const chosen = all.tipo.split(',');
  if (!all.tipo) query.set('excluir_tipo', 'tabla');
  else if (all.tipo !== ALL_TYPES) query.set('tipo', all.excluir && types.length ? types.filter((type) => !chosen.includes(type)).join(',') : all.tipo);
  if (all.modulo) query.set('modulo', all.modulo);
  if (all.estado) query.set('estado', all.estado);
  if (all.etiqueta.trim()) query.set('tags', all.etiqueta.trim());
  if (all.verificacion) query.set('verificacion', all.verificacion);
  // Who wrote it (SC-2026-050); the search by text filters by it too since SC-2026-054.
  if (all.autor.trim()) query.set('autor', all.autor.trim());
  if (DAY.test(all.desde)) query.set('actualizado_desde', all.desde);
  const text = all.q.trim();
  if (text) {
    query.set('q', text);
    return `/entries/search?${query}`;
  }
  if (all.orden) query.set('orden', all.orden);
  return `/entries?${query}`;
}

/** The filters as the query of the page's address: only those with a value. @param {EntryFilters} filters */
export function filtersQuery(filters) {
  /** @type {Record<string, string>} */
  const query = {};
  for (const key of KEYS) if (filters[key]) query[key] = filters[key];
  return query;
}

/**
 * The filters an address brings, or undefined when it brings none (then the page opens with what it remembered).
 * @param {Record<string, string>} params
 * @returns {EntryFilters | undefined}
 */
export function filtersFromQuery(params) {
  const found = KEYS.filter((key) => typeof params[key] === 'string' && params[key] !== '');
  if (!found.length) return undefined;
  return { ...NO_FILTERS, ...Object.fromEntries(found.map((key) => [key, params[key]])) };
}

/**
 * What is wrong in the filters typed (not chosen): the day.
 * @param {EntryFilters} filters
 * @returns {Record<string, string>}
 */
export function filterProblems(filters) {
  return filters.desde && !DAY.test(filters.desde) ? { desde: 'Escriba la fecha como AAAA-MM-DD.' } : {};
}

/**
 * Whether «Más filtros» opens (SC-2026-042, D4): the bar shows the text, the project, the type and the state, and the
 * rest waits closed unless one of them is set, so a list that arrives filtered shows by what.
 * @param {EntryFilters} filters
 */
export function moreFiltersSet(filters) {
  return Boolean(
    filters.modulo || filters.excluir || filters.familia || filters.autor || filters.verificacion || filters.etiqueta || filters.desde || filters.orden,
  );
}
