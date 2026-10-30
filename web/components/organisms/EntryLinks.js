// @ts-check
import { html } from '../../core/html.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { Heading } from '../atoms/Heading.js';

/**
 * @param {{ id: string, title: string, ids: string[], empty: string }} props
 */
function LinkGroup({ id, title, ids, empty }) {
  return html`<section class="kb-card kb-stack kb-stack--tight" aria-labelledby=${id}>
    <${Heading} level=${3} id=${id}>${title} (${ids.length})<//>
    ${ids.length ? html`<ul class="kb-ref-list">${ids.map((target) => html`<li key=${target}><${EntryRef} id=${target} /></li>`)}</ul>` : html`<p class="kb-muted">${empty}</p>`}
  </section>`;
}

/**
 * The notes an entry links to and those that link to it, as the server's index resolves them.
 * @param {{ outgoing: string[], incoming: string[] }} props
 */
export function EntryLinks({ outgoing, incoming }) {
  return html`<div class="kb-grid">
    <${LinkGroup} id="enlaces-salientes" title="Enlaza a" ids=${outgoing} empty="No enlaza a otras entradas." />
    <${LinkGroup} id="enlaces-entrantes" title="La enlazan" ids=${incoming} empty="Ninguna entrada la enlaza." />
  </div>`;
}
