// @ts-check
import { Monogram } from '../atoms/Avatar.js';
import { Badge } from '../atoms/Badge.js';
import { Icon } from '../atoms/Icon.js';
import { RowTitle } from '../molecules/RowTitle.js';
import { DataTable } from './DataTable.js';
import { formatDay } from '../../core/format.js';
import { html } from '../../core/html.js';
import { preferences, togglePinned } from '../../core/preferences.js';
import { pendingOf, projectLine } from '../../core/projects.js';
import { useStore } from '../../core/store.js';

/** @typedef {import('../../core/types.js').ProjectSummary} ProjectSummary */

/** Whether a reviewer has checked all of it: «Al día», or how many of its entries wait. @param {{ project: ProjectSummary }} props */
function ProjectState({ project }) {
  const pending = pendingOf(project);
  return pending ? html`<${Badge} tone="warn" dot>${pending} por verificar<//>` : html`<${Badge} tone="ok" dot>Al día<//>`;
}

/** Pins the project to the side menu, or takes it away (SC-2026-042). @param {{ project: ProjectSummary }} props */
function Pin({ project }) {
  const on = useStore(preferences, (state) => state.pinned.some((one) => one.codigo === project.codigo));
  return html`<button type="button" class="inline-flex items-center justify-center w-7 h-7 border-0 rounded-lg bg-transparent text-tenue hover:bg-hundido hover:text-tinta aria-pressed:text-accion aria-pressed:[&_path]:fill-accion-tenue" aria-pressed=${on ? 'true' : 'false'} aria-label=${`Fijar ${project.titulo} en el menú`} title=${on ? 'Quitar del menú' : 'Fijar en el menú'} onClick=${() => togglePinned(project)}><${Icon} name="fijar" /></button>`;
}

/** @type {Array<import('./DataTable.js').Column<ProjectSummary>>} */
const COLUMNS = [
  {
    key: 'proyecto',
    label: 'Proyecto',
    sort: (row) => row.titulo,
    render: (row) =>
      html`<${RowTitle} to=${`/proyectos/${row.codigo}`} title=${row.titulo} id=${projectLine(row)} mark=${html`<${Monogram} code=${row.codigo} family=${row.familia} />`} />`,
  },
  { key: 'familia', label: 'Familia', nowrap: true, sort: (row) => row.familia ?? '', render: (row) => row.familia ?? '—' },
  { key: 'modulos', label: 'Módulos', numeric: true, sort: (row) => row.modulos ?? 0, render: (row) => row.modulos ?? '—' },
  { key: 'documentos', label: 'Documentos', numeric: true, sort: (row) => row.documentos ?? 0, render: (row) => row.documentos ?? '—' },
  { key: 'estado', label: 'Estado', nowrap: true, sort: (row) => pendingOf(row), render: (row) => html`<${ProjectState} project=${row} />` },
  { key: 'actualizado', label: 'Actualizado', nowrap: true, sort: (row) => row.actualizado ?? '', render: (row) => formatDay(row.actualizado) },
  { key: 'fijar', label: 'Fijar', nowrap: true, render: (row) => html`<${Pin} project=${row} />` },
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
    pageSize=${25}
    start=${{ key: 'actualizado', down: true }}
    empty=${empty}
  />`;
}
