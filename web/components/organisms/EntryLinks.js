// @ts-check
import { html } from '../../core/html.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { Heading } from '../atoms/Heading.js';

/**
 * @param {{ id: string, title: string, ids: string[], empty: string }} props
 */
function LinkGroup({ id, title, ids, empty }) {
  return html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${id}>
    <${Heading} level=${3} id=${id}>${title} (${ids.length})<//>
    ${ids.length ? html`<ul class="grid gap-1 p-0 list-none">${ids.map((target) => html`<li key=${target}><${EntryRef} id=${target} /></li>`)}</ul>` : html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${empty}</p>`}
  </section>`;
}

/**
 * The notes an entry links to and those that link to it, as the server's index resolves them.
 * @param {{ outgoing: string[], incoming: string[] }} props
 */
export function EntryLinks({ outgoing, incoming }) {
  return html`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
    <${LinkGroup} id="enlaces-salientes" title="Enlaza a" ids=${outgoing} empty="No enlaza a otras entradas." />
    <${LinkGroup} id="enlaces-entrantes" title="La enlazan" ids=${incoming} empty="Ninguna entrada la enlaza." />
  </div>`;
}
