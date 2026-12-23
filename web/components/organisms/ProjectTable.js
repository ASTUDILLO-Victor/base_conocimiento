// @ts-check
import { formatDay } from '../../core/format.js';
import { html } from '../../core/html.js';
import { pendingOf, projectLine } from '../../core/projects.js';
import { Badge } from '../atoms/Badge.js';
import { Link } from '../atoms/Link.js';
import { DataTable } from './DataTable.js';

/** @typedef {import('../../core/types.js').ProjectSummary} ProjectSummary */

/** Whether a reviewer has checked all of it: «Al día», or how many of its entries wait. @param {{ project: ProjectSummary }} props */
function ProjectState({ project }) {
  const pending = pendingOf(project);
  return pending ? html`<${Badge} tone="warn" dot>${pending} por verificar<//>` : html`<${Badge} tone="ok" dot>Al día<//>`;
}

/** @type {Array<import('./DataTable.js').Column<ProjectSummary>>} */
const COLUMNS = [
  {
    key: 'proyecto',
    label: 'Proyecto',
    render: (row) =>
      html`<span class="block font-semibold">${row.titulo}</span><span class="block text-ink-muted text-(length:--kb-size-sm)">${projectLine(row)}</span>`,
  },
  { key: 'modulos', label: 'Módulos', nowrap: true, render: (row) => row.modulos ?? '—' },
  { key: 'documentos', label: 'Documentos', nowrap: true, render: (row) => row.documentos ?? '—' },
  { key: 'estado', label: 'Estado', nowrap: true, render: (row) => html`<${ProjectState} project=${row} />` },
  { key: 'actualizado', label: 'Actualizado', nowrap: true, render: (row) => formatDay(row.actualizado) },
  {
    key: 'ver',
    label: 'Acciones',
    nowrap: true,
    render: (row) => html`<${Link} to=${`/proyectos/${row.codigo}`}>Ver<span class="sr-only"> ${row.titulo}</span><//>`,
  },
];

/**
 * The projects of the vault: each one with its code and repository under its name, how much it holds,
 * whether a reviewer has checked all of it, and a link to its page.
 * @param {{ projects: ProjectSummary[], empty: string }} props
 */
export function ProjectTable({ projects, empty }) {
  return html`<${DataTable}
    caption="Proyectos"
    columns=${COLUMNS}
    rows=${projects}
    rowKey=${(/** @type {ProjectSummary} */ row) => row.codigo}
    empty=${empty}
  />`;
}
