// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { IndicatorsToday } from '../components/organisms/IndicatorsToday.js';
import { IndicatorsWeeks } from '../components/organisms/IndicatorsWeeks.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { formatDateTime } from '../core/format.js';
import { html } from '../core/html.js';
import { previousMonth, reportPath } from '../core/indicators.js';
import { IndicatorsGoals, IndicatorsMissing } from '../components/organisms/IndicatorsMissing.js';
import { useApi } from '../hooks/useApi.js';

/**
 * «Informe del mes» (SC-2026-034): the weeks of a month and the base as of today, to print or save as PDF from
 * the browser and hand to the management (administrator).
 * @param {{ params: Record<string, string> }} props
 */
export function MonthReportPage({ params }) {
  const month = /^\d{4}-\d{2}$/.test(params['mes'] ?? '') ? String(params['mes']) : previousMonth(new Date());
  // A saved report opens as it was made (SC-2026-059); otherwise it is made now.
  const saved = params['guardado'] === '1';
  /** @type {import('../hooks/useApi.js').ApiState<import('../core/indicators.js').Indicators & { mes: string, generado: string }>} */
  const report = useApi(reportPath(month, saved));
  const actions = html`<${Button} variant="secondary" onClick=${() => window.print()}>Imprimir o guardar en PDF<//>`;
  return html`<${PageTemplate} title=${saved ? `Informe de ${month} (guardado)` : `Informe de ${month}`} actions=${actions}>
    ${report.error ? html`<${ErrorBanner} ...${report.error} onRetry=${report.reload} />` : null}
    ${
      report.data
        ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Del ${report.data.desde} al ${report.data.hasta}; generado el ${formatDateTime(report.data.generado)}. Lo de «hoy» es el estado de la base al generarlo.</p>
            ${report.data.metas?.length ? html`<${IndicatorsGoals} goals=${report.data.metas} />` : null}
            <${IndicatorsToday} today=${report.data.actual} />
            <${IndicatorsWeeks} weeks=${report.data.semanas} />
            ${report.data.sin_resultado ? html`<${IndicatorsMissing} missing=${report.data.sin_resultado} />` : null}`
        : report.loading
          ? html`<${Spinner} label="Armando el informe" />`
          : null
    }
  <//>`;
}
