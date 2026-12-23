// @ts-check
import { html } from '../../core/html.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { Heading } from '../atoms/Heading.js';

/**
 * @param {{ id: string, title: string, ids: string[], empty: string }} props
 */
function LinkGroup({ id, title, ids, empty }) {
  return html`<section class="grid gap-3 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0" aria-labelledby=${id}>
    <${Heading} level=${3} id=${id}>${title} (${ids.length})<//>
    ${ids.length ? html`<ul class="grid gap-1 m-0 p-0 list-none">${ids.map((target) => html`<li key=${target}><${EntryRef} id=${target} /></li>`)}</ul>` : html`<p class="text-ink-muted">${empty}</p>`}
  </section>`;
}

/**
 * The notes an entry links to and those that link to it, as the server's index resolves them.
 * @param {{ outgoing: string[], incoming: string[] }} props
 */
export function EntryLinks({ outgoing, incoming }) {
  return html`<div class="items-start grid gap-6 grid-cols-[repeat(auto-fit,minmax(min(22rem,100%),1fr))]">
    <${LinkGroup} id="enlaces-salientes" title="Enlaza a" ids=${outgoing} empty="No enlaza a otras entradas." />
    <${LinkGroup} id="enlaces-entrantes" title="La enlazan" ids=${incoming} empty="Ninguna entrada la enlaza." />
  </div>`;
}
