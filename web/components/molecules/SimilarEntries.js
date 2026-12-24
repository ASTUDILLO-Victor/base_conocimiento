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
  return html`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${label}</p>
    <ul class="grid gap-1 p-0 list-none">
      ${items.map((item) => {
        const why = similarMotives(item.motivos);
        return html`<li key=${item.id}><${EntryRef} id=${item.id} /> ${item.titulo}${why ? html` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${why})</span>` : null}</li>`;
      })}
    </ul>
  </div>`;
}
