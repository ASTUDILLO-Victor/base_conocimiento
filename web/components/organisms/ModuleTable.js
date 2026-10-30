// @ts-check
import { formatDay } from '../../core/format.js';
import { html } from '../../core/html.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { VerificationBadge } from '../molecules/VerificationBadge.js';
import { DataTable } from './DataTable.js';

/** @typedef {import('../../core/types.js').ModuleSummary} ModuleSummary */

/** @type {Array<import('./DataTable.js').Column<ModuleSummary>>} */
const COLUMNS = [
  { key: 'id', label: 'ID', nowrap: true, render: (row) => html`<${EntryRef} id=${row.id} />` },
  { key: 'titulo', label: 'Título', render: (row) => row.titulo },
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
