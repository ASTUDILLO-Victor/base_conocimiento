// @ts-check
import { useState } from '../core/html.js';

/** What the pages remember while the tab is open, by key. */
const memory = new Map();

/**
 * State that outlives its page while the tab is open: the filters of a list are there again when the
 * administrator comes back from one of its entries. Reloading the panel forgets them. `opening`, if
 * given, decides once, when the page appears, what it starts with from what was remembered (the
 * address may bring a search of its own), and that is remembered too.
 * @template T
 * @param {string} key
 * @param {T} initial
 * @param {(remembered: T) => T} [opening]
 * @returns {[T, (value: T) => void]}
 */
export function useRemembered(key, initial, opening) {
  const [value, setValue] = useState(() => {
    const remembered = /** @type {T} */ (memory.has(key) ? memory.get(key) : initial);
    if (!opening) return remembered;
    const start = opening(remembered);
    memory.set(key, start);
    return start;
  });
  /** @param {T} next */
  const remember = (next) => {
    memory.set(key, next);
    setValue(next);
  };
  return [value, remember];
}
