// @ts-check
import { withQuery } from './router.js';

/** The figures of `/status` that the side navigation shows next to its sections, and how they are read aloud. */
const COUNTS = [
  { path: '/propuestas', field: 'propuestas_pendientes', one: 'pendiente', many: 'pendientes' },
  { path: '/verificacion', field: 'conocimiento_por_verificar', one: 'por verificar', many: 'por verificar' },
];

/**
 * The initials of a person for the avatar: the first letter of the first two words of the name, or of
 * the user name if the name is empty.
 * @param {string} name
 * @param {string} [user]
 */
export function initials(name, user = '') {
  const words = (name.trim() || user.trim()).split(/\s+/).filter(Boolean);
  return words
    .slice(0, 2)
    .map((word) => word[0] ?? '')
    .join('')
    .toUpperCase();
}

/**
 * What waits in each section of the navigation, from the state of the vault: only what is above zero. Next to
 * Verificación, the knowledge to verify and, apart, the catalog to accept (SC-2026-018).
 * @param {{ propuestas_pendientes?: number, conocimiento_por_verificar?: number, catalogo_por_aceptar?: number } | undefined} status
 * @returns {Record<string, { value: number, second?: number, text: string }>}
 */
export function navCounts(status) {
  /** @type {Record<string, { value: number, second?: number, text: string }>} */
  const counts = {};
  if (!status) return counts;
  for (const { path, field, one, many } of COUNTS) {
    const value = status[/** @type {'propuestas_pendientes' | 'conocimiento_por_verificar'} */ (field)];
    if (typeof value === 'number' && value > 0) counts[path] = { value, text: `${value} ${value === 1 ? one : many}` };
  }
  const catalog = status.catalogo_por_aceptar;
  if (typeof catalog === 'number' && catalog > 0) {
    const knowledge = counts['/verificacion'];
    const text = `${catalog} de catálogo por aceptar`;
    counts['/verificacion'] = knowledge ? { ...knowledge, second: catalog, text: `${knowledge.text}; ${text}` } : { value: 0, second: catalog, text };
  }
  return counts;
}

/**
 * Where the search of the top bar goes: Entradas with the text; with no text, the list.
 * @param {string} text
 */
export function searchPath(text) {
  return withQuery('/entradas', { q: text.trim() });
}

/** The user a link to a user names (`[[USR-ana|Ana]]` → `ana`). @param {unknown} link */
function userOfLink(link) {
  return /\[\[USR-([^|\]]+)/.exec(String(link ?? ''))?.[1];
}

/**
 * What waits for a reviewer next to Propuestas and Verificación (SC-2026-036): the knowledge and the catalog of the
 * queue, and the pending proposals of others (nobody decides their own, SC-2026-022). The administrator's come from
 * `/status`.
 * @param {{ por_clase?: { conocimiento?: number, catalogo?: number } } | undefined} queue
 * @param {{ total: number, propuestas: Array<{ solicitante?: unknown }> } | undefined} proposals
 * @param {string} user
 */
export function reviewerCounts(queue, proposals, user) {
  const own = proposals ? proposals.propuestas.filter((proposal) => userOfLink(proposal.solicitante) === user).length : 0;
  return navCounts({
    ...(queue?.por_clase?.conocimiento !== undefined ? { conocimiento_por_verificar: queue.por_clase.conocimiento } : {}),
    ...(queue?.por_clase?.catalogo !== undefined ? { catalogo_por_aceptar: queue.por_clase.catalogo } : {}),
    ...(proposals ? { propuestas_pendientes: proposals.total - own } : {}),
  });
}
