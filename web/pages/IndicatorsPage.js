// @ts-check
import { Input } from '../components/atoms/Input.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { Ring, WeekBars } from '../components/molecules/Charts.js';
import { IndicatorsGoals, IndicatorsMissing, SavedReports } from '../components/organisms/IndicatorsMissing.js';
import { IndicatorsToday } from '../components/organisms/IndicatorsToday.js';
import { IndicatorsWeeks, WEEK_SERIES, weekRow } from '../components/organisms/IndicatorsWeeks.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { helpFor } from '../core/help.js';
import { html, useState } from '../core/html.js';
import { indicatorsPath, previousMonth } from '../core/indicators.js';
import { hasRole } from '../core/roles.js';
import { useApi } from '../hooks/useApi.js';
import { useSession } from '../hooks/useSession.js';

/**
 * Sistema → Indicadores (SC-2026-034): the base as of today and, per week, who wrote, who read, the verdicts
 * and the reports. The numbers per person and the month's report are the administrator's.
 */
export function IndicatorsPage() {
  const session = useSession();
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [proyecto, setProyecto] = useState('');
  const data = useApi(indicatorsPath({ desde, hasta, proyecto }));
  const admin = hasRole(session?.user.role ?? 'lector', 'admin');
  // The monthly reports the server saved (SC-2026-059): the administrator's.
  /** @type {import('../hooks/useApi.js').ApiState<{ informes: Array<{ mes: string, generado: string }> }>} */
  const saved = useApi(admin ? '/indicators/reports' : null);
  const actions = admin ? html`<${Link} to=${`/indicadores/informe?mes=${previousMonth(new Date())}`} variant="secondary">Informe del mes<//>` : null;
  return html`<${PageTemplate}
    help=${helpFor('/indicadores')} title="Indicadores" actions=${actions}>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Field} id="indicadores-desde" label="Desde"><${Input} id="indicadores-desde" type="date" value=${desde} onInput=${setDesde} /><//>
      <${Field} id="indicadores-hasta" label="Hasta"><${Input} id="indicadores-hasta" type="date" value=${hasta} onInput=${setHasta} /><//>
      <${Field} id="indicadores-proyecto" label="Proyecto" hint="Vacío: todos los que usted ve">
        <${Input} id="indicadores-proyecto" value=${proyecto} onInput=${setProyecto} describedBy="indicadores-proyecto-hint" />
      <//>
    </div>
    ${data.error ? html`<${ErrorBanner} ...${data.error} onRetry=${data.reload} />` : null}
    ${
      data.data
        ? html`<div class="group/grid grid items-start gap-2.5 [grid-template-columns:repeat(auto-fit,_minmax(min(12.5rem,_100%),_1fr))]">
              ${[
                ['Conocimiento verificado', data.data.actual.confianza.verificadas, data.data.actual.confianza.conocimiento, 'verificacion'],
                ['Personas con el kit al día', data.data.actual.adopcion.con_kit_al_dia, data.data.actual.adopcion.personas, 'usuarios'],
                ['Módulos con conocimiento', data.data.actual.cobertura.modulos_con_conocimiento, data.data.actual.cobertura.modulos, 'grafos'],
                [
                  'Tablas con descripción',
                  data.data.actual.cobertura.tablas_con_descripcion.descritas,
                  data.data.actual.cobertura.tablas_con_descripcion.tablas,
                  'servidor',
                ],
              ].map(
                ([label, part, total, section]) =>
                  html`<div key=${label} class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-seccion=${section}><${Ring} size=${78} part=${part} total=${total} label=${label} detail=${`${Number(part).toLocaleString('es-EC')} de ${Number(total).toLocaleString('es-EC')}`} /></div>`,
              )}
            </div>
            <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="indicadores-semanas"><h2 id="indicadores-semanas" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Semana a semana</h2><${WeekBars} label="Semana a semana" series=${WEEK_SERIES} rows=${data.data.semanas.map(weekRow)} /></section>
            ${data.data.metas?.length ? html`<${IndicatorsGoals} goals=${data.data.metas} />` : null}
            <${IndicatorsToday} today=${data.data.actual} /><${IndicatorsWeeks} weeks=${data.data.semanas} />
            ${data.data.sin_resultado ? html`<${IndicatorsMissing} missing=${data.data.sin_resultado} />` : null}
            ${saved.data ? html`<${SavedReports} reports=${saved.data.informes} />` : null}`
        : data.loading
          ? html`<${Spinner} label="Midiendo la base" />`
          : null
    }
  <//>`;
}
