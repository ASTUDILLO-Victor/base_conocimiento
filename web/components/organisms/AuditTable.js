// @ts-check
import { formatTimestamp, shortSha } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { DataTable } from './DataTable.js';

/** @typedef {import('../../core/types.js').AuditRecord} AuditRecord */

/** Where each request came from (`client` in the audit trail). */
const CHANNELS = { http: 'MCP', stdio: 'MCP local', cli: 'CLI', scheduler: 'Servidor', panel: 'Panel' };

/** @param {string | undefined} client */
function channelLabel(client) {
  return client ? (CHANNELS[/** @type {keyof typeof CHANNELS} */ (client)] ?? client) : '—';
}

/** @type {Array<import('./DataTable.js').Column<AuditRecord>>} */
const COLUMNS = [
  { key: 'ts', label: 'Fecha y hora', nowrap: true, render: (record) => formatTimestamp(record.ts) },
  { key: 'user', label: 'Usuario', nowrap: true, render: (record) => record.user },
  { key: 'client', label: 'Canal', nowrap: true, render: (record) => channelLabel(record.client) },
  { key: 'tool', label: 'Operación', nowrap: true, render: (record) => html`<code>${record.tool}</code>` },
  {
    key: 'ids',
    label: 'Entradas',
    render: (record) => (record.ids.length ? html`<span class="kb-refs">${record.ids.map((id) => html`<${EntryRef} key=${id} id=${id} />`)}</span>` : '—'),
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
  { key: 'commit', label: 'Commit', nowrap: true, render: (record) => (record.commit ? html`<code>${shortSha(record.commit)}</code>` : '—') },
  { key: 'request', label: 'Referencia', nowrap: true, render: (record) => (record.request_id ? html`<code>${record.request_id}</code>` : '—') },
];

/** The records of the audit trail, newest first. @param {{ records: AuditRecord[] }} props */
export function AuditTable({ records }) {
  return html`<${DataTable}
    caption="Registros de auditoría"
    columns=${COLUMNS}
    rows=${records}
    rowKey=${(/** @type {AuditRecord} */ record) => record.hash}
    empty="No hay registros con esos filtros."
  />`;
}
