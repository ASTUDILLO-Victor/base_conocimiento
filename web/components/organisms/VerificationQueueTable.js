// @ts-check
import { typeLabel } from '../../core/entries.js';
import { formatDay, plural } from '../../core/format.js';
import { html } from '../../core/html.js';
import { RowTitle } from '../molecules/RowTitle.js';
import { DataTable } from './DataTable.js';

/**
 * @typedef {{ id: string, titulo: string, tipo: string, proyecto?: string, modulo?: string, autor: string, estado?: string, creado: string, dias_en_espera: number, version: string }} QueueRow
 * @typedef {import('./DataTable.js').Column<QueueRow>} QueueColumn
 */

/** @type {QueueColumn[]} */
const COLUMNS = [
  { key: 'entrada', label: 'Entrada', render: (row) => html`<${RowTitle} to=${`/entradas/${row.id}`} title=${row.titulo} id=${row.id} />` },
  { key: 'tipo', label: 'Tipo', nowrap: true, render: (row) => typeLabel(row.tipo) },
  { key: 'proyecto', label: 'Proyecto', nowrap: true, render: (row) => row.proyecto ?? '—' },
  { key: 'modulo', label: 'Módulo', nowrap: true, render: (row) => row.modulo ?? '—' },
  { key: 'autor', label: 'Autor', nowrap: true, render: (row) => row.autor || '—' },
  { key: 'estado', label: 'Estado', nowrap: true, render: (row) => row.estado ?? '—' },
  {
    key: 'espera',
    label: 'En espera',
    nowrap: true,
    render: (row) => html`<span title=${`Desde el ${formatDay(row.creado)}`}>${plural(row.dias_en_espera, 'día', 'días')}</span>`,
  },
];

/**
 * The knowledge that waits for a reviewer (SC-2026-018), the oldest first: who wrote it and how long it has waited.
 * The row offers no verdict: the reviewer opens the entry, reads it, and gives it there.
 * @param {{ rows: QueueRow[] }} props
 */
export function VerificationQueueTable({ rows }) {
  return html`<${DataTable}
    caption="Conocimiento por verificar"
    columns=${COLUMNS}
    rows=${rows}
    rowKey=${(/** @type {QueueRow} */ row) => row.id}
    empty="No hay conocimiento esperando verificación con esos filtros."
  />`;
}
