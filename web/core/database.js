// @ts-check

/**
 * Proyecto → Base de datos (SC-2026-030): the requests of the map of a project's database and how its numbers read.
 * @typedef {{ q: string, prefijo: string, sinDescripcion: boolean }} TableFilters
 * @typedef {import('./types.js').SchemaImport} SchemaImport
 */

/** Tables in a page of the tab. */
export const TABLES_PAGE = 50;

/** @type {TableFilters} */
export const NO_TABLE_FILTERS = { q: '', prefijo: '', sinDescripcion: false };

/**
 * The address of a page of a project's tables, with only the filters that have a value.
 * @param {string} code
 * @param {TableFilters} filters
 * @param {number} offset
 */
export function tablesPath(code, filters, offset) {
  const query = new URLSearchParams({ limit: String(TABLES_PAGE) });
  if (offset) query.set('cursor', String(offset));
  if (filters.q.trim()) query.set('q', filters.q.trim());
  if (filters.prefijo) query.set('prefijo', filters.prefijo);
  if (filters.sinDescripcion) query.set('sin_descripcion', 'true');
  return `/projects/${code}/database/tables?${query}`;
}

/**
 * Where the file `kb bd extraer` wrote is sent: to see what it would change (`simular`), or to import it. `reemplaza`
 * names the schema of the map it moves from, when the file is of a newer copy of the database under another name.
 * @param {string} code
 * @param {{ simular: boolean, reemplaza?: string }} options
 */
export function importPath(code, { simular, reemplaza = '' }) {
  const query = new URLSearchParams();
  if (simular) query.set('simular', 'true');
  if (reemplaza.trim()) query.set('reemplazar_esquema', reemplaza.trim());
  const text = query.toString();
  return text ? `/projects/${code}/database/import?${text}` : `/projects/${code}/database/import`;
}

/**
 * The entries a change of the map touches (SC-2026-067), in words: «TBL-ERP-X (cambiada: agrega a, cambia b)».
 * @param {{ tabla: string, cambio: string, columnas?: { agregadas: string[], cambiadas: string[], quitadas: string[] } }} item
 */
export function affectedTable(item) {
  const parts = item.columnas
    ? [
        item.columnas.agregadas.length ? `agrega ${item.columnas.agregadas.join(', ')}` : '',
        item.columnas.cambiadas.length ? `cambia ${item.columnas.cambiadas.join(', ')}` : '',
        item.columnas.quitadas.length ? `quita ${item.columnas.quitadas.join(', ')}` : '',
      ].filter(Boolean)
    : [];
  return `${item.tabla} (${item.cambio === 'obsoleta' ? 'queda obsoleta' : item.cambio}${parts.length ? `: ${parts.join('; ')}` : ''})`;
}

/**
 * What an import did or would do, in words: each kind of change with how many tables.
 * @param {SchemaImport} result
 * @returns {Array<{ label: string, value: string }>}
 */
export function importLines(result) {
  return [
    { label: 'Esquema', value: result.reemplaza ? `${result.esquema} (reemplaza a ${result.reemplaza})` : result.esquema },
    { label: 'Tablas y vistas del archivo', value: String(result.tablas) },
    { label: 'Nuevas', value: String(result.nuevas.length) },
    { label: 'Cambiadas', value: String(result.cambiadas.length) },
    { label: 'Quedan obsoletas', value: String(result.obsoletas.length) },
    { label: 'Sin cambios', value: String(result.sin_cambios) },
    { label: 'Descripciones escritas a mano que se conservan', value: String(result.descripciones_conservadas) },
    { label: 'Comentarios omitidos por parecer un secreto', value: String(result.comentarios_omitidos.length) },
  ];
}
