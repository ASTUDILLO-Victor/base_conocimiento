// @ts-check
import { typeLabel } from '../../core/entries.js';
import { formatDay } from '../../core/format.js';
import { html } from '../../core/html.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { VerificationBadge } from '../molecules/VerificationBadge.js';
import { DataTable } from './DataTable.js';

/**
 * @typedef {import('../../core/types.js').EntrySummary & { fragmento?: string }} EntryRow An entry, with the matching text when it comes from a search.
 */

/** @type {Array<import('./DataTable.js').Column<EntryRow>>} */
const COLUMNS = [
  { key: 'id', label: 'ID', nowrap: true, render: (row) => html`<${EntryRef} id=${row.id} />` },
  {
    key: 'titulo',
    label: 'Título',
    render: (row) => html`${row.titulo}${row.fragmento ? html`<span class="kb-table__snippet">${row.fragmento}</span>` : null}`,
  },
  { key: 'tipo', label: 'Tipo', nowrap: true, render: (row) => typeLabel(row.tipo) },
  { key: 'proyecto', label: 'Proyecto', nowrap: true, render: (row) => row.proyecto ?? '—' },
  { key: 'estado', label: 'Estado', nowrap: true, render: (row) => row.estado ?? '—' },
  { key: 'verificacion', label: 'Verificación', nowrap: true, render: (row) => html`<${VerificationBadge} value=${row.verificacion} />` },
  { key: 'actualizado', label: 'Actualizada', nowrap: true, render: (row) => formatDay(row.actualizado) },
];

/**
 * Entries in a table, each with a link to its page. `action` adds a last column with what can be done
 * with each one (mark it verified).
 * @param {{ entries: EntryRow[], caption?: string, empty?: string, action?: { label: string, render: (row: EntryRow) => import('preact').ComponentChildren } }} props
 */
export function EntryTable({ entries, caption = 'Entradas', empty = 'No hay entradas con esos filtros.', action }) {
  const columns = action ? [...COLUMNS, { key: 'accion', label: action.label, nowrap: true, render: action.render }] : COLUMNS;
  return html`<${DataTable} caption=${caption} columns=${columns} rows=${entries} rowKey=${(/** @type {EntryRow} */ row) => row.id} empty=${empty} />`;
}
