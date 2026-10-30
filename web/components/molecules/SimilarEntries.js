// @ts-check
import { html } from '../../core/html.js';
import { EntryRef } from '../atoms/EntryRef.js';

/**
 * The entries the server found to be the same or very similar to what was sent, each with a link, so
 * the administrator can open one instead of creating another.
 * @param {{ label: string, items: Array<{ id: string, titulo: string }> }} props
 */
export function SimilarEntries({ label, items }) {
  if (!items.length) return null;
  return html`<div class="kb-stack kb-stack--tight">
    <p class="kb-field__label">${label}</p>
    <ul class="kb-ref-list">
      ${items.map((item) => html`<li key=${item.id}><${EntryRef} id=${item.id} /> ${item.titulo}</li>`)}
    </ul>
  </div>`;
}
