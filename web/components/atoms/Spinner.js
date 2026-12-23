// @ts-check
import { html } from '../../core/html.js';

/** The wheel, in its two sizes (the small one goes inside a button); with reduced motion it turns slower. */
export const SPINNER = {
  md: 'inline-block size-8 animate-spinner rounded-[50%] border-3 border-line border-t-action motion-reduce:[animation-duration:3s]',
  sm: 'inline-block size-4 animate-spinner rounded-[50%] border-2 border-line border-t-action motion-reduce:[animation-duration:3s]',
};

/**
 * What is loading. The label goes inside the status region as text, which screen readers read; on
 * screen only the wheel shows.
 * @param {{ small?: boolean, label?: string }} props
 */
export function Spinner({ small = false, label = 'Cargando' }) {
  return html`<span class=${small ? SPINNER.sm : SPINNER.md} role="status"><span class="sr-only">${label}</span></span>`;
}
