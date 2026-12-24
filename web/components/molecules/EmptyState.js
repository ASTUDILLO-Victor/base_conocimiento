// @ts-check
import { html } from '../../core/html.js';
import { EmptyArt } from './Illustrations.js';

/** What a list shows without anything: a drawing, what is missing and what to do. @param {{ title: string, children?: import('preact').ComponentChildren }} props */
export function EmptyState({ title, children }) {
  return html`<div class="kb-empty"><${EmptyArt} />
    <p class="kb-empty__title">${title}</p>
    ${children ? html`<div class="kb-empty__text">${children}</div>` : null}
  </div>`;
}
