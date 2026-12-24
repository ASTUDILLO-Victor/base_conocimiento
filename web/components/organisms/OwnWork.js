// @ts-check
import { formatDate } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { Heading } from '../atoms/Heading.js';

/**
 * @typedef {{ id: string, titulo: string, estado_propuesta: string, tipo_cambio?: string, entrada?: string, fecha_revision: string | null, resolucion: string | null }} OwnProposal
 * @typedef {{ id: string, titulo: string, proyecto: string | null, motivo: string, devuelta_por: string, fecha: string }} ReturnedEntry
 */

/** @type {Record<string, { tone: 'ok' | 'warn' | 'danger' | 'neutral', label: string }>} */
const PROPOSAL_STATE = {
  pendiente: { tone: 'warn', label: 'Pendiente' },
  aprobada: { tone: 'ok', label: 'Aprobada' },
  rechazada: { tone: 'danger', label: 'Rechazada' },
};

/**
 * What is a contributor's or a reader's own in «Mi cuenta» (SC-2026-026), who reach no other page: what a reviewer
 * returned to them, with its reason, first; then what they proposed and how each was resolved. They fix and propose
 * from Claude Code; here they follow it.
 * @param {{ returned: ReturnedEntry[], proposals: OwnProposal[], total: number }} props
 */
export function OwnWork({ returned, proposals, total }) {
  return html`<section class="kb-card kb-stack" aria-labelledby="devueltas-titulo">
      <${Heading} level=${2} id="devueltas-titulo">Devueltas a usted<//>
      ${
        returned.length
          ? html`<p class="kb-muted">Un revisor las devolvió: corríjalas desde Claude Code y vuelven a la cola de verificación.</p>
              <ul class="kb-ref-list">
                ${returned.map(
                  (entry) => html`<li key=${entry.id}>
                    <code class="kb-path">${entry.id}</code> · ${entry.titulo}
                    <p class="kb-muted">Devuelta por ${entry.devuelta_por || 'un revisor'}${entry.fecha ? ` el ${formatDate(entry.fecha)}` : ''}: ${entry.motivo}</p>
                  </li>`,
                )}
              </ul>`
          : html`<p class="kb-muted">Nada devuelto.</p>`
      }
    </section>
    <section class="kb-card kb-stack" aria-labelledby="propuestas-titulo">
      <${Heading} level=${2} id="propuestas-titulo">Mis propuestas<//>
      ${
        proposals.length
          ? html`<ul class="kb-ref-list">
                ${proposals.map((proposal) => {
                  const state = PROPOSAL_STATE[proposal.estado_propuesta] ?? { tone: 'neutral', label: proposal.estado_propuesta };
                  return html`<li key=${proposal.id}>
                    <${Badge} tone=${state.tone} dot=${true}>${state.label}<//> <code class="kb-path">${proposal.id}</code> · ${proposal.titulo}
                    ${
                      proposal.resolucion
                        ? html`<p class="kb-muted">${proposal.fecha_revision ? `${formatDate(proposal.fecha_revision)}: ` : ''}${proposal.resolucion}</p>`
                        : null
                    }
                  </li>`;
                })}
              </ul>
              ${total > proposals.length ? html`<p class="kb-muted">Se muestran las ${proposals.length} más recientes de ${total}.</p>` : null}`
          : html`<p class="kb-muted">Todavía no propuso cambios.</p>`
      }
    </section>`;
}
