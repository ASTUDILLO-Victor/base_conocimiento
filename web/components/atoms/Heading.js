// @ts-check
import { html } from '../../core/html.js';

/**
 * A heading. `focusable` lets the page move the focus to it (when the controls that had the focus
 * disappear) without adding it to the tab order.
 * @param {{ level?: 1 | 2 | 3, id?: string, focusable?: boolean, children: import('preact').ComponentChildren }} props
 */
export function Heading({ level = 1, id, focusable = false, children }) {
  return html`<${`h${level}`} id=${id} class=${`kb-heading kb-heading--${level}`} tabindex=${focusable ? '-1' : undefined}>${children}<//>`;
}
