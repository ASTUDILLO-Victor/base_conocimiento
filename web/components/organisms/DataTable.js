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
    [column.nowrap ? 'kb-nowrap' : '', column.numeric ? 'kb-num' : ''].filter(Boolean).join(' ') || undefined;
  return html`<div class="kb-table-wrap" role="region" aria-label=${caption} tabindex="0">
    <table class="kb-table">
      <caption class="kb-visually-hidden">${caption}</caption>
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
