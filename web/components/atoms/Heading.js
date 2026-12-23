// @ts-check
import { html } from '../../core/html.js';

/** The type of each level; on a narrow screen the title of a page is smaller. */
const LEVELS = {
  1: 'text-title-page font-[650] tracking-title max-[36rem]:text-xl',
  2: 'text-lg font-semibold',
  3: 'text-title-3 font-semibold',
};

/**
 * A heading. `focusable` lets the page move the focus to it (when the controls that had the focus
 * disappear) without adding it to the tab order. It has no margin of its own: where it goes decides the space around
 * it, with `class` (such as `mb-4`) when what holds it does not.
 * @param {{ level?: 1 | 2 | 3, id?: string, focusable?: boolean, class?: string, children: import('preact').ComponentChildren }} props
 */
export function Heading({ level = 1, id, focusable = false, class: space, children }) {
  return html`<${`h${level}`} id=${id} class=${space ? `m-0 ${LEVELS[level]} ${space}` : `m-0 ${LEVELS[level]}`} tabindex=${focusable ? '-1' : undefined}
    >${children}<//
  >`;
}
