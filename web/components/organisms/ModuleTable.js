// @ts-check
import { formatDay } from '../../core/format.js';
import { html } from '../../core/html.js';
import { RowTitle } from '../molecules/RowTitle.js';
import { VerificationBadge } from '../molecules/VerificationBadge.js';
import { DataTable } from './DataTable.js';

/** @typedef {import('../../core/types.js').ModuleSummary} ModuleSummary */

/** @type {Array<import('./DataTable.js').Column<ModuleSummary>>} */
const COLUMNS = [
  { key: 'modulo', label: 'Módulo', render: (row) => html`<${RowTitle} to=${`/entradas/${row.id}`} title=${row.titulo} id=${row.id} />` },
  { key: 'opciones', label: 'Opciones', nowrap: true, render: (row) => row.opciones },
  { key: 'verificacion', label: 'Verificación', nowrap: true, render: (row) => html`<${VerificationBadge} value=${row.verificacion} />` },
  { key: 'actualizado', label: 'Actualizado', nowrap: true, render: (row) => formatDay(row.actualizado) },
];

/** The modules of a project, with how many options each one documents. @param {{ modules: ModuleSummary[] }} props */
export function ModuleTable({ modules }) {
  return html`<${DataTable}
    caption="Módulos"
    columns=${COLUMNS}
    rows=${modules}
    rowKey=${(/** @type {ModuleSummary} */ row) => row.id}
    empty="El proyecto todavía no tiene módulos."
  />`;
}
