// @ts-check
import { useEffect } from '../core/html.js';
import { setLeaveGuard } from '../core/router.js';

/**
 * While `active`, leaving the page asks `question` first: a link of the panel, going back, «Salir»,
 * reloading or closing the tab (the browser asks with its own words). Returns `release`, for the page's
 * own way out, which does not ask.
 * @param {boolean} active
 * @param {string} question
 * @returns {() => void}
 */
export function useLeaveGuard(active, question) {
  useEffect(() => {
    if (!active) return undefined;
    const holdTab = (/** @type {BeforeUnloadEvent} */ event) => event.preventDefault();
    setLeaveGuard(() => window.confirm(question));
    addEventListener('beforeunload', holdTab);
    return () => {
      setLeaveGuard(null);
      removeEventListener('beforeunload', holdTab);
    };
  }, [active, question]);
  return () => setLeaveGuard(null);
}
