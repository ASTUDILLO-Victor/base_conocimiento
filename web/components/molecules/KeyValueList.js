// @ts-check
import { html } from '../../core/html.js';

/**
 * The facts of one thing, each with its label.
 * @param {{ items: Array<{ label: string, value: import('preact').ComponentChildren }> }} props
 */
export function KeyValueList({ items }) {
  return html`<dl class="kb-facts">
    ${items.map((item, index) => [html`<dt key=${`${index}:label`}>${item.label}</dt>`, html`<dd key=${`${index}:value`}>${item.value}</dd>`])}
  </dl>`;
}
