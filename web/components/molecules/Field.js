// @ts-check
import { html } from '../../core/html.js';

/**
 * A labelled control with an optional hint and error. The control receives `describedBy` from the
 * caller: `${id}-hint` and `${id}-error` are the ids used here.
 * @param {{ id: string, label: string, hint?: string, error?: string, children: import('preact').ComponentChildren }} props
 */
export function Field({ id, label, hint, error, children }) {
  return html`<div class="kb-field">
    <label class="kb-field__label" for=${id}>${label}</label>
    ${children}
    ${hint ? html`<p id=${`${id}-hint`} class="kb-field__hint">${hint}</p>` : null}
    ${error ? html`<p id=${`${id}-error`} class="kb-field__error">${error}</p>` : null}
  </div>`;
}
