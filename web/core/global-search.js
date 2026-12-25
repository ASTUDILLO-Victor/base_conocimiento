// @ts-check
import { typeLabel } from './entries.js';
import { hasRole } from './roles.js';

/**
 * The search of the whole base from any page (SC-2026-036): entries, projects, modules and documents, which in the
 * vault are all entries, with the server's search (SC-2026-021); and, for the administrator, the users. Ctrl K (⌘ K)
 * opens it; the arrows go through the results and Enter opens the chosen one.
 * @typedef {{ kind: 'entrada' | 'usuario' | 'atajo', id: string, title: string, detail: string, path: string }} SearchResult
 *   What the search offers: an entry or a user found, or (`atajo`) a section, a form or a pinned project to go to.
 * @typedef {{ id: string, titulo: string, tipo: string, proyecto?: string }} SearchedEntry
 * @typedef {{ user: string, name: string, role: string, active?: boolean }} SearchedUser
 */

/** How many entries the search shows; the rest, «Ver todos en Entradas». */
export const SEARCH_LIMIT = 8;
/** How many users it shows. */
export const USER_LIMIT = 5;
/** The server searches from two characters on. */
export const MIN_SEARCH = 2;

/**
 * Whether a key opens the search: Ctrl K, or ⌘ K on a Mac, without other modifiers.
 * @param {{ key: string, ctrlKey?: boolean, metaKey?: boolean, altKey?: boolean, shiftKey?: boolean }} event
 */
export function isSearchShortcut(event) {
  return Boolean(event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'k';
}

/** Whether there is enough text to ask the server. @param {string} text */
export function canSearch(text) {
  return text.trim().length >= MIN_SEARCH;
}

/** The request of the entries. @param {string} text */
export function entriesSearchPath(text) {
  return `/entries/search?${new URLSearchParams({ q: text.trim(), limit: String(SEARCH_LIMIT) })}`;
}

/**
 * Where an entry opens: a project, a document and a proposal in their own pages, the rest in Entradas.
 * @param {SearchedEntry} entry
 */
export function entryPath(entry) {
  if (entry.tipo === 'proyecto') return `/proyectos/${entry.proyecto ?? entry.id.replace(/^PRY-/, '')}`;
  if (entry.tipo === 'documento') return `/documentos/${entry.id}`;
  if (entry.tipo === 'propuesta') return `/propuestas/${entry.id}`;
  if (entry.tipo === 'solicitud') return '/solicitudes';
  return `/entradas/${entry.id}`;
}

/** Text compared without case or accents. @param {string} text */
function plain(text) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

/**
 * The users whose user or name has every word of the text, the active first.
 * @param {SearchedUser[]} users
 * @param {string} text
 * @returns {SearchResult[]}
 */
export function userResults(users, text) {
  const words = plain(text).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return users
    .filter((user) => words.every((/** @type {string} */ word) => plain(`${user.user} ${user.name}`).includes(word)))
    .sort((a, b) => Number(b.active !== false) - Number(a.active !== false) || a.user.localeCompare(b.user))
    .slice(0, USER_LIMIT)
    .map((user) => ({ kind: 'usuario', id: user.user, title: user.name || user.user, detail: `Usuario · ${user.user}`, path: `/usuarios/${user.user}` }));
}

/**
 * What the search shows: the entries the server found, in its order, and then the users that match.
 * @param {SearchedEntry[]} entries
 * @param {SearchedUser[]} users
 * @param {string} text
 * @returns {SearchResult[]}
 */
export function globalResults(entries, users, text) {
  return [
    ...entries.map(
      (entry) =>
        /** @type {SearchResult} */ ({
          kind: 'entrada',
          id: entry.id,
          title: entry.titulo,
          detail: [typeLabel(entry.tipo), entry.proyecto, entry.id].filter(Boolean).join(' · '),
          path: entryPath(entry),
        }),
    ),
    ...userResults(users, text),
  ];
}

/** Whether the role also finds users: only the administrator sees them. @param {string} role */
export function searchesUsers(role) {
  return hasRole(role, 'admin');
}

/**
 * The result marked after an arrow: from none, down goes to the first and up to the last; past the ends it turns
 * around. Without results, none.
 * @param {number} index
 * @param {1 | -1} step
 * @param {number} length
 */
export function moveActive(index, step, length) {
  if (!length) return -1;
  if (index < 0) return step === 1 ? 0 : length - 1;
  return (index + step + length) % length;
}

/**
 * What a key does in the field of the search: the arrows move the mark; Enter opens the marked result or, without
 * one, Entradas with the text; Escape closes. Any other key is typing.
 * @param {string} key
 * @param {{ active: number, results: SearchResult[], text: string, allPath: (text: string) => string }} state
 * @returns {{ kind: 'move', index: number } | { kind: 'go', path: string } | { kind: 'close' } | { kind: 'none' }}
 */
export function searchKey(key, { active, results, text, allPath }) {
  if (key === 'ArrowDown' || key === 'ArrowUp') return { kind: 'move', index: moveActive(active, key === 'ArrowDown' ? 1 : -1, results.length) };
  if (key === 'Escape') return { kind: 'close' };
  if (key !== 'Enter') return { kind: 'none' };
  const chosen = results[active];
  if (chosen) return { kind: 'go', path: chosen.path };
  return canSearch(text) ? { kind: 'go', path: allPath(text) } : { kind: 'none' };
}
