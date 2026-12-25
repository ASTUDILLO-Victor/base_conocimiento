// @ts-check
import { goalText, savedReportLink } from '../../core/indicators.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { Link } from '../atoms/Link.js';
import { DataTable } from './DataTable.js';

/** @typedef {import('../../core/indicators.js').Goal} Goal */
/** @typedef {import('../../core/indicators.js').Missing} Missing */

const CARD =
  'group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none';
const TITLE = 'mt-0 mb-1 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance]';

/**
 * «Lo que falta documentar» (SC-2026-059): the searches that found nothing, by week and by project, with the requests
 * still open there (SC-2026-058). Never what was searched nor who.
 * @param {{ missing: Missing }} props
 */
export function IndicatorsMissing({ missing }) {
  const weeks = missing.semanas.map((week) => `${week.semana}: ${week.cuantas}`).join(' · ');
  return html`<section class=${CARD} aria-labelledby="indicadores-falta">
    <h2 id="indicadores-falta" class=${TITLE}>Lo que falta documentar</h2>
    <p class="text-nota text-suave">Búsquedas sin resultado por semana (sin guardar qué se buscó ni quién): ${weeks || 'ninguna'}.</p>
    <${DataTable}
      caption="Búsquedas sin resultado y solicitudes abiertas por proyecto"
      columns=${[
        {
          key: 'proyecto',
          label: 'Proyecto',
          render: (/** @type {Missing['por_proyecto'][number]} */ row) => (row.proyecto === 'sin-proyecto' ? 'Sin proyecto' : row.proyecto),
        },
        {
          key: 'cuantas',
          label: 'Búsquedas sin resultado',
          sort: (/** @type {Missing['por_proyecto'][number]} */ row) => row.cuantas,
          render: (/** @type {Missing['por_proyecto'][number]} */ row) => String(row.cuantas),
        },
        { key: 'solicitudes', label: 'Solicitudes abiertas', render: (/** @type {Missing['por_proyecto'][number]} */ row) => String(row.solicitudes_abiertas) },
      ]}
      rows=${missing.por_proyecto}
      rowKey=${(/** @type {Missing['por_proyecto'][number]} */ row) => row.proyecto}
      empty="Ninguna búsqueda quedó sin resultado en estas semanas."
    />
  </section>`;
}

/**
 * The goals the administrator set (SC-2026-059), each with its value now and whether it is met.
 * @param {{ goals: Goal[] }} props
 */
export function IndicatorsGoals({ goals }) {
  return html`<section class=${CARD} aria-labelledby="indicadores-metas">
    <h2 id="indicadores-metas" class=${TITLE}>Metas</h2>
    <ul class="grid gap-1 p-0 list-none">
      ${goals.map(
        (goal) => html`<li key=${goal.clave} class="flex flex-wrap items-baseline gap-2">
          <${Badge} tone=${goal.cumple ? 'ok' : 'warn'} dot=${true}>${goal.cumple ? 'Se cumple' : 'No se cumple'}<//>
          <span>${goalText(goal)}</span>
        </li>`,
      )}
    </ul>
  </section>`;
}

/**
 * The monthly reports the server saved (SC-2026-059): each opens as it was made.
 * @param {{ reports: Array<{ mes: string, generado: string }> }} props
 */
export function SavedReports({ reports }) {
  return html`<section class=${CARD} aria-labelledby="indicadores-informes">
    <h2 id="indicadores-informes" class=${TITLE}>Informes guardados</h2>
    ${
      reports.length
        ? html`<ul class="flex flex-wrap gap-2 p-0 list-none">${reports.map((report) => html`<li key=${report.mes}><${Link} to=${savedReportLink(report.mes)} variant="secondary">${report.mes}<//></li>`)}</ul>`
        : html`<p class="text-nota text-suave">El servidor guarda el informe del mes anterior el día 1 de cada mes.</p>`
    }
  </section>`;
}
