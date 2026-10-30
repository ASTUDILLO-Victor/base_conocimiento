// @ts-check
import { html } from '../../core/html.js';

/** @param {{ title: string, children?: import('preact').ComponentChildren }} props */
export function EmptyState({ title, children }) {
  return html`<div class="kb-empty">
    <p class="kb-empty__title">${title}</p>
    ${children ? html`<div class="kb-empty__text">${children}</div>` : null}
  </div>`;
}
