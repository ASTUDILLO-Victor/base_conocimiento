// @ts-check
import { TypeMark } from '../atoms/Avatar.js';
import { RowTitle } from '../molecules/RowTitle.js';
import { DataTable } from './DataTable.js';
import { typeLabel } from '../../core/entries.js';
import { formatDay } from '../../core/format.js';
import { html } from '../../core/html.js';

/**
 * @typedef {{ id: string, titulo: string, tipo: string, proyecto?: string, modulo?: string, verificado_por?: string, fecha_verificacion: string, revisar_en: string, version: string }} ReviewRow
 * @typedef {import('./DataTable.js').Column<ReviewRow>} ReviewColumn
 */

/** @type {ReviewColumn[]} */
const COLUMNS = [
  {
    key: 'entrada',
    label: 'Entrada',
    render: (row) => html`<${RowTitle} mark=${html`<${TypeMark} type=${row.tipo} />`} to=${`/entradas/${row.id}`} title=${row.titulo} id=${row.id} />`,
  },
  { key: 'tipo', label: 'Tipo', nowrap: true, render: (row) => typeLabel(row.tipo) },
  { key: 'proyecto', label: 'Proyecto', nowrap: true, render: (row) => row.proyecto ?? '—' },
  { key: 'verificado_por', label: 'La verificó', nowrap: true, render: (row) => row.verificado_por ?? '—' },
  { key: 'fecha_verificacion', label: 'Verificada el', nowrap: true, render: (row) => formatDay(row.fecha_verificacion) },
  { key: 'revisar_en', label: 'Se revisa desde', nowrap: true, render: (row) => formatDay(row.revisar_en) },
];
/**
 * «Para revisar de nuevo» (SC-2026-035): verified knowledge whose day to be reviewed again came, the one that came due
 * first going first. The row offers no verdict: the reviewer opens the entry and says there whether it still holds.
 * @param {{ rows: ReviewRow[] }} props
 */
export function ReviewQueueTable({ rows }) {
  return html`<${DataTable}
    caption="Conocimiento para revisar de nuevo"
    columns=${COLUMNS}
    rows=${rows}
    rowKey=${(/** @type {ReviewRow} */ row) => row.id}
    empty="No hay conocimiento verificado que deba revisarse de nuevo."
  />`;
}
