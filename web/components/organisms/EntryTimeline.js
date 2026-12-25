// @ts-check
import { formatDate } from '../../core/format.js';
import { html } from '../../core/html.js';
import { useApi } from '../../hooks/useApi.js';
import { Spinner } from '../atoms/Spinner.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';

/**
 * @typedef {{ tipo: string, en: string, quien?: string, commit?: string, detalle: string, nota?: string }} TimelineEvent
 */

/** What each kind of event is called in the trace (SC-2026-045). */
export const EVENT_LABELS = /** @type {Record<string, string>} */ ({
  registrada: 'Registro',
  estado: 'Estado',
  commits: 'Commits',
  evidencia: 'Evidencia',
  veredicto: 'Veredicto',
  correccion: 'Corrección',
  decision: 'Decisión',
  integracion: 'Integración',
});

/**
 * One line of the trace: when, what, who and in which commit, with the note of a verdict or a decision.
 * @param {TimelineEvent} event
 * @param {number} index
 */
export function timelineItem(event, index) {
  return html`<li key=${index} class="grid gap-0.5 pl-4 border-l-2 border-linea">
    <span class="text-nota text-suave">${formatDate(event.en)} · ${EVENT_LABELS[event.tipo] ?? event.tipo}${event.quien ? ` · ${event.quien}` : ''}</span>
    <span>${event.detalle}${event.commit ? html` <code class="text-nota">${event.commit.slice(0, 8)}</code>` : null}</span>
    ${event.nota ? html`<span class="text-nota text-suave wrap-anywhere">${event.nota}</span>` : null}
  </li>`;
}

/**
 * The trace of an entry (SC-2026-045), for a reviewer: registered, each change of state, the evidence, each verdict
 * with its note, each correction after a return and the integration; of a proposal, who proposed, who decided and the
 * commit that applied it. Oldest first.
 * @param {{ id: string }} props
 */
export function EntryTimeline({ id }) {
  /** @type {import('../../hooks/useApi.js').ApiState<{ eventos: TimelineEvent[] }>} */
  const trace = useApi(`/entries/${encodeURIComponent(id)}/timeline`);
  return html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0" aria-labelledby="entrada-trazabilidad">
    <h2 id="entrada-trazabilidad" class="m-0 leading-6 font-titulo text-[1.0625rem]">Trazabilidad</h2>
    ${trace.error ? html`<${ErrorBanner} ...${trace.error} onRetry=${trace.reload} />` : null}
    ${
      trace.data
        ? trace.data.eventos.length
          ? html`<ol class="grid gap-3 p-0 list-none">${trace.data.eventos.map(timelineItem)}</ol>`
          : html`<p class="text-suave">Todavía no hay nada que contar.</p>`
        : trace.loading
          ? html`<${Spinner} label="Leyendo su historia" />`
          : null
    }
  </section>`;
}
