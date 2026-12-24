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
  return html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-uso">
    <h2 id="entrada-uso" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Uso</h2>
    <p>${reads ? `Leída ${plural(reads, 'vez', 'veces')}; la última, el ${formatDate(lastRead)}.` : 'Nadie la leyó todavía por MCP ni por el panel.'}</p>
    ${
      reports.length
        ? html`<ul class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            ${reports.map(
              (report) => html`<li>
                <${Badge} tone=${report.resultado === 'util' ? 'ok' : report.atendido ? 'neutral' : 'warn'} dot=${true}>${RESULTS[report.resultado]}<//>
                ${' '}${report.por}, el ${formatDate(report.en)}${report.nota ? `: ${report.nota}` : ''}
                ${report.atendido ? html`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota"> (atendido por ${report.atendido.por})</span>` : null}
              </li>`,
            )}
          </ul>`
        : html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin reportes de quienes la usaron.</p>`
    }
  </section>`;
}
