// @ts-check
import { typeLabel } from '../../core/entries.js';
import { formatDateTime } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Link } from '../atoms/Link.js';
import { DataTable } from './DataTable.js';

/** @typedef {import('../../core/types.js').DeletedEntry} DeletedEntry */

/**
 * The entries removed from the vault (SC-2026-027): which one, who removed it and when, and why, from the proposal that
 * did it. «Restaurar» is the administrator's; without `onRestore` it is not offered.
 * @param {{ rows: DeletedEntry[], onRestore?: (row: DeletedEntry) => void }} props
 */
export function DeletedEntriesTable({ rows, onRestore }) {
  /** @type {Array<import('./DataTable.js').Column<DeletedEntry>>} */
  const columns = [
    { key: 'entrada', label: 'Entrada', render: (row) => html`<strong>${row.titulo}</strong><br /><code>${row.id}</code>` },
    { key: 'tipo', label: 'Tipo', nowrap: true, render: (row) => typeLabel(row.tipo) },
    {
      key: 'eliminada',
      label: 'Eliminada',
      nowrap: true,
      render: (row) =>
        html`${formatDateTime(row.eliminada_en)}<br /><span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${row.eliminada_por}</span>`,
    },
    {
      key: 'motivo',
      label: 'Motivo',
      render: (row) => html`${row.motivo ?? '—'}${row.propuesta ? html`<br /><${Link} to=${`/propuestas/${row.propuesta}`}>${row.propuesta}<//>` : null}`,
    },
    ...(onRestore
      ? [
          {
            key: 'accion',
            label: 'Acción',
            nowrap: true,
            render: (/** @type {DeletedEntry} */ row) => html`<${Button} variant="secondary" size="sm" onClick=${() => onRestore(row)}>Restaurar<//>`,
          },
        ]
      : []),
  ];
  return html`<${DataTable}
    caption="Entradas eliminadas"
    columns=${columns}
    rows=${rows}
    rowKey=${(/** @type {DeletedEntry} */ row) => row.id}
    empty="No hay entradas eliminadas en estas páginas."
  />`;
}
