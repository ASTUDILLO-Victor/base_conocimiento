// @ts-check
import { formatBytes } from '../../core/documents.js';
import { formatDateTime, shortSha } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { DataTable } from './DataTable.js';

/**
 * @typedef {import('../../core/types.js').DocumentVersionItem} DocumentVersionItem
 * @typedef {{ version: DocumentVersionItem, index: number }} VersionRow
 */

/**
 * The versions of a document, the newest first (SC-2026-029). Each one downloads its own file; «Volver a esta versión»
 * is for the administrator, and not on the newest, which is the current one. A version brought back appears again, as
 * the commit that brought it.
 * @param {{
 *   versions: DocumentVersionItem[],
 *   downloading?: string,
 *   onDownload: (version: DocumentVersionItem) => void,
 *   onRestore?: (version: DocumentVersionItem) => void,
 * }} props
 */
export function DocumentVersions({ versions, downloading, onDownload, onRestore }) {
  /** @type {Array<import('./DataTable.js').Column<VersionRow>>} */
  const columns = [
    { key: 'version', label: 'Versión', nowrap: true, render: ({ version, index }) => (index === 0 ? `${version.version} (vigente)` : version.version) },
    { key: 'fecha', label: 'Fecha', nowrap: true, render: ({ version }) => formatDateTime(version.fecha) },
    { key: 'por', label: 'Por', nowrap: true, render: ({ version }) => version.por },
    { key: 'archivo', label: 'Archivo', render: ({ version }) => html`<span class="inline-block min-w-36 wrap-anywhere">${version.archivo}</span>` },
    { key: 'tamano', label: 'Tamaño', nowrap: true, render: ({ version }) => formatBytes(version.tamano_bytes) },
    { key: 'nota', label: 'Nota de la versión', render: ({ version }) => version.nota ?? '—' },
    { key: 'commit', label: 'Commit', nowrap: true, render: ({ version }) => html`<code>${shortSha(version.commit)}</code>` },
    {
      key: 'actions',
      label: 'Acciones',
      nowrap: true,
      render: ({
        version,
        index,
      }) => html`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${Button} variant="secondary" size="sm" busy=${downloading === version.commit} onClick=${() => onDownload(version)}>Descargar<//>
        ${onRestore && index > 0 ? html`<${Button} variant="secondary" size="sm" onClick=${() => onRestore(version)}>Volver a esta versión<//>` : null}
      </span>`,
    },
  ];
  return html`<${DataTable}
    caption="Versiones del documento"
    columns=${columns}
    rows=${versions.map((version, index) => ({ version, index }))}
    rowKey=${(/** @type {VersionRow} */ row) => row.version.commit}
    empty="El historial no tiene versiones de este documento."
  />`;
}
