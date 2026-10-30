// @ts-check
import { useEffect, useRef } from '../core/html.js';

/**
 * Focuses an element by id after the next render, once it is on the page: the field with the first
 * error, the title of a page whose buttons just disappeared. Focusing before the render would announce
 * the field without its error, or lose the focus with the removed button.
 * @returns {(id: string) => void}
 */
export function useFocusLater() {
  const pending = useRef(/** @type {string | null} */ (null));
  useEffect(() => {
    if (pending.current === null) return;
    document.getElementById(pending.current)?.focus();
    pending.current = null;
  });
  return (id) => {
    pending.current = id;
  };
}
