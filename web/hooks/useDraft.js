// @ts-check
import { useEffect, useState } from '../core/html.js';
import { appStore } from '../core/state.js';

/**
 * What the forms on screen hold, by key. Besides memory, they are kept in the tab's `sessionStorage`, apart for each
 * person, so a reload does not lose them (SC-2026-027); closing the tab, «Salir» or another person signing in forgets
 * them. Only what differs from the start of the form is kept there.
 */
const drafts = new Map();
const STORE = 'kb-borrador:';

/** Where `key` is kept for the person signed in, or undefined without a session. @param {string} key */
function storageName(key) {
  const user = appStore.get().session?.user.user;
  return user ? `${STORE}${user}|${key}` : undefined;
}

/** @param {string} key @returns {{ value: unknown } | undefined} */
function stored(key) {
  const name = storageName(key);
  if (!name) return undefined;
  try {
    const raw = sessionStorage.getItem(name);
    return raw === null ? undefined : { value: JSON.parse(raw) };
  } catch {
    return undefined;
  }
}

/** @param {string} key @param {unknown} value */
function store(key, value) {
  const name = storageName(key);
  if (!name) return;
  try {
    sessionStorage.setItem(name, JSON.stringify(value));
  } catch {
    // Without storage (a private window, or full) the draft lives in memory only, as before.
  }
}

/** @param {string} key */
function unstore(key) {
  const name = storageName(key);
  if (!name) return;
  try {
    sessionStorage.removeItem(name);
  } catch {
    // Nothing kept, nothing to remove.
  }
}

/** The names kept in the tab's storage that start with `prefix`. @param {string} prefix @returns {string[]} */
function storedNames(prefix) {
  try {
    return Object.keys(sessionStorage).filter((name) => name.startsWith(prefix));
  } catch {
    return [];
  }
}

/**
 * The draft kept under `key`, or `initial` when there is none.
 * @template T
 * @param {string} key
 * @param {T} initial
 * @returns {T}
 */
export function draftOr(key, initial) {
  if (drafts.has(key)) return drafts.get(key);
  const found = stored(key);
  return found ? /** @type {T} */ (found.value) : initial;
}

/** @param {string} key @param {unknown} value @param {unknown} [initial] What the form started with: not worth keeping. */
export function keepDraft(key, value, initial) {
  drafts.set(key, value);
  if (initial !== undefined && JSON.stringify(value) === JSON.stringify(initial)) unstore(key);
  else store(key, value);
}

/**
 * A form left the screen: its draft goes with it, unless the session ended (a 401 takes the form away
 * without the person choosing to), and then it waits for them to sign in again.
 * @param {string} key
 */
export function leaveDraft(key) {
  if (!appStore.get().session) return;
  drafts.delete(key);
  unstore(key);
}

/** Forgets every draft: on «Salir», or when another person signs in. */
export function discardDrafts() {
  drafts.clear();
  for (const name of storedNames(STORE)) {
    try {
      sessionStorage.removeItem(name);
    } catch {
      // Nothing to remove.
    }
  }
}

/**
 * The drafts of the person kept under keys that start with `prefix` and not with `current` (SC-2026-027): what was
 * typed over another version of an entry, which the page shows instead of losing it.
 * @param {string} prefix
 * @param {string} current
 * @returns {Array<{ key: string, value: unknown }>}
 */
export function draftsElsewhere(prefix, current) {
  const own = storageName(prefix);
  if (!own) return [];
  const base = own.slice(0, own.length - prefix.length);
  return storedNames(own)
    .map((name) => name.slice(base.length))
    .filter((key) => !key.startsWith(current))
    .flatMap((key) => {
      const found = stored(key);
      return found ? [{ key, value: found.value }] : [];
    });
}

/** Forgets the drafts of `keys`, here and in the tab's storage. @param {string[]} keys */
export function forgetDrafts(keys) {
  for (const key of keys) {
    drafts.delete(key);
    unstore(key);
  }
}

/**
 * State of a form that survives the end of the session and a reload of the page: after a 401 the login asks for the
 * token again and, signing in as the same person, the form is back with what was typed. Leaving the form in any other
 * way (saving, cancelling, going to another page) forgets it. Without a key it is plain state: a form over data of the
 * server, whose old draft would undo someone else's change.
 * @template T
 * @param {string | undefined} key
 * @param {T} initial
 * @returns {[T, import('preact/hooks').Dispatch<import('preact/hooks').StateUpdater<T>>]}
 */
export function useDraft(key, initial) {
  const [value, setValue] = useState(() => (key ? draftOr(key, initial) : initial));
  useEffect(() => {
    if (key) keepDraft(key, value, initial);
  }, [key, value]);
  useEffect(
    () => () => {
      if (key) leaveDraft(key);
    },
    [key],
  );
  return [value, setValue];
}
