// @ts-check
import { html } from '../../core/html.js';

/**
 * How much of something went out, such as a file on its way to the server: the browser's own bar,
 * which screen readers announce, with the figure as text next to it.
 * @param {{ id: string, label: string, value: number, max: number, text: string }} props
 */
export function ProgressBar({ id, label, value, max, text }) {
  return html`<div class="grid grid-cols-[1fr_max-content] items-center gap-x-3 gap-y-1">
    <label class="col-span-full text-sm font-semibold" for=${id}>${label}</label>
    <progress
      id=${id}
      class="h-1.5 w-full appearance-none overflow-hidden rounded-pill border-0 bg-sunken [&::-moz-progress-bar]:rounded-pill [&::-moz-progress-bar]:bg-action [&::-webkit-progress-bar]:rounded-pill [&::-webkit-progress-bar]:bg-sunken [&::-webkit-progress-value]:rounded-pill [&::-webkit-progress-value]:bg-action"
      value=${value} max=${max || 1}>${text}</progress>
    <span class="text-sm/5 text-ink-muted" aria-hidden="true">${text}</span>
  </div>`;
}
