// @ts-check
import { useEffect, useState } from '../core/html.js';
import { appStore } from '../core/state.js';

/** What the forms on screen hold, by key: in memory only, so reloading the panel forgets it. */
const drafts = new Map();

/**
 * The draft kept under `key`, or `initial` when there is none.
 * @template T
 * @param {string} key
 * @param {T} initial
 * @returns {T}
 */
export function draftOr(key, initial) {
  return drafts.has(key) ? drafts.get(key) : initial;
}

/** @param {string} key @param {unknown} value */
export function keepDraft(key, value) {
  drafts.set(key, value);
}

/**
 * A form left the screen: its draft goes with it, unless the session ended (a 401 takes the form away
 * without the person choosing to), and then it waits for them to sign in again.
 * @param {string} key
 */
export function leaveDraft(key) {
  if (appStore.get().session) drafts.delete(key);
}

/** Forgets every draft: on «Salir», or when another person signs in. */
export function discardDrafts() {
  drafts.clear();
}

/**
 * State of a form that survives the end of the session: after a 401 the login asks for the token
 * again and, signing in as the same person, the form is back with what was typed. Leaving the form in
 * any other way (saving, cancelling, going to another page) forgets it. Without a key it is plain
 * state: a form over data of the server, whose old draft would undo someone else's change.
 * @template T
 * @param {string | undefined} key
 * @param {T} initial
 * @returns {[T, import('preact/hooks').Dispatch<import('preact/hooks').StateUpdater<T>>]}
 */
export function useDraft(key, initial) {
  const [value, setValue] = useState(() => (key ? draftOr(key, initial) : initial));
  useEffect(() => {
    if (key) keepDraft(key, value);
  }, [key, value]);
  useEffect(
    () => () => {
      if (key) leaveDraft(key);
    },
    [key],
  );
  return [value, setValue];
}
