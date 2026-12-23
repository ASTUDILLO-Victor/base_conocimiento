// @ts-check
import { html } from '../../core/html.js';

/** @param {{ title: string, children?: import('preact').ComponentChildren }} props */
export function EmptyState({ title, children }) {
  return html`<div class="py-8 px-6 border border-dashed border-line-control rounded-card bg-surface text-ink-muted text-center group-aria-busy/results:cursor-progress group-aria-busy/results:opacity-60">
    <p class="mt-0 mx-0 mb-2 text-ink font-semibold">${title}</p>
    ${children ? html`<div>${children}</div>` : null}
  </div>`;
}
