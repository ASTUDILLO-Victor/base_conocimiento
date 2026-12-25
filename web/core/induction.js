// @ts-check

/**
 * The route of induction of a project (SC-2026-061), as the panel edits it: up to 15 items, in order, each with a line
 * of why.
 * @typedef {{ entrada: string, por_que?: string, titulo?: string, tipo?: string, estado?: string, vigente: boolean, aviso?: string, reemplazada_por?: string }} RouteView
 * @typedef {{ entrada: string, por_que: string }} RouteRow
 */

export const ROUTE_MAX = 15;
export const WHY_MAX = 160;

/** The rows of the editor from what the server shows. @param {Array<{ entrada: string, por_que?: string }>} route @returns {RouteRow[]} */
export function rowsOf(route) {
  return route.map((item) => ({ entrada: item.entrada, por_que: item.por_que ?? '' }));
}

/** A row moved one place up (-1) or down (+1); at the edge, the same list. @param {RouteRow[]} rows @param {number} index @param {-1 | 1} delta */
export function moveRow(rows, index, delta) {
  const target = index + delta;
  if (target < 0 || target >= rows.length) return rows;
  const next = [...rows];
  const [row] = next.splice(index, 1);
  if (row) next.splice(target, 0, row);
  return next;
}

/** Why the route cannot be saved yet: more than 15, an item without ID or a why too long. @param {RouteRow[]} rows */
export function routeProblem(rows) {
  if (rows.length > ROUTE_MAX) return `La ruta lleva hasta ${ROUTE_MAX} elementos.`;
  if (rows.some((row) => !row.entrada.trim())) return 'Cada elemento lleva el ID de una entrada o un documento del proyecto.';
  if (rows.some((row) => row.por_que.trim().length > WHY_MAX)) return `El porqué de cada elemento va en ${WHY_MAX} caracteres o menos.`;
  return undefined;
}

/** The body of `PUT /projects/:codigo/ruta`. @param {RouteRow[]} rows */
export function routeBody(rows) {
  return { elementos: rows.map((row) => ({ entrada: row.entrada.trim(), ...(row.por_que.trim() ? { por_que: row.por_que.trim() } : {}) })) };
}
