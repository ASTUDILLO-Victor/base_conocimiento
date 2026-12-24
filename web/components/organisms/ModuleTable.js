// @ts-check
import { formatDay } from '../../core/format.js';
import { html } from '../../core/html.js';
import { repositoryLabel } from '../../core/projects.js';
import { RowTitle } from '../molecules/RowTitle.js';
import { VerificationBadge } from '../molecules/VerificationBadge.js';
import { DataTable } from './DataTable.js';

/** @typedef {import('../../core/types.js').ModuleSummary} ModuleSummary */

/** @type {Array<import('./DataTable.js').Column<ModuleSummary>>} */
const COLUMNS = [
  { key: 'modulo', label: 'Módulo', render: (row) => html`<${RowTitle} to=${`/entradas/${row.id}`} title=${row.titulo} id=${row.id} />` },
  {
    key: 'repositorio',
    label: 'Repositorio',
    render: (row) =>
      row.repositorio || row.rama_principal
        ? html`${row.repositorio ? html`<code class="wrap-anywhere">${repositoryLabel(row.repositorio)}</code>` : '—'}${
            row.rama_principal
              ? html` <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${row.rama_principal}</span>`
              : null
          }`
        : '—',
  },
  { key: 'opciones', label: 'Opciones', nowrap: true, render: (row) => row.opciones },
  { key: 'verificacion', label: 'Verificación', nowrap: true, render: (row) => html`<${VerificationBadge} value=${row.verificacion} />` },
  { key: 'actualizado', label: 'Actualizado', nowrap: true, render: (row) => formatDay(row.actualizado) },
];

/**
 * The modules of a project, with how many options each one documents and, when one of them names it,
 * the repository its code lives in and its main branch.
 * @param {{ modules: ModuleSummary[] }} props
 */
export function ModuleTable({ modules }) {
  const located = modules.some((module) => module.repositorio || module.rama_principal);
  return html`<${DataTable}
    caption="Módulos"
    columns=${located ? COLUMNS : COLUMNS.filter((column) => column.key !== 'repositorio')}
    rows=${modules}
    rowKey=${(/** @type {ModuleSummary} */ row) => row.id}
    empty="El proyecto todavía no tiene módulos."
  />`;
}
