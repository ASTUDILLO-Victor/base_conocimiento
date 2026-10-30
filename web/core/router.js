// @ts-check
import { useEffect, useState } from './html.js';

/** Routing by the hash of the URL (`#/usuarios/ana`): the server always serves the same page. */

/** @type {(() => boolean) | null} */
let leaveGuard = null;

/** @returns {string} */
export function currentPath() {
  return decodeURI(location.hash.replace(/^#/, '')) || '/';
}

/** @param {string} path */
export function navigate(path) {
  location.hash = path;
}

/**
 * Makes leaving the page on screen ask first, while it holds something that would be lost (a token
 * shown once). The guard answers whether to leave; null removes it.
 * @param {(() => boolean) | null} guard
 */
export function setLeaveGuard(guard) {
  leaveGuard = guard;
}

/** Whether the administrator may leave the page on screen; the page may ask first. */
export function mayLeave() {
  return leaveGuard === null || leaveGuard();
}

/** The current path, kept up to date with the browser unless the page on screen keeps it. */
export function useRoute() {
  const [path, setPath] = useState(currentPath);
  useEffect(() => {
    let shown = location.hash;
    const update = () => {
      if (location.hash === shown) return;
      if (!mayLeave()) {
        // Back to the address on screen, without another entry in the history.
        history.replaceState(null, '', shown || '#/');
        return;
      }
      shown = location.hash;
      setPath(currentPath());
    };
    addEventListener('hashchange', update);
    return () => removeEventListener('hashchange', update);
  }, []);
  return path;
}

/**
 * The parameters of `path` if it matches `pattern` (`/usuarios/:user`), or undefined.
 * @param {string} pattern
 * @param {string} path
 * @returns {Record<string, string> | undefined}
 */
export function match(pattern, path) {
  const expected = pattern.split('/').filter(Boolean);
  const actual = path.split('?')[0]?.split('/').filter(Boolean) ?? [];
  if (expected.length !== actual.length) return undefined;
  /** @type {Record<string, string>} */
  const params = {};
  for (const [index, part] of expected.entries()) {
    const value = actual[index] ?? '';
    if (part.startsWith(':')) params[part.slice(1)] = value;
    else if (part !== value) return undefined;
  }
  return params;
}
