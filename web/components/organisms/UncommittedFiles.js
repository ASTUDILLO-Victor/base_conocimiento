// @ts-check
import { html } from '../../core/html.js';

/**
 * The files edited on the server (in Obsidian) that git has not committed yet, by their path in the vault.
 * @param {{ files: string[] }} props
 */
export function UncommittedFiles({ files }) {
  return html`<ul class="kb-ref-list">
    ${files.map((file) => html`<li key=${file}><code class="kb-path">${file}</code></li>`)}
  </ul>`;
}
