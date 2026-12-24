// @ts-check
import { html } from '../../core/html.js';
import { EmptyArt } from './Illustrations.js';

/** What a list shows without anything: a drawing, what is missing and what to do. @param {{ title: string, children?: import('preact').ComponentChildren }} props */
export function EmptyState({ title, children }) {
  return html`<div class="px-5 py-6 border-dashed border rounded-xl border-control/40 bg-superficie text-center text-suave [&>svg]:mx-auto [&>svg]:mb-2 group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60"><${EmptyArt} />
    <p class="font-semibold text-tinta">${title}</p>
    ${children ? html`<div class="mt-1.5">${children}</div>` : null}
  </div>`;
}
