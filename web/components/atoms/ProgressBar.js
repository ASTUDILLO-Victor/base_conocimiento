// @ts-check
import { html } from '../../core/html.js';

/**
 * How much of something went out, such as a file on its way to the server: the browser's own bar,
 * which screen readers announce, with the figure as text next to it.
 * @param {{ id: string, label: string, value: number, max: number, text: string }} props
 */
export function ProgressBar({ id, label, value, max, text }) {
  return html`<div class="group/progress grid items-center gap-x-3 gap-y-1 [grid-template-columns:1fr_max-content]">
    <label class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" for=${id}>${label}</label>
    <progress id=${id} class="h-1.5 w-full overflow-hidden border-0 rounded-full bg-hundido appearance-none [&::-webkit-progress-value]:rounded-full [&::-moz-progress-bar]:bg-accion [&::-webkit-progress-bar]:bg-hundido [&::-webkit-progress-value]:bg-accion" value=${value} max=${max || 1}>${text}</progress>
    <span class="text-nota text-suave" aria-hidden="true">${text}</span>
  </div>`;
}
