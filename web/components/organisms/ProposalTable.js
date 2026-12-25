// @ts-check
import { TypeMark } from '../atoms/Avatar.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { AssignedCell } from '../molecules/AssignedCell.js';
import { ProposalState } from '../molecules/ProposalState.js';
import { RowTitle } from '../molecules/RowTitle.js';
import { VerificationBadge } from '../molecules/VerificationBadge.js';
import { DataTable } from './DataTable.js';
import { linkedId } from '../../core/entries.js';
import { formatDay, plural } from '../../core/format.js';
import { html } from '../../core/html.js';
import { approvalsLeft, changeLabel } from '../../core/proposals.js';

/** @typedef {import('../../core/types.js').ProposalSummary} ProposalSummary */

/** @type {Array<import('./DataTable.js').Column<ProposalSummary>>} */
const COLUMNS = [
  {
    key: 'propuesta',
    label: 'Propuesta',
    render: (row) => html`<${RowTitle} mark=${html`<${TypeMark} type=${'propuesta'} />`} to=${`/propuestas/${row.id}`} title=${row.titulo} id=${row.id} />`,
  },
  { key: 'cambio', label: 'Cambio', nowrap: true, render: (row) => changeLabel(row.tipo_cambio) },
  {
    key: 'entrada',
    label: 'Entrada',
    nowrap: true,
    // A proposal of creation has no entry until it is approved: its title says what it would create.
    render: (row) => {
      if (row.entrada) return html`<${EntryRef} id=${row.entrada} />`;
      return row.titulo_propuesto
        ? html`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${row.titulo_propuesto}</span>`
        : '—';
    },
  },
  // Whether its entry is verified (SC-2026-022): a proposal on a verified entry changes what a reviewer checked.
  {
    key: 'verificacion',
    label: 'Verificación de la entrada',
    nowrap: true,
    render: (row) => (row.verificacion_entrada ? html`<${VerificationBadge} value=${row.verificacion_entrada} />` : '—'),
  },
  {
    key: 'solicitante',
    label: 'Solicitante',
    nowrap: true,
    render: (row) => {
      const id = linkedId(row.solicitante);
      return id ? html`<${EntryRef} id=${id} />` : '—';
    },
  },
  {
    key: 'estado',
    label: 'Estado',
    nowrap: true,
    // What a delicate change still needs, under its state (SC-2026-063).
    render: (row) =>
      html`<${ProposalState} value=${row.estado_propuesta} />${approvalsLeft(row) ? html`<span class="block text-nota text-aviso">${approvalsLeft(row)}</span>` : null}`,
  },
  // How long a pending one has been waiting, since it was made (SC-2026-050); a decided one does not wait.
  { key: 'espera', label: 'Espera', nowrap: true, render: (row) => (row.dias_en_espera === undefined ? '—' : plural(row.dias_en_espera, 'día', 'días')) },
  { key: 'actualizado', label: 'Actualizada', nowrap: true, render: (row) => formatDay(row.actualizado) },
];
/**
 * Proposals of change, each with a link to review it and, while pending, who answers for it and until when
 * (SC-2026-052), with the way to give it to another person (`onReassign`).
 * @param {{ proposals: ProposalSummary[], onReassign?: (row: ProposalSummary) => void }} props
 */
export function ProposalTable({ proposals, onReassign }) {
  /** @type {import('./DataTable.js').Column<ProposalSummary>} */
  const assigned = {
    key: 'asignado',
    label: 'Asignado',
    render: (row) =>
      row.estado_propuesta === 'pendiente'
        ? html`<${AssignedCell} asignado=${row.asignado} venceEl=${row.vence_el} vencido=${row.vencido} onReassign=${onReassign ? () => onReassign(row) : undefined} />`
        : '—',
  };
  return html`<${DataTable}
    caption="Propuestas"
    columns=${[...COLUMNS, assigned]}
    rows=${proposals}
    rowKey=${(/** @type {ProposalSummary} */ row) => row.id}
    empty="No hay propuestas con esos filtros."
  />`;
}
