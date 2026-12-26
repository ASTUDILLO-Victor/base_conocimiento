// @ts-check
import { TypeMark } from '../atoms/Avatar.js';
import { priorityReason } from '../../core/verification.js';
import { Badge } from '../atoms/Badge.js';
import { Link } from '../atoms/Link.js';
import { StatusBadge } from '../atoms/StatusBadge.js';
import { AssignedCell } from '../molecules/AssignedCell.js';
import { RowTitle } from '../molecules/RowTitle.js';
import { DataTable } from './DataTable.js';
import { evidenceBadge } from './EvidenceBox.js';
import { typeLabel } from '../../core/entries.js';
import { formatDay, plural } from '../../core/format.js';
import { html } from '../../core/html.js';

/**
 * @typedef {{ resultado: string, nota?: string, por: string, en: string }} QueueReport
 * @typedef {{ id: string, titulo: string, tipo: string, proyecto?: string, modulo?: string, autor: string, estado?: string, creado: string, espera_desde?: string, dias_en_espera: number, version: string, reportada?: QueueReport[], evidencia?: import('./EvidenceBox.js').Evidence, propuesta_pendiente?: string, asignado?: string, vence_el?: string, vencido?: boolean, prioridad?: number, motivo?: string[], tabla_cambiada?: { tabla: string, fecha: string } }} QueueRow
 * @typedef {import('./DataTable.js').Column<QueueRow>} QueueColumn
 */

/**
 * What its consumers reported of an entry that is in the queue for that (SC-2026-034): the mark and, on
 * hovering it, who said what.
 * @param {QueueReport[] | undefined} reports
 */
export function reportedMark(reports) {
  if (!reports?.length) return null;
  const said = reports.map((report) => `${report.por} (${report.resultado}): ${report.nota ?? ''}`).join('\n');
  return html`<${Badge} tone="warn" dot=${true}><span title=${said}>Reportada</span><//>`;
}
/**
 * The mark of an entry with a proposal waiting (SC-2026-022), with the link to it: whoever verifies it knows a change on
 * it is pending.
 * @param {string | undefined} proposal
 */
export function pendingProposalMark(proposal) {
  if (!proposal) return null;
  return html`<${Badge} tone="info" dot=${true}><${Link} to=${`/propuestas/${proposal}`}>Propuesta pendiente<//><//>`;
}
/** @type {QueueColumn[]} */
const BASE_COLUMNS = [
  {
    key: 'entrada',
    label: 'Entrada',
    render: (
      row,
    ) => html`<${RowTitle} mark=${html`<${TypeMark} type=${row.tipo} />`} to=${`/entradas/${row.id}`} title=${row.titulo} id=${row.id} /> ${reportedMark(row.reportada)} ${evidenceBadge(row.evidencia)}
        ${row.tabla_cambiada ? html`<${Badge} tone="warn" dot=${true}>Su tabla cambió el ${row.tabla_cambiada.fecha}<//>` : null}
        ${pendingProposalMark(row.propuesta_pendiente)}
        ${priorityReason(row) ? html`<span class="block text-nota text-suave" title="Por qué está arriba">${priorityReason(row)}</span>` : null}`,
  },
  { key: 'tipo', label: 'Tipo', nowrap: true, render: (row) => typeLabel(row.tipo) },
  { key: 'proyecto', label: 'Proyecto', nowrap: true, render: (row) => row.proyecto ?? '—' },
  { key: 'modulo', label: 'Módulo', nowrap: true, render: (row) => row.modulo ?? '—' },
  { key: 'autor', label: 'Autor', nowrap: true, render: (row) => row.autor || '—' },
  { key: 'estado', label: 'Estado', nowrap: true, render: (row) => html`<${StatusBadge} value=${row.estado} />` },
  {
    key: 'espera',
    label: 'En espera',
    nowrap: true,
    render: (row) => html`<span title=${`Desde el ${formatDay(row.espera_desde ?? row.creado)}`}>${plural(row.dias_en_espera, 'día', 'días')}</span>`,
  },
];
/**
 * The knowledge that waits for a reviewer (SC-2026-018), the oldest first: who wrote it and how long it has waited, who
 * answers for it and until when (SC-2026-052). The row offers no verdict: the reviewer opens the entry, reads it, and
 * gives it there; it may give it to another person (`onReassign`).
 * @param {{ rows: QueueRow[], onReassign?: (row: QueueRow) => void }} props
 */
export function VerificationQueueTable({ rows, onReassign }) {
  /** @type {QueueColumn} */
  const assigned = {
    key: 'asignado',
    label: 'Asignado',
    render: (row) =>
      html`<${AssignedCell} asignado=${row.asignado} venceEl=${row.vence_el} vencido=${row.vencido} onReassign=${onReassign ? () => onReassign(row) : undefined} />`,
  };
  return html`<${DataTable}
    caption="Conocimiento por verificar"
    columns=${[...BASE_COLUMNS, assigned]}
    rows=${rows}
    rowKey=${(/** @type {QueueRow} */ row) => row.id}
    empty="No hay conocimiento esperando verificación con esos filtros."
  />`;
}
