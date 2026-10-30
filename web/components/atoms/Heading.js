// @ts-check
import { html } from '../../core/html.js';

/** @param {{ level?: 1 | 2 | 3, children: import('preact').ComponentChildren }} props */
export function Heading({ level = 1, children }) {
  return html`<${`h${level}`} class=${`kb-heading kb-heading--${level}`}>${children}<//>`;
}
