// @ts-check
import { TypeMark } from '../atoms/Avatar.js';
import { Checkbox } from '../atoms/Checkbox.js';
import { StatusBadge } from '../atoms/StatusBadge.js';
import { ConfidenceBadge } from '../molecules/ConfidenceBadge.js';
import { RowTitle } from '../molecules/RowTitle.js';
import { VerificationBadge } from '../molecules/VerificationBadge.js';
import { DataTable } from './DataTable.js';
import { typeLabel } from '../../core/entries.js';
import { formatDay } from '../../core/format.js';
import { html } from '../../core/html.js';

/**
 * @typedef {import('../../core/types.js').EntrySummary & { fragmento?: string }} EntryRow An entry, with the matching text when it comes from a search.
 * @typedef {import('./DataTable.js').Column<EntryRow>} EntryColumn
 */

/** @type {EntryColumn[]} */
const COLUMNS = [
  {
    key: 'entrada',
    label: 'Entrada',
    render: (row) =>
      html`<${RowTitle} mark=${html`<${TypeMark} type=${row.tipo} />`} to=${`/entradas/${row.id}`} title=${row.titulo} id=${row.id} detail=${row.fragmento} />`,
  },
  { key: 'tipo', label: 'Tipo', nowrap: true, render: (row) => typeLabel(row.tipo) },
  { key: 'proyecto', label: 'Proyecto', nowrap: true, render: (row) => row.proyecto ?? '—' },
  { key: 'estado', label: 'Estado', nowrap: true, render: (row) => html`<${StatusBadge} value=${row.estado} />` },
  { key: 'verificacion', label: 'Verificación', nowrap: true, render: (row) => html`<${VerificationBadge} value=${row.verificacion} />` },
  { key: 'actualizado', label: 'Actualizada', nowrap: true, render: (row) => formatDay(row.actualizado) },
];
/** @type {EntryColumn} */
const CONFIDENCE = { key: 'confianza', label: 'Confianza', nowrap: true, render: (row) => html`<${ConfidenceBadge} value=${row.confianza} />` };
/**
 * Entries in a table, each with a link to its page. `action` adds a last column with what can be done
 * with each one (mark it verified); `verification={false}` leaves out the column of the verification,
 * where every row has the same. `confidence` shows, in its place, how far to lean on each one: what a
 * search orders by (SC-2026-021).
 * @param {{
 *   entries: EntryRow[],
 *   caption?: string,
 *   empty?: string,
 *   verification?: boolean,
 *   confidence?: boolean,
 *   action?: { label: string, render: (row: EntryRow) => import('preact').ComponentChildren },
 *   chosen?: string[],
 *   onChoose?: (id: string, on: boolean) => void,
 * }} props
 */
export function EntryTable({
  entries,
  caption = 'Entradas',
  empty = 'No hay entradas con esos filtros.',
  verification = true,
  confidence = false,
  action,
  chosen,
  onChoose,
}) {
  const columns2 = COLUMNS.filter((column) => verification || column.key !== 'verificacion').map((column) =>
    confidence && column.key === 'verificacion' ? CONFIDENCE : column,
  );
  // The column to choose rows for a change in batch (SC-2026-066).
  if (chosen && onChoose) {
    columns2.unshift({
      key: 'elegir',
      label: 'Elegir',
      nowrap: true,
      render: (/** @type {EntryRow} */ row) =>
        html`<${Checkbox} id=${`elegir-${row.id}`} checked=${chosen.includes(row.id)} onChange=${(/** @type {boolean} */ on) => onChoose(row.id, on)} label=${`Elegir ${row.id}`} />`,
    });
  }
  if (action) columns2.push({ key: 'accion', label: action.label, nowrap: true, render: action.render });
  return html`<${DataTable} caption=${caption} columns=${columns2} rows=${entries} rowKey=${(/** @type {EntryRow} */ row) => row.id} empty=${empty} />`;
}
