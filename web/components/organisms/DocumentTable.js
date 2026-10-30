// @ts-check
import { formatBytes } from '../../core/documents.js';
import { formatDay } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Link } from '../atoms/Link.js';
import { DataTable } from './DataTable.js';

/** @typedef {import('../../core/types.js').DocumentSummary} DocumentSummary */

/** The name of the attached file, without its folder (`doc/Manual.pdf` → `Manual.pdf`). @param {string | undefined} path */
export function attachmentName(path) {
  return path ? (path.split('/').pop() ?? path) : '—';
}

/** @type {Array<import('./DataTable.js').Column<DocumentSummary>>} */
const COLUMNS = [
  { key: 'id', label: 'ID', nowrap: true, render: (row) => html`<${Link} to=${`/documentos/${row.id}`}><code>${row.id}</code><//>` },
  { key: 'titulo', label: 'Título', render: (row) => row.titulo },
  { key: 'proyecto', label: 'Proyecto', nowrap: true, render: (row) => row.proyecto ?? '—' },
  { key: 'archivo', label: 'Archivo', render: (row) => html`<span class="kb-path">${attachmentName(row.archivo)}</span>` },
  { key: 'version', label: 'Versión', nowrap: true, render: (row) => row.version_documento ?? '—' },
  { key: 'tamano', label: 'Tamaño', nowrap: true, render: (row) => formatBytes(row.tamano_bytes) },
  { key: 'fecha', label: 'Fecha del documento', nowrap: true, render: (row) => formatDay(row.fecha_documento) },
  { key: 'actualizado', label: 'Actualizado', nowrap: true, render: (row) => formatDay(row.actualizado) },
];

/** Documents in a table, each with a link to its page. @param {{ documents: DocumentSummary[], empty?: string }} props */
export function DocumentTable({ documents, empty = 'No hay documentos con esos filtros.' }) {
  return html`<${DataTable}
    caption="Documentos"
    columns=${COLUMNS}
    rows=${documents}
    rowKey=${(/** @type {DocumentSummary} */ row) => row.id}
    empty=${empty}
  />`;
}
