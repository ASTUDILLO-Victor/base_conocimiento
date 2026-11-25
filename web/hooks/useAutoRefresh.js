// @ts-check
import { useEffect } from '../core/html.js';

/**
 * Calls `reload` every `ms` while `active` and the tab is on screen, and stops as soon as `active` turns
 * false: a page that waits for work in course asks again on its own only while there is some.
 * @param {boolean} active
 * @param {() => void} reload
 * @param {number} ms
 */
export function useAutoRefresh(active, reload, ms) {
  useEffect(() => {
    if (!active) return undefined;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') reload();
    }, ms);
    return () => clearInterval(timer);
  }, [active, reload, ms]);
}
