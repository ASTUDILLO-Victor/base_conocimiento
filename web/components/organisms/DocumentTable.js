// @ts-check
import { TypeMark } from '../atoms/Avatar.js';
import { RowTitle } from '../molecules/RowTitle.js';
import { DataTable } from './DataTable.js';
import { formatBytes } from '../../core/documents.js';
import { formatDay } from '../../core/format.js';
import { html } from '../../core/html.js';

/** @typedef {import('../../core/types.js').DocumentSummary} DocumentSummary */

/** The name of the attached file, without its folder (`doc/Manual.pdf` → `Manual.pdf`). @param {string | undefined} path */
export function attachmentName(path) {
  return path ? (path.split('/').pop() ?? path) : '—';
}
/** @type {Array<import('./DataTable.js').Column<DocumentSummary>>} */
const COLUMNS = [
  {
    key: 'documento',
    label: 'Documento',
    render: (row) =>
      html`<${RowTitle} mark=${html`<${TypeMark} type=${'documento'} />`} to=${`/documentos/${row.id}`} title=${row.titulo} id=${row.id} />
        ${row.coincide_en === 'archivo' ? html`<span class="block text-nota text-suave wrap-anywhere">Dentro del archivo: ${row.fragmento ?? ''}</span>` : null}
        ${row.revisar_el ? html`<span class="block text-nota text-suave">Revisar el ${row.revisar_el}</span>` : null}`,
  },
  { key: 'proyecto', label: 'Proyecto', nowrap: true, render: (row) => row.proyecto ?? '—' },
  // A minimum width, as the reference of Auditoría: a short name no longer breaks in the middle of a word.
  { key: 'archivo', label: 'Archivo', render: (row) => html`<span class="inline-block min-w-36 wrap-anywhere">${attachmentName(row.archivo)}</span>` },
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
