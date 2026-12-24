// @ts-check
import { browserStorage } from './theme.js';
import { createStore } from './store.js';

/**
 * What a person chose for the panel in this browser (SC-2026-042): the projects pinned to the side menu and whether
 * the menu shows only its icons. It lives in the browser's storage, so it neither follows the person to another
 * browser nor reaches the server; without storage (a private window) the panel starts with nothing pinned.
 *
 * @typedef {{ codigo: string, titulo: string, familia?: string }} PinnedProject
 * @typedef {{ pinned: PinnedProject[], folded: boolean }} Preferences
 */

const PINNED_KEY = 'kb-fijados';
const FOLDED_KEY = 'kb-plegado';
/** The most projects the menu keeps pinned: the oldest one goes when another comes. */
export const MAX_PINNED = 12;

/** @param {string} key @returns {unknown} */
function read(key) {
  try {
    return JSON.parse(browserStorage()?.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

/** @param {string} key @param {unknown} value */
function keep(key, value) {
  try {
    browserStorage()?.setItem(key, JSON.stringify(value));
  } catch {
    // A full or blocked storage keeps the choice for this visit only.
  }
}

/**
 * The pinned projects kept, as far as they look like ones: what the storage holds may have been written by anything.
 * @param {unknown} kept
 * @returns {PinnedProject[]}
 */
export function pinnedFrom(kept) {
  if (!Array.isArray(kept)) return [];
  return kept
    .filter((one) => typeof one?.codigo === 'string' && typeof one.titulo === 'string')
    .map(({ codigo, titulo, familia }) => ({ codigo, titulo, ...(typeof familia === 'string' && familia ? { familia } : {}) }))
    .slice(0, MAX_PINNED);
}

/** @type {import('./store.js').Store<Preferences>} */
export const preferences = createStore({ pinned: pinnedFrom(read(PINNED_KEY)), folded: read(FOLDED_KEY) === true });

/**
 * Pins a project to the side menu, first, or takes it away when it already was.
 * @param {PinnedProject} project
 */
export function togglePinned({ codigo, titulo, familia }) {
  const before = preferences.get().pinned;
  const pinned = before.some((one) => one.codigo === codigo)
    ? before.filter((one) => one.codigo !== codigo)
    : [{ codigo, titulo, ...(familia ? { familia } : {}) }, ...before].slice(0, MAX_PINNED);
  keep(PINNED_KEY, pinned);
  preferences.set({ pinned });
}

/** Folds the side menu to its icons, or unfolds it. */
export function toggleFolded() {
  const folded = !preferences.get().folded;
  keep(FOLDED_KEY, folded);
  preferences.set({ folded });
}
