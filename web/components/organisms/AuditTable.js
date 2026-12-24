// @ts-check
import { labelOf } from '../../core/audit.js';
import { formatTimestamp } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { Button } from '../atoms/Button.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { DataTable } from './DataTable.js';

/**
 * @typedef {import('../../core/types.js').AuditRecord} AuditRecord
 * @typedef {import('../../core/audit.js').AuditCatalog} AuditCatalog
 */

/**
 * The columns: the operation and the channel by the names the server gives (SC-2026-032), the address the request
 * came from, and «Ver» to open the whole record.
 * @param {AuditCatalog | undefined} catalog
 * @param {(record: AuditRecord) => void} onOpen
 * @returns {Array<import('./DataTable.js').Column<AuditRecord>>}
 */
function columns(catalog, onOpen) {
  return [
    { key: 'ts', label: 'Fecha y hora', nowrap: true, render: (record) => formatTimestamp(record.ts) },
    { key: 'user', label: 'Usuario', nowrap: true, render: (record) => record.user },
    { key: 'tool', label: 'Operación', render: (record) => html`<span title=${record.tool}>${labelOf(catalog?.operaciones, record.tool)}</span>` },
    {
      key: 'ids',
      label: 'Entradas',
      render: (record) =>
        record.ids.length ? html`<span class="flex flex-wrap gap-x-2 gap-y-1">${record.ids.map((id) => html`<${EntryRef} key=${id} id=${id} />`)}</span>` : '—',
    },
    {
      key: 'result',
      label: 'Resultado',
      nowrap: true,
      render: (record) =>
        record.result === 'ok'
          ? html`<${Badge} tone="ok">Correcto<//>`
          : html`<${Badge} tone="danger">Error<//> ${record.code ? html`<code>${record.code}</code>` : null}`,
    },
    { key: 'address', label: 'Dirección', nowrap: true, render: (record) => (record.address ? html`<code>${record.address}</code>` : '—') },
    { key: 'client', label: 'Canal', nowrap: true, render: (record) => labelOf(catalog?.canales, record.client) },
    // The reference wraps in two lines at most, so «Ver» stays on screen with long user names (SC-2026-042).
    {
      key: 'request',
      label: 'Referencia',
      render: (record) => (record.request_id ? html`<code class="inline-block min-w-36 wrap-anywhere">${record.request_id}</code>` : '—'),
    },
    {
      key: 'open',
      label: 'Registro',
      nowrap: true,
      render: (record) =>
        html`<${Button} variant="secondary" onClick=${() => onOpen(record)}>Ver<span class="sr-only"> el registro de ${formatTimestamp(record.ts)}</span><//>`,
    },
  ];
}

/**
 * The records of the audit trail, newest first.
 * @param {{ records: AuditRecord[], catalog?: AuditCatalog, onOpen: (record: AuditRecord) => void }} props
 */
export function AuditTable({ records, catalog, onOpen }) {
  return html`<${DataTable}
    caption="Registros de auditoría"
    columns=${columns(catalog, onOpen)}
    rows=${records}
    rowKey=${(/** @type {AuditRecord} */ record) => record.hash}
    empty="No hay registros con esos filtros."
  />`;
}
