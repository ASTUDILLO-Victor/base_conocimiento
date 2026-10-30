// @ts-check
import { html } from '../../core/html.js';

/** An entry of the vault, by its ID. @param {{ id: string }} props */
export function EntryRef({ id }) {
  return html`<code class="kb-ref">${id}</code>`;
}
