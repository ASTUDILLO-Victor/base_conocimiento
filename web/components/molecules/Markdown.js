// @ts-check
import { PANEL_HREF, linkTo } from '../../core/router.js';
import { html } from '../../core/html.js';
import { parseMarkdown } from '../../core/markdown.js';

/**
 * @typedef {import('../../core/markdown.js').Block} Block
 * @typedef {import('../../core/markdown.js').Inline} Inline
 * @typedef {{ exists: Set<string> | undefined, viewLink: (name: string) => string | undefined }} Context
 * @typedef {import('preact').ComponentChildren} Children
 */

/** The last text converted: the page draws again on every change of state, and a long note is converted once. */
let last = { text: '', blocks: /** @type {Block[]} */ ([]) };

/** @param {string} text */
function blocksOf(text) {
  if (text !== last.text) last = { text, blocks: parseMarkdown(text) };
  return last.blocks;
}

/** @param {Inline[]} parts @param {Context} context @returns {Children[]} */
function inline(parts, context) {
  return parts.map((part, index) => {
    switch (part.kind) {
      case 'text':
        return part.text;
      case 'code':
        return html`<code key=${index}>${part.text}</code>`;
      case 'strong':
        return html`<strong key=${index}>${inline(part.children, context)}</strong>`;
      case 'em':
        return html`<em key=${index}>${inline(part.children, context)}</em>`;
      case 'del':
        return html`<del key=${index}>${inline(part.children, context)}</del>`;
      case 'break':
        return html`<br key=${index} />`;
      case 'link':
        return html`<a key=${index} class="text-action hover:text-action-strong" href=${part.href} target="_blank" rel="noopener noreferrer">${inline(part.children, context)}</a>`;
      case 'entry':
        if (!part.id) return part.label;
        return !context.exists || context.exists.has(part.id)
          ? html`<a key=${index} class="text-action hover:text-action-strong" href=${PANEL_HREF} onClick=${linkTo(`/entradas/${part.id}`)}>${part.label}</a>`
          : html`<span key=${index} class="text-danger underline decoration-wavy cursor-help" title=${`No hay una entrada ${part.id}`}>${part.label}<span class="sr-only"> (enlace roto)</span></span>`;
      default:
        return null;
    }
  });
}

/**
 * A list item: a single paragraph shows as its text, without the space of a paragraph, as in a compact list.
 * @param {Block[]} blocks @param {Context} context
 * @returns {Children[]}
 */
function item(blocks, context) {
  const paragraphs = blocks.filter((block) => block.kind === 'paragraph').length;
  return blocks.map((block, index) => (block.kind === 'paragraph' && paragraphs === 1 ? inline(block.children, context) : node(block, index, context)));
}

/** Where the text of a column of a table goes, as its line of dashes says; to the left when it says nothing. */
const ALIGN = { left: 'text-left', center: 'text-center', right: 'text-right' };
/** @param {import('../../core/markdown.js').Align} align */
const alignClass = (align) => (align ? ALIGN[align] : ALIGN.left);

