// @ts-check
import { PANEL_HREF, linkTo } from '../../core/router.js';
import { html } from '../../core/html.js';

/** An entry of the vault, by its ID: a link to its page. @param {{ id: string }} props */
export function EntryRef({ id }) {
  return html`<a class="kb-ref" href=${PANEL_HREF} onClick=${linkTo(`/entradas/${id}`)}><code>${id}</code></a>`;
}
