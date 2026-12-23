// @ts-check
import { html } from '../../core/html.js';

/**
 * The facts of one thing, each with its label.
 * @param {{ items: Array<{ label: string, value: import('preact').ComponentChildren }> }} props
 */
export function KeyValueList({ items }) {
  return html`<dl class="grid gap-y-2 gap-x-6 grid-cols-[max-content_1fr] m-0 [&_dd]:m-0 [&_dd]:wrap-anywhere [&_dt]:text-ink-muted">
    ${items.map((item) => [html`<dt key=${`${item.label}:label`}>${item.label}</dt>`, html`<dd key=${`${item.label}:value`}>${item.value}</dd>`])}
  </dl>`;
}
