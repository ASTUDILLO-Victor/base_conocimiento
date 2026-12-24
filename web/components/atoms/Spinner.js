// @ts-check
import { html } from '../../core/html.js';

/**
 * What is loading. The label goes inside the status region as text, which screen readers read; on
 * screen only the wheel shows.
 * @param {{ small?: boolean, label?: string }} props
 */
export function Spinner({ small = false, label = 'Cargando' }) {
  return html`<span class=${small ? 'kb-spinner kb-spinner--small' : 'kb-spinner'} role="status"><span class="kb-visually-hidden">${label}</span></span>`;
}
