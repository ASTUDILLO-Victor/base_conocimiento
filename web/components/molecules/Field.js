// @ts-check
import { html } from '../../core/html.js';

/**
 * A labelled control with an optional hint and error. The control receives `describedBy` from the
 * caller: `${id}-hint` and `${id}-error` are the ids used here. `wide` gives a long value more room in a
 * row of filters. The label is text, or text with a mark beside it (NewMark, SC-2026-042).
 * @param {{ id: string, label: import('preact').ComponentChildren, hint?: string, error?: string, wide?: boolean, children: import('preact').ComponentChildren }} props
 */
export function Field({ id, label, hint, error, wide = false, children }) {
  return html`<div class=${wide ? 'grid content-start gap-1 min-w-0 @min-[28rem]:group-[&]/filters:[grid-column:span_2_/_span_2]' : 'grid content-start gap-1 min-w-0'} data-campo>
    <label class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" for=${id}>${label}</label>
    ${children}
    ${hint ? html`<p id=${`${id}-hint`} class="wrap-anywhere text-nota text-tenue">${hint}</p>` : null}
    ${error ? html`<p id=${`${id}-error`} class="text-nota font-medium text-error animate-cae">${error}</p>` : null}
  </div>`;
}
