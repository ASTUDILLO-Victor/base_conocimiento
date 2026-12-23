// @ts-check
import { formatDate, plural } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';

const RESULTS = { util: 'Útil', incorrecta: 'Incorrecta', desactualizada: 'Desactualizada' };

/**
 * For a reviewer, in an entry (SC-2026-034): how many times it was read and what its consumers reported. A
 * report not attended yet is what put the entry in the queue; the next verdict attends it.
 * @param {{ reads?: number, lastRead?: string, reports?: import('../../core/types.js').EntryReport[] }} props
 */
export function EntryUsage({ reads, lastRead, reports = [] }) {
  if (reads === undefined) return null;
  return html`<section class="grid gap-3 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0" aria-labelledby="entrada-uso">
    <h2 id="entrada-uso" class="m-0 text-lg font-semibold">Uso</h2>
    <p>${reads ? `Leída ${plural(reads, 'vez', 'veces')}; la última, el ${formatDate(lastRead)}.` : 'Nadie la leyó todavía por MCP ni por el panel.'}</p>
    ${
      reports.length
        ? html`<ul class="grid list-disc gap-3 pl-10 [:where(&>*)]:my-0">
            ${reports.map(
              (report) => html`<li>
                <${Badge} tone=${report.resultado === 'util' ? 'ok' : report.atendido ? 'neutral' : 'warn'} dot=${true}>${RESULTS[report.resultado]}<//>
                ${' '}${report.por}, el ${formatDate(report.en)}${report.nota ? `: ${report.nota}` : ''}
                ${report.atendido ? html`<span class="text-ink-muted"> (atendido por ${report.atendido.por})</span>` : null}
              </li>`,
            )}
          </ul>`
        : html`<p class="text-ink-muted">Sin reportes de quienes la usaron.</p>`
    }
  </section>`;
}
