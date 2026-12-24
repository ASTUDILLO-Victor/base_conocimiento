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
export function compareBy(by, down) {
  return (a, b) => {
    const [one, two] = [by(a), by(b)];
    const order = typeof one === 'string' ? one.localeCompare(String(two), 'es', { numeric: true }) : one - Number(two);
    return down ? -order : order;
  };
}

/** @param {{ nowrap?: boolean, numeric?: boolean }} column */
function cellClass(column) {
  return (
    [
      column.nowrap ? 'whitespace-nowrap' : '',
      column.numeric ? '[&&]:group-[&]/table:tabular-nums [&&]:group-[&]/table:text-end @max-[34rem]:group-[&]/table-fichas:text-start' : '',
    ]
      .filter(Boolean)
      .join(' ') || undefined
  );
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
      ? html`<button type="button" class="inline-flex items-center gap-1 -mx-1 px-1 py-0.5 border-0 [border-radius:0.25rem] bg-transparent font-semibold text-inherit hover:text-tinta in-[th[aria-sort=ascending]]:text-tinta in-[th[aria-sort=descending]]:text-tinta [&_svg]:transition-[transform,_opacity] [&_svg]:opacity-0 [&:hover_svg]:opacity-50 in-[th[aria-sort=ascending]]:[&_svg]:[rotate:180deg] in-[th[aria-sort=ascending]]:[&_svg]:opacity-100 in-[th[aria-sort=descending]]:[&_svg]:opacity-100" onClick=${() => onOrder?.({ key: column.key, down: order.key === column.key && !order.down })}>${column.label}<${Icon} name="abajo" size=${12} /></button>`
      : column.label;
  /** @param {Column<T>} column */
  const sortOf = (column) => (sortable(column) ? (order.key === column.key ? (order.down ? 'descending' : 'ascending') : 'none') : undefined);
  return html`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60" role="region" aria-label=${caption} tabindex="0">
    <table class="group/table-fichas group/table w-full border-collapse @max-[34rem]:[&_thead]:hidden @max-[34rem]:block @max-[34rem]:[&_tbody]:block @max-[34rem]:[&_tr]:grid @max-[34rem]:[&_tr]:gap-1 @max-[34rem]:[&_td]:flex @max-[34rem]:[&_td]:items-baseline @max-[34rem]:[&_td]:gap-2 @max-[34rem]:[&_td:not(:first-child)::before]:[content:attr(data-rotulo)] @max-[34rem]:[&_td]:h-auto @max-[34rem]:[&_td:not(:first-child)::before]:w-28 [&_td]:h-11 @max-[34rem]:[&_tr]:px-3 @max-[34rem]:[&_tr]:py-2.5 @max-[34rem]:[&_td]:p-0 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 @max-[34rem]:[&_tr]:border-b @max-[34rem]:[&_tr]:border-linea @max-[34rem]:[&_tr]:last:border-0 @max-[34rem]:[&_td]:border-0 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 @max-[34rem]:[&_td]:whitespace-normal @max-[34rem]:[&_td:not(:first-child)::before]:text-nota @max-[34rem]:[&_td:not(:first-child)::before]:text-tenue [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave @max-[34rem]:[&_td:not(:first-child)::before]:shrink-0 [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
      <caption class="sr-only">${caption}</caption>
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
    ${pageSize && all.length > pageSize ? html`<div class="px-4 py-2 border-t border-linea text-nota text-suave"><${Pagination} offset=${from} limit=${pageSize} total=${all.length} onChange=${setOffset} /></div>` : null}`;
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
