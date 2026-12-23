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
  return html`<section class="grid gap-3 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0" aria-labelledby="entrada-evidencia">
    <h2 id="entrada-evidencia" class="m-0 text-lg font-semibold">Evidencia</h2>
    <p>${evidenceBadge(evidence)}${evidence.comprobada_en ? ` Comprobada el ${formatDate(evidence.comprobada_en)}.` : ''}</p>
    ${evidence.faltan?.length ? html`<p>No están en la rama: ${evidence.faltan.map((commit) => html`<code>${commit}</code> `)}</p>` : null}
    ${evidence.motivo ? html`<p class="text-ink-muted">${evidence.motivo}</p>` : null}
    ${evidence.estado === 'no-encontrada' ? html`<p class="text-ink-muted">Así no se verifica: devuélvala a su autor para que corrija la rama o los commits.</p>` : null}
    ${failure ? html`<${ErrorBanner} ...${failure} />` : null}
    <div class="items-center flex flex-wrap gap-2"><${Button} variant="secondary" busy=${busy} onClick=${onCheck}>Comprobar ahora<//></div>
  </section>`;
}
