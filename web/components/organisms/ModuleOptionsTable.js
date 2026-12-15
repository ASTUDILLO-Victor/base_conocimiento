// @ts-check
import { html } from '../../core/html.js';
import { StatusBadge } from '../atoms/StatusBadge.js';
import { RowTitle } from '../molecules/RowTitle.js';
import { VerificationBadge } from '../molecules/VerificationBadge.js';
import { DataTable } from './DataTable.js';

/** @typedef {import('../../core/types.js').ModuleOption} ModuleOption */

/** @param {number} count */
function namedBy(count) {
  if (count === 0) return 'ninguna';
  return count === 1 ? '1 entrada' : `${count} entradas`;
}

/** @type {Array<import('./DataTable.js').Column<ModuleOption>>} */
const COLUMNS = [
  { key: 'opcion', label: 'Opción', render: (row) => html`<${RowTitle} to=${`/entradas/${row.id}`} title=${row.titulo} id=${row.id} />` },
  { key: 'estado', label: 'Estado', nowrap: true, render: (row) => html`<${StatusBadge} value=${row.estado} />` },
  { key: 'verificacion', label: 'Verificación', nowrap: true, render: (row) => html`<${VerificationBadge} value=${row.verificacion ?? undefined} />` },
  { key: 'nombrada_por', label: 'La nombran', nowrap: true, render: (row) => namedBy(row.nombrada_por) },
];

/**
 * The options of a module (SC-2026-027): the list Obsidian shows as a view, here with each one's state, its verdict and
 * how many entries name it.
 * @param {{ options: ModuleOption[] }} props
 */
export function ModuleOptionsTable({ options }) {
  return html`<${DataTable}
    caption="Opciones del módulo"
    columns=${COLUMNS}
    rows=${options}
    rowKey=${(/** @type {ModuleOption} */ row) => row.id}
    empty="Este módulo todavía no tiene opciones."
  />`;
}
