// @ts-check
import { labelOf } from '../../core/audit.js';
import { formatTimestamp } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { Button } from '../atoms/Button.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { Heading } from '../atoms/Heading.js';
import { Link } from '../atoms/Link.js';
import { KeyValueList } from '../molecules/KeyValueList.js';

/**
 * @typedef {import('../../core/types.js').AuditRecord} AuditRecord
 * @typedef {import('../../core/audit.js').AuditCatalog} AuditCatalog
 */

/** The names the audit trail gives the server and the console when there is no person behind a record. */
const NOT_A_PERSON = new Set(['servidor', 'desconocido', '']);

/** A value or a dash. @param {unknown} value */
const orDash = (value) => (value === undefined || value === null || value === '' ? '—' : String(value));

/**
 * One record of the audit trail, whole (SC-2026-032): who, from where and through what, the operation by its
 * name and its internal one, the entries it touched and the person's page, the commit and the hashes of the
 * chain, and what a bulk write or a change of the configuration did.
 * @param {{ record: AuditRecord, catalog?: AuditCatalog, onClose: () => void }} props
 */
export function AuditRecordDetail({ record, catalog, onClose }) {
  const items = [
    { label: 'Fecha y hora', value: formatTimestamp(record.ts) },
    {
      label: 'Usuario',
      value: NOT_A_PERSON.has(record.user)
        ? orDash(record.user)
        : html`<${Link} to=${`/usuarios/${encodeURIComponent(record.user)}`}>${record.user}<//> (${orDash(record.role)})`,
    },
    { label: 'Operación', value: html`${labelOf(catalog?.operaciones, record.tool)} <code>${record.tool}</code>` },
    {
      label: 'Resultado',
      value:
        record.result === 'ok'
          ? html`<${Badge} tone="ok">Correcto<//>`
          : html`<${Badge} tone="danger">Error<//> ${record.code ? html`<code>${record.code}</code>` : null}`,
    },
    { label: 'Canal', value: labelOf(catalog?.canales, record.client) },
    { label: 'Dirección de origen', value: record.address ? html`<code>${record.address}</code>` : 'sin dirección (consola, servidor o registro anterior)' },
    {
      label: 'Entradas',
      value: record.ids.length
        ? html`<span class="flex flex-wrap gap-x-2 gap-y-1">${record.ids.map((id) => html`<${EntryRef} key=${id} id=${id} />`)}</span>`
        : '—',
    },
    { label: 'Commit del vault', value: record.commit ? html`<code>${record.commit}</code>` : '—' },
    { label: 'Versión que servía', value: record.served ? html`<code>${record.served}</code>` : '—' },
    { label: 'Referencia', value: record.request_id ? html`<code>${record.request_id}</code>` : '—' },
    ...(record.confirmada ? [{ label: 'Sesión', value: 'confirmada con el segundo factor' }] : []),
    ...(record.veredicto ? [{ label: 'Veredicto', value: record.veredicto }] : []),
    ...(record.counts
      ? [
          {
            label: 'Cantidades',
            value: Object.entries(record.counts)
              .map(([key, count]) => `${key}: ${count}`)
              .join(', '),
          },
        ]
      : []),
    ...(record.cambios
      ? [
          {
            label: 'Cambios',
            value: html`<ul>
              ${record.cambios.map(
                (change) =>
                  html`<li key=${change.clave}><code>${change.clave}</code>: ${JSON.stringify(change.antes)} → ${JSON.stringify(change.despues)}</li>`,
              )}
            </ul>`,
          },
        ]
      : []),
    { label: 'Huella', value: html`<code>${record.hash}</code> ${record.v === 2 ? '(con clave)' : '(SHA-256, sin clave)'}` },
    { label: 'Huella anterior', value: html`<code>${record.prev}</code>` },
  ];
  return html`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="auditoria-detalle">
    <${Heading} level=${3} id="auditoria-detalle">Registro del ${formatTimestamp(record.ts)}<//>
    <${KeyValueList} items=${items} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${Button} variant="secondary" onClick=${onClose}>Cerrar<//></div>
  </section>`;
}
