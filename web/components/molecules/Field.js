// @ts-check
import { html } from '../../core/html.js';

/**
 * A labelled control with an optional hint and error. The control receives `describedBy` from the
 * caller: `${id}-hint` and `${id}-error` are the ids used here. `wide` gives a long value more room in a
 * row of filters. The label is text, or text with a mark beside it (NewMark, SC-2026-042).
 * @param {{ id: string, label: import('preact').ComponentChildren, hint?: string, error?: string, wide?: boolean, children: import('preact').ComponentChildren }} props
 */
export function Field({ id, label, hint, error, wide = false, children }) {
  return html`<div class=${wide ? 'kb-field kb-field--wide' : 'kb-field'}>
    <label class="kb-field__label" for=${id}>${label}</label>
    ${children}
    ${hint ? html`<p id=${`${id}-hint`} class="kb-field__hint">${hint}</p>` : null}
    ${error ? html`<p id=${`${id}-error`} class="kb-field__error">${error}</p>` : null}
  </div>`;
}
