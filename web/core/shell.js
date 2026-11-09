// @ts-check
import { withQuery } from './router.js';

/** The figures of `/status` that the side navigation shows next to its sections, and how they are read aloud. */
const COUNTS = [
  { path: '/propuestas', field: 'propuestas_pendientes', one: 'pendiente', many: 'pendientes' },
  { path: '/verificacion', field: 'pendientes_de_verificacion', one: 'por verificar', many: 'por verificar' },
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
 * What waits in each section of the navigation, from the state of the vault: only what is above zero.
 * @param {{ propuestas_pendientes?: number, pendientes_de_verificacion?: number } | undefined} status
 * @returns {Record<string, { value: number, text: string }>}
 */
export function navCounts(status) {
  /** @type {Record<string, { value: number, text: string }>} */
  const counts = {};
  if (!status) return counts;
  for (const { path, field, one, many } of COUNTS) {
    const value = status[/** @type {'propuestas_pendientes' | 'pendientes_de_verificacion'} */ (field)];
    if (typeof value === 'number' && value > 0) counts[path] = { value, text: `${value} ${value === 1 ? one : many}` };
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
