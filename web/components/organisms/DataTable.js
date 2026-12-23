// @ts-check
import { html } from '../../core/html.js';
import { EmptyState } from '../molecules/EmptyState.js';

/**
 * A column: its header and how to show its cell for a row. `nowrap` keeps short values (dates, codes)
 * on one line; `numeric` puts a quantity to the right, in figures of one width (SC-2026-039).
 * @template T
 * @typedef {{ key: string, label: string, render: (row: T) => import('preact').ComponentChildren, nowrap?: boolean, numeric?: boolean }} Column
 */

/**
 * A table of rows; without rows it shows `empty`. When it is wider than the page it scrolls sideways,
 * also with the keyboard.
 * @template T
 * @param {{ caption: string, columns: Array<Column<T>>, rows: T[], rowKey: (row: T) => string, empty: string }} props
 */
export function DataTable({ caption, columns, rows, rowKey, empty }) {
  if (!rows.length) return html`<${EmptyState} title=${empty} />`;
  const cellClass = (/** @type {Column<T>} */ column) =>
    [column.nowrap ? 'whitespace-nowrap' : '', column.numeric ? 'tabular-nums text-end' : ''].filter(Boolean).join(' ') || undefined;
  return html`<div class="relative overflow-x-auto border border-line rounded-card [background:linear-gradient(to_right,var(--kb-surface)_30%,transparent)_left_/_2.5rem_100%_no-repeat_local,linear-gradient(to_left,var(--kb-surface)_30%,transparent)_right_/_2.5rem_100%_no-repeat_local,radial-gradient(farthest-side_at_0_50%,var(--kb-edge),transparent)_left_/_0.75rem_100%_no-repeat_scroll,radial-gradient(farthest-side_at_100%_50%,var(--kb-edge),transparent)_right_/_0.75rem_100%_no-repeat_scroll,var(--kb-surface)] [--kb-edge:color-mix(in_srgb,var(--kb-ink)_14%,transparent)] group-aria-busy/results:cursor-progress group-aria-busy/results:opacity-60" role="region" aria-label=${caption} tabindex="0">
    <table class="w-full border-collapse text-md [:where(&)_td]:h-row [:where(&)_th]:p-3 [:where(&)_td]:p-3 [:where(&)_th]:py-2 [:where(&)_th]:border-b [:where(&)_th]:border-b-line [:where(&)_td]:border-b [:where(&)_td]:border-b-line [:where(&)_tbody_tr:last-child_td]:border-b-0 [:where(&)_th]:bg-sunken [:where(&)_tbody_tr:hover]:bg-page [:where(&)_th]:text-left [:where(&)_td]:text-left [:where(&)_th]:text-ink-muted [:where(&)_th]:text-caption [:where(&)_th]:font-semibold [:where(&)_th]:whitespace-nowrap [:where(&)_th]:align-middle [:where(&)_td]:align-middle">
      <caption class="sr-only">${caption}</caption>
      <thead>
        <tr>
          ${columns.map((column) => html`<th key=${column.key} scope="col" class=${cellClass(column)}>${column.label}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${rows.map(
          (row) => html`<tr key=${rowKey(row)}>
            ${columns.map((column) => html`<td key=${column.key} class=${cellClass(column)}>${column.render(row)}</td>`)}
          </tr>`,
        )}
      </tbody>
    </table>
  </div>`;
}
