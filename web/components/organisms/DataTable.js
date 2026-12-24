// @ts-check
import { html, useEffect, useState } from '../../core/html.js';
import { Icon } from '../atoms/Icon.js';
import { EmptyState } from '../molecules/EmptyState.js';
import { Pagination } from '../molecules/Pagination.js';

/**
 * A column: its header and how to show its cell for a row. `nowrap` keeps short values (dates, codes)
 * on one line; `numeric` puts a quantity to the right, in figures of one width (SC-2026-039). With `sort`
 * its header orders the rows by the value it gives (SC-2026-042).
 * @template T
 * @typedef {{ key: string, label: string, render: (row: T) => import('preact').ComponentChildren, nowrap?: boolean, numeric?: boolean, sort?: (row: T) => string | number }} Column
 */

/** The column the rows go ordered by, and whether from the last value down. @typedef {{ key: string, down?: boolean }} Order */

/**
 * @template T
 * @typedef {{ caption: string, columns: Array<Column<T>>, rows: T[], rowKey: (row: T) => string, empty: string, pageSize?: number, start?: Order }} TableProps
 */

/**
 * The value of `by` for two rows compared: text as a person orders it (numbers inside by their value), numbers by
 * their value; `down` turns it around.
 * @template T
 * @param {(row: T) => string | number} by
 * @param {boolean} down
 * @returns {(a: T, b: T) => number}
 */
function compareBy(by, down) {
  return (a, b) => {
    const [one, two] = [by(a), by(b)];
    const order = typeof one === 'string' ? one.localeCompare(String(two), 'es', { numeric: true }) : one - Number(two);
    return down ? -order : order;
  };
}

/** @param {{ nowrap?: boolean, numeric?: boolean }} column */
function cellClass(column) {
  return [column.nowrap ? 'kb-nowrap' : '', column.numeric ? 'kb-num' : ''].filter(Boolean).join(' ') || undefined;
}

/**
 * The table itself, without state: the rows it is given, in the order it is given, and the headers that order
 * (with `onOrder`) say which way they go.
 * @template T
 * @param {{ caption: string, columns: Array<Column<T>>, rows: T[], rowKey: (row: T) => string, empty: string, order?: Order, onOrder?: (order: Order) => void }} props
 */
function TableView({ caption, columns, rows, rowKey, empty, order = { key: '' }, onOrder }) {
  if (!rows.length) return html`<${EmptyState} title=${empty} />`;
  /** @param {Column<T>} column */
  const sortable = (column) => Boolean(column.sort && onOrder);
  /** @param {Column<T>} column */
  const heading = (column) =>
    sortable(column)
      ? html`<button type="button" class="kb-sort" onClick=${() => onOrder?.({ key: column.key, down: order.key === column.key && !order.down })}>${column.label}<${Icon} name="abajo" size=${12} /></button>`
      : column.label;
  /** @param {Column<T>} column */
  const sortOf = (column) => (sortable(column) ? (order.key === column.key ? (order.down ? 'descending' : 'ascending') : 'none') : undefined);
  return html`<div class="kb-table-wrap" role="region" aria-label=${caption} tabindex="0">
    <table class="kb-table kb-table--fichas">
      <caption class="kb-visually-hidden">${caption}</caption>
      <thead>
        <tr>
          ${columns.map((column) => html`<th key=${column.key} scope="col" class=${cellClass(column)} aria-sort=${sortOf(column)}>${heading(column)}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${rows.map(
          (row) => html`<tr key=${rowKey(row)}>
            ${columns.map((column) => html`<td key=${column.key} class=${cellClass(column)} data-rotulo=${column.label}>${column.render(row)}</td>`)}
          </tr>`,
        )}
      </tbody>
    </table>
  </div>`;
}

/**
 * The table that orders and pages its rows (SC-2026-042): `start` is the order it opens with, and `pageSize` rows
 * go in a page, with the pages underneath. Another order or other rows start again from the first page.
 * @template T
 * @param {TableProps<T>} props
 */
function OrderedTable({ rows: all, pageSize, start, ...table }) {
  const [order, setOrder] = useState(/** @type {Order} */ (start ?? { key: '' }));
  const [offset, setOffset] = useState(0);
  useEffect(() => setOffset(0), [all.length, order.key, order.down]);
  const by = table.columns.find((column) => column.key === order.key)?.sort;
  const sorted = by ? [...all].sort(compareBy(by, Boolean(order.down))) : all;
  const from = offset < all.length ? offset : 0;
  const rows = pageSize ? sorted.slice(from, from + pageSize) : sorted;
  return html`<${TableView} ...${table} rows=${rows} order=${order} onOrder=${setOrder} />
    ${pageSize && all.length > pageSize ? html`<div class="kb-listing__footer"><${Pagination} offset=${from} limit=${pageSize} total=${all.length} onChange=${setOffset} /></div>` : null}`;
}

/**
 * A table of rows; without rows it shows `empty`. When it is wider than the page it scrolls sideways,
 * also with the keyboard. A table with a column to order by or with `pageSize` keeps its order and its page;
 * one without them is only its rows, as they come.
 * @template T
 * @param {TableProps<T>} props
 */
export function DataTable(props) {
  return props.pageSize || props.columns.some((column) => column.sort) ? html`<${OrderedTable} ...${props} />` : TableView(props);
}
