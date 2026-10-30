// @ts-check
import { useState } from '../core/html.js';

/** What the pages remember while the tab is open, by key. */
const memory = new Map();

/**
 * State that outlives its page while the tab is open: the filters of a list are there again when the
 * administrator comes back from one of its entries. Reloading the panel forgets them.
 * @template T
 * @param {string} key
 * @param {T} initial
 * @returns {[T, (value: T) => void]}
 */
export function useRemembered(key, initial) {
  const [value, setValue] = useState(() => /** @type {T} */ (memory.has(key) ? memory.get(key) : initial));
  /** @param {T} next */
  const remember = (next) => {
    memory.set(key, next);
    setValue(next);
  };
  return [value, remember];
}
