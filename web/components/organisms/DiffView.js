// @ts-check
import { html } from '../../core/html.js';
import { EmptyState } from '../molecules/EmptyState.js';

/** @typedef {'meta' | 'hunk' | 'add' | 'del' | 'same'} DiffLineKind */

/** The classes of each kind of line. @type {Record<DiffLineKind, string>} */
const LINES = {
  meta: 'block px-3.5 whitespace-pre-wrap text-suave',
  hunk: 'block px-3.5 bg-accion-tenue whitespace-pre-wrap text-accion-2',
  add: 'block px-3.5 bg-ok-tenue whitespace-pre-wrap',
  del: 'block px-3.5 bg-error-tenue whitespace-pre-wrap',
  same: 'block px-3.5 whitespace-pre-wrap',
};

/**
 * The lines of a unified diff and how each reads: the headers before the first block, the start of each
 * block (`@@`), and in a block, added (`+`), removed (`-`) or unchanged. Inside a block a removed line
 * may start with `---` (a SQL comment), so the sign is read by where the line is, not by its text.
 * @param {string} diff
 * @returns {Array<{ text: string, kind: DiffLineKind }>}
 */
export function diffLines(diff) {
  let inBlock = false;
  return diff
    .replace(/\n$/, '')
    .split('\n')
    .map((text) => {
      /** @type {DiffLineKind} */
      let kind = 'same';
      if (text.startsWith('@@')) {
        inBlock = true;
        kind = 'hunk';
      } else if (!inBlock || text.startsWith('diff ')) {
        inBlock = false;
        kind = 'meta';
      } else if (text.startsWith('+')) kind = 'add';
      else if (text.startsWith('-')) kind = 'del';
      return { text, kind };
    });
}

/**
 * The changes of a note between two versions, as git shows them: `+` added, `-` removed. Each line
 * keeps its sign, which screen readers read; the colour only helps the eye.
 * @param {{ title: string, diff: string, truncated: boolean }} props
 */
export function DiffView({ title, diff, truncated }) {
  return html`<figure class="grid gap-1.5 m-0">
    <figcaption class="font-semibold">${title}</figcaption>
    ${truncated ? html`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">El cambio es muy grande: se muestra solo el comienzo.</p>` : null}
    ${
      diff.trim()
        ? html`<pre class="m-0 py-1.5 overflow-x-auto border rounded-lg border-linea bg-superficie text-nota font-mono">${diffLines(diff).map((line, index) => html`<span key=${index} class=${LINES[line.kind]}>${line.text || ' '}</span>`)}</pre>`
        : html`<${EmptyState} title="No hay diferencias en esta nota entre esas versiones." />`
    }
  </figure>`;
}
