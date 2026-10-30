// @ts-check
import { useEffect, useState } from './html.js';

/**
 * @template T
 * @typedef {{ get: () => T, set: (update: Partial<T> | ((state: T) => Partial<T>)) => void, subscribe: (listener: () => void) => () => void }} Store
 */

/**
 * A minimal shared state: what several parts of the panel read (the session, the toasts). Data of a
 * single page stays in that page.
 * @template {object} T
 * @param {T} initial
 * @returns {Store<T>}
 */
export function createStore(initial) {
  let state = initial;
  /** @type {Set<() => void>} */
  const listeners = new Set();
  return {
    get: () => state,
    set(update) {
      state = { ...state, ...(typeof update === 'function' ? update(state) : update) };
      for (const listener of listeners) listener();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

/**
 * Reads a store from a component and renders it again when the store changes.
 * @template {object} T
 * @template S
 * @param {Store<T>} store
 * @param {(state: T) => S} select
 * @returns {S}
 */
export function useStore(store, select) {
  const [, setVersion] = useState(0);
  useEffect(() => store.subscribe(() => setVersion((version) => version + 1)), [store]);
  return select(store.get());
}
