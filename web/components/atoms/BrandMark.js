// @ts-check
import { html } from '../../core/html.js';

/**
 * The mark of the knowledge base (SC-2026-042): a folder with the check of what was verified, beside its name.
 * @param {{ size?: number }} props
 */
export function BrandMark({ size = 26 }) {
  return html`<svg width=${size} height=${size} viewBox="0 0 34 34" aria-hidden="true" class="shrink-0 group-[[aria-current=page]]/shell-link:text-sol group-[&]/shell-link:opacity-80 group-[[aria-current=page]]/shell-link:opacity-100">
    <path d="M3 9a3 3 0 0 1 3-3h7l3 4h12a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z" fill="var(--sol)" />
    <path d="M11 19.5l4.5 4.5 8-8.5" fill="none" stroke="#5a3d00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
  </svg>`;
}
