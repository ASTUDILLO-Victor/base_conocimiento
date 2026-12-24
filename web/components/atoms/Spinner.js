// @ts-check
import { html } from '../../core/html.js';

/**
 * What is loading. The label goes inside the status region as text, which screen readers read; on
 * screen only the wheel shows.
 * @param {{ small?: boolean, label?: string }} props
 */
export function Spinner({ small = false, label = 'Cargando' }) {
  return html`<span class=${small ? 'inline-block max-w-2xl w-3.5 h-3.5 border-2 rounded-full border-current border-r-transparent [background:none] [background-repeat:no-repeat] [background-image:none] animate-[gira_0.7s_linear_infinite] group-[&]/center:w-72' : 'block h-28 w-full max-w-2xl rounded-lg [background:linear-gradient(var(--linea)_0_0)_0_0_/_38%_14px,_linear-gradient(var(--linea)_0_0)_0_34px_/_100%_12px,_linear-gradient(var(--linea)_0_0)_0_60px_/_92%_12px,_linear-gradient(var(--linea)_0_0)_0_86px_/_74%_12px] animate-[brillo_1.3s_ease-in-out_infinite] [background-repeat:no-repeat] group-[&]/center:w-72'} role="status"><span class="sr-only">${label}</span></span>`;
}