/** @param {Block} block @param {number} index @param {Context} context @returns {Children} */
function node(block, index, context) {
  switch (block.kind) {
    case 'heading': {
      // The page has its title: the headings of the note go one level under it.
      const tag = `h${Math.min(6, block.level + 1)}`;
      return html`<${tag} key=${index} class="mt-2">${inline(block.children, context)}<//>`;
    }
    case 'paragraph':
      return html`<p key=${index}>${inline(block.children, context)}</p>`;
    case 'code':
      return html`<pre key=${index} class="py-3 px-4 overflow-x-auto border border-line rounded-control bg-sunken [&_code]:p-0 [&_code]:[background:none] [&_code]:text-(length:--kb-size-sm) [&_code]:whitespace-pre"><code>${block.text}</code></pre>`;
    case 'view': {
      const to = context.viewLink(block.name);
      const name = block.name || 'sin nombre';
      return html`<p key=${index} class="py-3 px-4 rounded-control bg-action-tint">
        ${
          to
            ? html`Vista de Obsidian «${name}»: <a class="text-action hover:text-action-strong" href=${PANEL_HREF} onClick=${linkTo(to)}>ver la lista en el panel</a>`
            : `Vista de Obsidian «${name}», que el panel no reproduce: «Ver el texto original» muestra cómo está escrita.`
        }
      </p>`;
    }
    case 'quote':
      return html`<blockquote key=${index} class="grid gap-2 pl-4 border-l-3 border-l-line text-ink-muted [:where(&>*)]:m-0">${block.children.map((child, at) => node(child, at, context))}</blockquote>`;
    case 'list': {
      const items = block.items.map((blocks, at) => html`<li key=${at}>${item(blocks, context)}</li>`);
      return block.ordered ? html`<ol key=${index} start=${block.start}>${items}</ol>` : html`<ul key=${index}>${items}</ul>`;
    }
    case 'table':
      return html`<div key=${index} class="overflow-x-auto border border-line rounded-control">
        <table class="w-full border-collapse text-md [:where(&)_td]:h-row [:where(&)_th]:p-3 [:where(&)_td]:p-3 [:where(&)_th]:py-2 [:where(&)_th]:border-b [:where(&)_th]:border-b-line [:where(&)_td]:border-b [:where(&)_td]:border-b-line [:where(&)_tbody_tr:last-child_td]:border-b-0 [:where(&)_th]:bg-sunken [:where(&)_tbody_tr:hover]:bg-page [:where(&)_th]:text-ink-muted [:where(&)_th]:text-(length:--kb-size-sm) [:where(&)_th]:leading-(--kb-leading-caption) [:where(&)_th]:font-semibold [:where(&)_th]:whitespace-nowrap [:where(&)_th]:align-middle [:where(&)_td]:align-middle">
          <thead>
            <tr>${block.head.map((cell, column) => html`<th key=${column} class=${alignClass(block.align[column] ?? '')}>${inline(cell, context)}</th>`)}</tr>
          </thead>
          <tbody>
            ${block.rows.map(
              (row, at) =>
                html`<tr key=${at}>${row.map((cell, column) => html`<td key=${column} class=${alignClass(block.align[column] ?? '')}>${inline(cell, context)}</td>`)}</tr>`,
            )}
          </tbody>
        </table>
      </div>`;
    case 'rule':
      return html`<hr key=${index} />`;
  }
}

/**
 * A text in Markdown with its format (SC-2026-028), as nodes: never as HTML, so what a note carries shows as text.
 * A link to the web opens in another tab without referrer; a wikilink goes to its entry, or shows as broken when the
 * entry does not exist; an Obsidian view links to the same list in the panel when `viewLink` knows it.
 * @param {{ text: string, known?: string[], viewLink?: (name: string) => string | undefined }} props
 *   `known`: the entries the text may link to that exist (the note's `links.out`, and the note itself). Without it
 *   (a proposal, whose block the server does not index, or the preview of what is being typed), no link shows as
 *   broken.
 */
export function Markdown({ text, known, viewLink = () => undefined }) {
  /** @type {Context} */
  const context = { exists: known ? new Set(known) : undefined, viewLink };
  return html`<div class="grid gap-3 max-w-measure wrap-anywhere leading-[1.6] [&_ul]:grid [&_ul]:gap-1 [&_ol]:grid [&_ol]:gap-1 [&_hr]:w-full [:where(&>*)]:m-0 [&_ul]:m-0 [&_ul]:pl-6 [&_ol]:m-0 [&_ol]:pl-6 [&_ul]:list-disc [&_ol]:list-decimal [&_:is(ul,ol)_ul]:list-[circle] [&_:is(ul,ol)_:is(ul,ol)_ul]:list-[square] [&_h2]:text-[1.5em] [&_h3]:text-[1.17em] [&_h5]:text-[0.83em] [&_h6]:text-[0.67em] [&_:is(h2,h3,h4,h5,h6)]:font-bold [&_code]:py-0 [&_code]:px-1 [&_code]:rounded-badge [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-t-line [&_code]:bg-sunken [&_code]:font-mono [&_code]:text-[0.92em]">${blocksOf(text).map((block, index) => node(block, index, context))}</div>`;
}
