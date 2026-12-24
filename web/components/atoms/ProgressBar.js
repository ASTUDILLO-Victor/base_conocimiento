// @ts-check
import { html } from '../../core/html.js';

/**
 * How much of something went out, such as a file on its way to the server: the browser's own bar,
 * which screen readers announce, with the figure as text next to it.
 * @param {{ id: string, label: string, value: number, max: number, text: string }} props
 */
export function ProgressBar({ id, label, value, max, text }) {
  return html`<div class="kb-progress">
    <label class="kb-field__label" for=${id}>${label}</label>
    <progress id=${id} class="kb-progress__bar" value=${value} max=${max || 1}>${text}</progress>
    <span class="kb-progress__text" aria-hidden="true">${text}</span>
  </div>`;
}
