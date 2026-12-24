// @ts-check
import { html } from '../../core/html.js';

/**
 * The facts of one thing, each with its label.
 * @param {{ items: Array<{ label: string, value: import('preact').ComponentChildren }> }} props
 */
export function KeyValueList({ items }) {
  return html`<dl class="grid gap-x-5 gap-y-1.5 m-0 [grid-template-columns:minmax(6.5rem,_max-content)_minmax(0,_1fr)] [&_dd]:m-0 [&_dd]:wrap-anywhere [&_dt]:text-suave group-[&]/dashboard-side:text-nota [&_dd:has(>_ol)]:[grid-column:1_/_-1] group-[&]/grid:[&:has(>_dd_>_ol)]:[grid-template-columns:minmax(0,_1fr)_max-content]">
    ${items.map((item, index) => [html`<dt key=${`${index}:label`}>${item.label}</dt>`, html`<dd key=${`${index}:value`}>${item.value}</dd>`])}
  </dl>`;
}
