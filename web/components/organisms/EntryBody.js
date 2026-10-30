// @ts-check
import { html } from '../../core/html.js';

/**
 * The body of a note as it is written, in Markdown: as text, never as HTML.
 * @param {{ body: string, truncated: boolean }} props
 */
export function EntryBody({ body, truncated }) {
  return html`${truncated ? html`<p class="kb-banner kb-banner--warn">La nota es muy larga: aquí se ve el comienzo. Para leerla entera, ábrala en Obsidian.</p>` : null}
    <pre class="kb-body">${body}</pre>`;
}
