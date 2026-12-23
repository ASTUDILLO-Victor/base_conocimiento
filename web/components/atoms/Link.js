// @ts-check
import { PANEL_HREF, linkTo } from '../../core/router.js';
import { html } from '../../core/html.js';
import { buttonClass } from './Button.js';

/**
 * A link to a page of the panel (`to` is its path, such as `/usuarios/ana`). With `variant` it looks
 * like a button: for actions that only open a page. A text link takes the color of every link (styles/base.css).
 * @param {{ to: string, variant?: 'text' | 'primary' | 'secondary', children: import('preact').ComponentChildren }} props
 */
export function Link({ to, variant = 'text', children }) {
  return html`<a class=${variant === 'text' ? undefined : buttonClass(variant)} href=${PANEL_HREF} onClick=${linkTo(to)}>${children}</a>`;
}
