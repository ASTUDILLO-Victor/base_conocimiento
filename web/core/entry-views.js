// @ts-check

/** The saved views and the changes in batch of Entradas (SC-2026-066), as the panel builds their requests. */

export const BATCH_MAX = 200;

/** The filters a view keeps: those with a value. @param {Record<string, string>} filters */
export function viewFilters(filters) {
  return Object.fromEntries(Object.entries(filters).filter(([, value]) => typeof value === 'string' && value.trim() !== ''));
}

/**
 * The body of `POST /entries/batch` from the bar: the rows chosen and the change; archiving goes as such, so the server
 * says which to propose.
 * @param {string[]} ids
 * @param {{ kind: string, value: string }} change
 * @param {boolean} dryRun
 */
export function batchRequest(ids, change, dryRun) {
  const value = change.value.trim();
  /** @type {Record<string, unknown>} */
  const cambio = {};
  if (change.kind === 'modulo') cambio['modulo'] = value;
  if (change.kind === 'tags_agregar') cambio['tags_agregar'] = [value];
  if (change.kind === 'tags_quitar') cambio['tags_quitar'] = [value];
  if (change.kind === 'responsable') cambio['responsable'] = value;
  if (change.kind === 'archivar') cambio['estado'] = 'archivado';
  return { ids: ids.slice(0, BATCH_MAX), cambio, ...(dryRun ? { simular: true } : {}) };
}
