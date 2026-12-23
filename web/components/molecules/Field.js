// @ts-check
import { html } from '../../core/html.js';

/**
 * A labelled control with an optional hint and error. The control receives `describedBy` from the
 * caller: `${id}-hint` and `${id}-error` are the ids used here. `wide` gives a long value more room in a
 * row of filters.
 * @param {{ id: string, label: string, hint?: string, error?: string, wide?: boolean, children: import('preact').ComponentChildren }} props
 */
export function Field({ id, label, hint, error, wide = false, children }) {
  return html`<div class=${wide ? 'grid gap-1 @min-[34rem]:[grid-column:span_2]' : 'grid gap-1'}>
    <label class="text-sm font-semibold" for=${id}>${label}</label>
    ${children}
    ${hint ? html`<p id=${`${id}-hint`} class="m-0 wrap-anywhere text-ink-muted text-sm">${hint}</p>` : null}
    ${error ? html`<p id=${`${id}-error`} class="m-0 text-danger text-sm">${error}</p>` : null}
  </div>`;
}
