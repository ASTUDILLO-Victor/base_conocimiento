// @ts-check
import { html } from '../../core/html.js';

/**
 * The files edited on the server (in Obsidian) that git has not committed yet, by their path in the vault.
 * @param {{ files: string[] }} props
 */
export function UncommittedFiles({ files }) {
  return html`<ul class="grid gap-1 m-0 p-0 list-none">
    ${files.map((file) => html`<li key=${file}><code class="wrap-anywhere">${file}</code></li>`)}
  </ul>`;
}
