// @ts-check
import { html } from '../../core/html.js';

/**
 * A button. While `busy` it shows that it is working and ignores clicks, but it is not disabled: a
 * disabled button drops the focus to the page. The forms ignore a second Enter meanwhile.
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
  const wait = (/** @type {Event} */ event) => event.preventDefault();
  return html`<button
    type=${type}
    class=${`kb-button kb-button--${variant}`}
    disabled=${disabled}
    aria-disabled=${busy ? 'true' : undefined}
    aria-busy=${busy ? 'true' : undefined}
    onClick=${busy ? wait : onClick}
  >
    ${busy ? html`<span class="kb-spinner kb-spinner--small" aria-hidden="true"></span>` : null}${children}
  </button>`;
}
