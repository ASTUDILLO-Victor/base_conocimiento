// @ts-check
import { formatDate } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { Button } from '../atoms/Button.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';

/**
 * @typedef {{ estado: string, faltan?: string[], motivo?: string, comprobada_en?: string }} Evidence
 */

/** @type {Record<string, { tone: import('../atoms/Badge.js').Tone, label: string }>} */
const STATES = {
  comprobada: { tone: 'ok', label: 'Commits en la rama' },
  'no-encontrada': { tone: 'danger', label: 'Commits que no están en la rama' },
  'sin-acceso': { tone: 'warn', label: 'Sin acceso al repositorio' },
  'sin-comprobar': { tone: 'neutral', label: 'Sin comprobar todavía' },
};

/**
 * The state of an entry's evidence, as a badge (SC-2026-020): in the queue and in the entry.
 * @param {Evidence | undefined} evidence
 */
export function evidenceBadge(evidence) {
  if (!evidence) return null;
  const state = STATES[evidence.estado] ?? { tone: 'neutral', label: 'Sin comprobar todavía' };
  return html`<${Badge} tone=${state.tone} dot=${true}>${state.label}<//>`;
}

/**
 * Whether the commits a resolved change declares are on its branch (SC-2026-020): what the server found, what is
 * missing or why it could not tell, and «Comprobar ahora» for a reviewer. A change whose commits are not on its
 * branch is not verified: it is returned to its author.
 * @param {{ evidence?: Evidence, busy?: boolean, failure?: ReturnType<typeof import('../../core/errors.js').describeError> | null, onCheck: () => void }} props
 */
export function EvidenceBox({ evidence, busy = false, failure = null, onCheck }) {
  if (!evidence) return null;
  return html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-evidencia">
    <h2 id="entrada-evidencia" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Evidencia</h2>
    <p>${evidenceBadge(evidence)}${evidence.comprobada_en ? ` Comprobada el ${formatDate(evidence.comprobada_en)}.` : ''}</p>
    ${evidence.faltan?.length ? html`<p>No están en la rama: ${evidence.faltan.map((commit) => html`<code>${commit}</code> `)}</p>` : null}
    ${evidence.motivo ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${evidence.motivo}</p>` : null}
    ${evidence.estado === 'no-encontrada' ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Así no se verifica: devuélvala a su autor para que corrija la rama o los commits.</p>` : null}
    ${failure ? html`<${ErrorBanner} ...${failure} />` : null}
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${Button} variant="secondary" busy=${busy} onClick=${onCheck}>Comprobar ahora<//></div>
  </section>`;
}
