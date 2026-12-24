// @ts-check
import { cloneElement, html, toChildArray } from '../../core/html.js';

/**
 * What a control says of itself next to what its field adds (SC-2026-042, step F): an error makes it invalid, and the
 * hint and the error describe it, besides what the caller already gave it. The ids are `${id}-hint` and `${id}-error`.
 * @param {string} id
 * @param {{ hint?: string, error?: string }} field
 * @param {{ invalid?: boolean, describedBy?: string }} own
 * @returns {{ invalid: boolean, describedBy: string | undefined }}
 */
export function controlProps(id, field, own) {
  const ids = [...(own.describedBy ?? '').split(' '), field.hint ? `${id}-hint` : '', field.error ? `${id}-error` : ''].filter(Boolean);
  return { invalid: Boolean(own.invalid || field.error), describedBy: [...new Set(ids)].join(' ') || undefined };
}

/**
 * A labelled control with an optional hint and error. The control is the child with the field's `id`: it gets
 * `invalid` with an error and `describedBy` with the hint and the error, so a screen reader says them with the control
 * whatever the caller passed (SC-2026-042, step F). `wide` gives a long value more room in a row of filters. The label
 * is text, or text with a mark beside it (NewMark, SC-2026-042).
 * @param {{ id: string, label: import('preact').ComponentChildren, hint?: string, error?: string, wide?: boolean, children: import('preact').ComponentChildren }} props
 */
export function Field({ id, label, hint, error, wide = false, children }) {
  // Only a component of the panel takes `invalid` and `describedBy`; an element of the page would get them as attributes.
  const controls = toChildArray(children).map((child) =>
    typeof child === 'object' && typeof child.type === 'function' && /** @type {{ id?: unknown }} */ (child.props).id === id
      ? cloneElement(child, controlProps(id, { hint, error }, /** @type {{ invalid?: boolean, describedBy?: string }} */ (child.props)))
      : child,
  );
  return html`<div class=${wide ? 'grid content-start gap-1 min-w-0 @min-[28rem]:group-[&]/filters:[grid-column:span_2_/_span_2]' : 'grid content-start gap-1 min-w-0'} data-campo>
    <label class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" for=${id}>${label}</label>
    ${controls}
    ${hint ? html`<p id=${`${id}-hint`} class="wrap-anywhere text-nota text-tenue">${hint}</p>` : null}
    ${error ? html`<p id=${`${id}-error`} class="text-nota font-medium text-error animate-cae">${error}</p>` : null}
  </div>`;
}
