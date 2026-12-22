// @ts-check
import { useEffect, useState } from './html.js';

/**
 * Routing without the address (SC-2026-043): the bar always shows the panel's own, `…/admin/`, whatever the page. The
 * page lives here, in memory, and in the browser's history (`history.state`: `kb`, the page, and `step`, its place in
 * the history), so that Back, Forward and F5 keep working; nothing of it, neither the page nor its filters nor an ID or
 * a user, reaches the address, the browser's history list, a capture or a shared screen. An address that comes with a
 * path after `#` (a link of before) is not opened: the panel starts at the home of the role.
 */

/** Where a session starts when the browser has no page of the panel to go back to: the login sends it to the home of the role. */
const START = '/login';

/** The page on screen. */
let current = START;

/** The place in the history of the step on screen: a Back the page holds is undone by moving back as many steps. */
let step = 0;

/** @type {(() => boolean) | null} */
let leaveGuard = null;

/** @type {Set<(path: string) => void>} */
const listeners = new Set();

/** The browser's history, when there is one: the tests load the panel's modules in Node, without it. */
function browserHistory() {
  return typeof history === 'undefined' ? undefined : history;
}

/** The panel's own address, without anything after `#`: what the bar always shows. */
function panelAddress() {
  return typeof location === 'undefined' ? '' : `${location.pathname}${location.search}`;
}

/** @param {unknown} state @returns {string | undefined} */
function pageOf(state) {
  const page = /** @type {{ kb?: unknown } | null} */ (state)?.kb;
  return typeof page === 'string' && page.startsWith('/') ? page : undefined;
}

/** @param {unknown} state @returns {number | undefined} */
function stepOf(state) {
  const place = /** @type {{ step?: unknown } | null} */ (state)?.step;
  return Number.isInteger(place) ? /** @type {number} */ (place) : undefined;
}

/** Writes the page on screen in the step of the history on screen. */
function keepStep() {
  browserHistory()?.replaceState({ kb: current, step }, '', panelAddress());
}

/**
 * On loading the panel: the page the browser kept for this step of its history (F5, or coming back to the panel with
 * Back), else the start; and the address without what came after `#`, so a link of before opens nothing.
 */
export function startFromHistory() {
  const state = browserHistory()?.state;
  current = pageOf(state) ?? START;
  step = stepOf(state) ?? 0;
  keepStep();
}

startFromHistory();

/** @returns {string} */
export function currentPath() {
  return current;
}

/** @param {string} path */
function show(path) {
  current = path;
  for (const listener of listeners) listener(path);
}

/**
 * Goes to `path`, as a new step of the history (Back returns), unless the page on screen holds something that would be
 * lost and the person stays. `replace` takes the place of the step on screen: a redirect, which Back must not repeat.
 * @param {string} path
 * @param {{ replace?: boolean }} [options]
 */
export function navigate(path, options = {}) {
  if (path === current) return;
  if (!mayLeave()) return;
  if (options.replace) browserHistory()?.replaceState({ kb: path, step }, '', panelAddress());
  else browserHistory()?.pushState({ kb: path, step: ++step }, '', panelAddress());
  show(path);
}

/**
 * Goes to `path` only while the panel still shows `from`: the answer to a form can arrive after the
 * administrator moved to another page, and it must not take them back.
 * @param {string} from
 * @param {string} path
 */
export function navigateFrom(from, path) {
  if (currentPath() === from) navigate(path);
}

/**
 * What every link of the panel writes in its `href` (SC-2026-043): the panel itself. A click goes to its page in this
 * tab (`linkTo`); Ctrl + click or the middle button open the panel, at its start, in another one.
 */
export const PANEL_HREF = './';

/**
 * The click of a link to the page `to`: it goes there in this tab, as `navigate` does. With a key held or another button,
 * the browser does what it does with a link, and opens the panel apart. Enter on a link is a click too.
 * @param {string} to
 */
export function linkTo(to) {
  return (/** @type {MouseEvent} */ event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to);
  };
}

/**
 * `path` with the values that are not empty as its query: `/documentos/nuevo?proyecto=ERP`.
 * @param {string} path
 * @param {Record<string, string | undefined>} values
 */
export function withQuery(path, values) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) if (value) query.set(key, value);
  const text = query.toString();
  return text ? `${path}?${text}` : path;
}

/**
 * Keeps `path` with `values` as its query in the step of the history on screen, without reloading nor adding a step:
 * the filters of a list, which Back and F5 bring back (SC-2026-027). The address does not change (SC-2026-043).
 * @param {string} path
 * @param {Record<string, string | undefined>} values
 */
export function replaceQuery(path, values) {
  current = withQuery(path, values);
  keepStep();
}

/**
 * The values of the query of `path`, if it has one.
 * @param {string} path
 * @returns {Record<string, string>}
 */
export function queryOf(path) {
  const start = path.indexOf('?');
  return start < 0 ? {} : Object.fromEntries(new URLSearchParams(path.slice(start + 1)));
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

/**
 * Follows the pages the panel goes to, with `navigate` and with the browser's Back and Forward, calling `onPage` with
 * each. Back or Forward from a page that holds something that would be lost asks first; staying undoes the move of the
 * browser, so the history stays as it was and the next Back goes one page back, not two. Answers how to stop following.
 * @param {(path: string) => void} onPage
 */
export function followHistory(onPage) {
  const onHistory = (/** @type {PopStateEvent} */ event) => {
    const next = pageOf(event.state) ?? START;
    const place = stepOf(event.state);
    if (next === current) {
      // The same page: the undoing of a move the page held, or a step of the history that showed it too.
      step = place ?? step;
      return;
    }
    if (!mayLeave()) {
      // Back to the step on screen, which asks nothing (it shows the same page); a step without its place shows it.
      if (place !== undefined && place !== step) browserHistory()?.go(step - place);
      else keepStep();
      return;
    }
    step = place ?? step;
    show(next);
  };
  listeners.add(onPage);
  addEventListener('popstate', onHistory);
  return () => {
    listeners.delete(onPage);
    removeEventListener('popstate', onHistory);
  };
}

/** The current path, kept up to date with `navigate` and with Back and Forward, unless the page on screen keeps it. */
export function useRoute() {
  const [path, setPath] = useState(currentPath);
  useEffect(() => followHistory(setPath), []);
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
