// @ts-check
import { html } from '../../core/html.js';

/** Labels as wide as the longest, the values in the rest. */
const COLUMNS = '[grid-template-columns:minmax(6.5rem,_max-content)_minmax(0,_1fr)]';
/** Figures (SC-2026-042, D6): each value as wide as its text, the labels in the rest. */
const FIGURES = '[grid-template-columns:minmax(6.5rem,_1fr)_auto]';

/**
 * The facts of one thing, each with its label. With `figures` the values are short figures, and a value never gets a
 * column narrower than its text: the labels make room instead (Indicadores, where the cards are narrow).
 * @param {{ items: Array<{ label: string, value: import('preact').ComponentChildren }>, figures?: boolean }} props
 */
export function KeyValueList({ items, figures = false }) {
  return html`<dl class=${`grid gap-x-5 gap-y-1.5 m-0 ${figures ? FIGURES : COLUMNS} [&_dd]:m-0 [&_dd]:wrap-anywhere [&_dt]:text-suave group-[&]/dashboard-side:text-nota [&_dd:has(>_ol)]:[grid-column:1_/_-1] group-[&]/grid:[&:has(>_dd_>_ol)]:[grid-template-columns:minmax(0,_1fr)_max-content]`}>
    ${items.map((item, index) => [html`<dt key=${`${index}:label`}>${item.label}</dt>`, html`<dd key=${`${index}:value`}>${item.value}</dd>`])}
  </dl>`;
}
