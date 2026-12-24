// @ts-check
import { html } from '../../core/html.js';
import { readingBody } from '../../core/reading.js';
import { Checkbox } from '../atoms/Checkbox.js';
import { Markdown } from '../molecules/Markdown.js';

/**
 * The body of a note (SC-2026-028): with its format, or as it is written with «Ver el texto original». The panel
 * reads the note whole; only a file over a million characters, edited by hand on the server, comes cut. With `title`
 * (SC-2026-039), the format leaves out the title that opens the note, already the page's, and gathers the sections
 * still empty in one line: «Sin completar: …».
 * @param {{
 *   body: string,
 *   title?: string,
 *   truncated: boolean,
 *   raw: boolean,
 *   onRaw: (raw: boolean) => void,
 *   known: string[],
 *   viewLink: (name: string) => string | undefined,
 * }} props `known`: the entries the note links to that exist, and the note itself.
 */
export function EntryBody({ body, title, truncated, raw, onRaw, known, viewLink }) {
  const reading = title === undefined ? { text: body, empty: [] } : readingBody(body, title);
  return html`${truncated ? html`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">La nota supera el millón de caracteres: aquí se ve el comienzo, y no se edita desde el panel.</p>` : null}
    <div class="flex justify-end"><${Checkbox} id="entrada-original" checked=${raw} onChange=${onRaw} label="Ver el texto original" /></div>
    ${
      raw
        ? html`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${body}</pre>`
        : html`${Markdown({ text: reading.text, known, viewLink })}${
            reading.empty.length
              ? html`<p class="mt-4 pt-2.5 border-dashed border-t border-linea text-nota text-suave [max-width:72ch]">Sin completar: ${reading.empty.join(', ')}.</p>`
              : null
          }`
    }`;
}
