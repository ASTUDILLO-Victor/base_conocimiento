// @ts-check
import { html } from '../../core/html.js';
import { similarMotives } from '../../core/new-entry.js';
import { EntryRef } from '../atoms/EntryRef.js';

/**
 * The entries the server found to be the same or very similar to what was sent, each with a link, so
 * the administrator can open one instead of creating another; with its project and why it looks alike (SC-2026-035).
 * @param {{ label: string, items: Array<{ id: string, titulo: string, proyecto?: string, motivos?: string[] }> }} props
 */
export function SimilarEntries({ label, items }) {
  if (!items.length) return null;
  return html`<div class="kb-stack kb-stack--tight">
    <p class="kb-field__label">${label}</p>
    <ul class="kb-ref-list">
      ${items.map((item) => {
        const why = similarMotives(item.motivos);
        return html`<li key=${item.id}><${EntryRef} id=${item.id} /> ${item.titulo}${why ? html` <span class="kb-muted">(${why})</span>` : null}</li>`;
      })}
    </ul>
  </div>`;
}
