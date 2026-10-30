// @ts-check
import { useEffect } from '../core/html.js';

const PRODUCT = 'Panel de administración';

/** Names the browser tab after the page on screen, which also helps to tell apart the history entries. @param {string} title */
export function useTitle(title) {
  useEffect(() => {
    document.title = `${title} · ${PRODUCT}`;
  }, [title]);
}
