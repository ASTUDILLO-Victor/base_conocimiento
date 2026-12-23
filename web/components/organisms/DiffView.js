// @ts-check
import { html } from '../../core/html.js';
import { EmptyState } from '../molecules/EmptyState.js';

/** A line of the change: what was added on green, what was taken out on red, the place of each piece in blue. */
const LINE_BOX = 'block px-4 whitespace-pre-wrap';
const LINE = {
  same: LINE_BOX,
  meta: `${LINE_BOX} text-ink-muted`,
  hunk: `${LINE_BOX} bg-action-tint text-action`,
  add: `${LINE_BOX} bg-ok-tint`,
  del: `${LINE_BOX} bg-danger-tint`,
};

/** @typedef {'meta' | 'hunk' | 'add' | 'del' | 'same'} DiffLineKind */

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
  return html`<figure class="grid gap-2 m-0">
    <figcaption class="font-semibold">${title}</figcaption>
    ${truncated ? html`<p class="py-3 px-4 rounded-control border border-warn bg-warn-tint [&_p]:m-0">El cambio es muy grande: se muestra solo el comienzo.</p>` : null}
    ${
      diff.trim()
        ? html`<pre class="m-0 py-2 px-0 overflow-x-auto border border-line rounded-control bg-surface font-mono text-(length:--kb-size-sm)">${diffLines(diff).map((line, index) => html`<span key=${index} class=${LINE[line.kind]}>${line.text || ' '}</span>`)}</pre>`
        : html`<${EmptyState} title="No hay diferencias en esta nota entre esas versiones." />`
    }
  </figure>`;
}
