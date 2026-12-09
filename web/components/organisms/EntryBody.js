// @ts-check
import { html } from '../../core/html.js';
import { Checkbox } from '../atoms/Checkbox.js';
import { Markdown } from '../molecules/Markdown.js';

/**
 * The body of a note (SC-2026-028): with its format, or as it is written with «Ver el texto original». The panel
 * reads the note whole; only a file over a million characters, edited by hand on the server, comes cut.
 * @param {{
 *   body: string,
 *   truncated: boolean,
 *   raw: boolean,
 *   onRaw: (raw: boolean) => void,
 *   known: string[],
 *   viewLink: (name: string) => string | undefined,
 * }} props `known`: the entries the note links to that exist, and the note itself.
 */
export function EntryBody({ body, truncated, raw, onRaw, known, viewLink }) {
  return html`${truncated ? html`<p class="kb-banner kb-banner--warn">La nota supera el millón de caracteres: aquí se ve el comienzo, y no se edita desde el panel.</p>` : null}
    <div class="kb-body-toggle"><${Checkbox} id="entrada-original" checked=${raw} onChange=${onRaw} label="Ver el texto original" /></div>
    ${raw ? html`<pre class="kb-body">${body}</pre>` : Markdown({ text: body, known, viewLink })}`;
}
