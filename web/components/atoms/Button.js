// @ts-check
import { html } from '../../core/html.js';
import { Spinner } from './Spinner.js';

/**
 * @param {{
 *   children?: import('preact').ComponentChildren,
 *   type?: 'button' | 'submit',
 *   variant?: 'primary' | 'secondary' | 'danger' | 'ghost',
 *   disabled?: boolean,
 *   busy?: boolean,
 *   onClick?: () => void,
 * }} props
 */
export function Button({ children, type = 'button', variant = 'primary', disabled = false, busy = false, onClick }) {
  return html`<button type=${type} class=${`kb-button kb-button--${variant}`} disabled=${disabled || busy} aria-busy=${busy ? 'true' : undefined} onClick=${onClick}>
    ${busy ? html`<${Spinner} small />` : null}${children}
  </button>`;
}
