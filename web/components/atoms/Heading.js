// @ts-check
import { html } from '../../core/html.js';

/** The classes of each level. */
const LEVELS = {
  1: 'mt-0 mb-3 text-grande font-titulo [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0 group-[&]/page-header-portada:leading-9 group-[&]/page-header-portada:text-[1.75rem]',
  2: 'mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0',
  3: 'mt-0 mb-3 text-cuerpo font-semibold [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0',
};

/**
 * A heading. `focusable` lets the page move the focus to it (when the controls that had the focus
 * disappear) without adding it to the tab order.
 * @param {{ level?: 1 | 2 | 3, id?: string, focusable?: boolean, children: import('preact').ComponentChildren }} props
 */
export function Heading({ level = 1, id, focusable = false, children }) {
  return html`<${`h${level}`} id=${id} class=${LEVELS[level]} tabindex=${focusable ? '-1' : undefined}>${children}<//>`;
}
