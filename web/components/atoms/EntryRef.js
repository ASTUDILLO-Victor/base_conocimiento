// @ts-check
import { html } from '../../core/html.js';

/** An entry of the vault, by its ID: a link to its page. @param {{ id: string }} props */
export function EntryRef({ id }) {
  return html`<a class="kb-ref" href=${`#/entradas/${id}`}><code>${id}</code></a>`;
}
