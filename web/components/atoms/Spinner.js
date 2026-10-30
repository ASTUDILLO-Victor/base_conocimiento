// @ts-check
import { html } from '../../core/html.js';

/** @param {{ small?: boolean, label?: string }} props */
export function Spinner({ small = false, label = 'Cargando' }) {
  return html`<span class=${small ? 'kb-spinner kb-spinner--small' : 'kb-spinner'} role="status" aria-label=${label}></span>`;
}
