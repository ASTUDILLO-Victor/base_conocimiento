// @ts-check
import { formatDay } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { Link } from '../atoms/Link.js';
import { DataTable } from './DataTable.js';

/** @typedef {import('../../core/types.js').ProjectSummary} ProjectSummary */

/** @type {Array<import('./DataTable.js').Column<ProjectSummary>>} */
const COLUMNS = [
  { key: 'codigo', label: 'Código', nowrap: true, render: (row) => html`<${Link} to=${`/proyectos/${row.codigo}`}><code>${row.codigo}</code><//>` },
  { key: 'titulo', label: 'Nombre', render: (row) => row.titulo },
  { key: 'modulos', label: 'Módulos', nowrap: true, render: (row) => row.modulos ?? '—' },
  { key: 'documentos', label: 'Documentos', nowrap: true, render: (row) => row.documentos ?? '—' },
  {
    key: 'pendientes',
    label: 'Por verificar',
    nowrap: true,
    render: (row) => html`<${Badge} tone=${row.pendientes_de_verificacion ? 'warn' : 'ok'}>${row.pendientes_de_verificacion ?? 0}<//>`,
  },
  { key: 'repositorios', label: 'Repositorios', render: (row) => (row.repositorios?.length ? row.repositorios.join(', ') : '—') },
  { key: 'actualizado', label: 'Actualizado', nowrap: true, render: (row) => formatDay(row.actualizado) },
];

/** The projects of the vault, each with a link to its page and how much it holds. @param {{ projects: ProjectSummary[] }} props */
export function ProjectTable({ projects }) {
  return html`<${DataTable}
    caption="Proyectos"
    columns=${COLUMNS}
    rows=${projects}
    rowKey=${(/** @type {ProjectSummary} */ row) => row.codigo}
    empty="Todavía no hay proyectos registrados."
  />`;
}
