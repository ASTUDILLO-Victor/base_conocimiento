// @ts-check
import { Input } from '../components/atoms/Input.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { IndicatorsToday } from '../components/organisms/IndicatorsToday.js';
import { IndicatorsWeeks } from '../components/organisms/IndicatorsWeeks.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { html, useState } from '../core/html.js';
import { indicatorsPath, previousMonth } from '../core/indicators.js';
import { hasRole } from '../core/roles.js';
import { useApi } from '../hooks/useApi.js';
import { useSession } from '../hooks/useSession.js';
import { helpFor } from '../core/help.js';

/**
 * Sistema → Indicadores (SC-2026-034): the base as of today and, per week, who wrote, who read, the verdicts
 * and the reports. The numbers per person and the month's report are the administrator's.
 */
export function IndicatorsPage() {
  const session = useSession();
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');
  const [proyecto, setProyecto] = useState('');
  /** @type {import('../hooks/useApi.js').ApiState<import('../core/indicators.js').Indicators>} */
  const data = useApi(indicatorsPath({ desde, hasta, proyecto }));
  const admin = hasRole(session?.user.role ?? 'lector', 'admin');
  const actions = admin ? html`<${Link} to=${`/indicadores/informe?mes=${previousMonth(new Date())}`} variant="secondary">Informe del mes<//>` : null;
  return html`<${PageTemplate}
    help=${helpFor('/indicadores')} title="Indicadores" actions=${actions}>
    <div class="items-center flex flex-wrap gap-2">
      <${Field} id="indicadores-desde" label="Desde"><${Input} id="indicadores-desde" type="date" value=${desde} onInput=${setDesde} /><//>
      <${Field} id="indicadores-hasta" label="Hasta"><${Input} id="indicadores-hasta" type="date" value=${hasta} onInput=${setHasta} /><//>
      <${Field} id="indicadores-proyecto" label="Proyecto" hint="Vacío: todos los que usted ve">
        <${Input} id="indicadores-proyecto" value=${proyecto} onInput=${setProyecto} describedBy="indicadores-proyecto-hint" />
      <//>
    </div>
    ${data.error ? html`<${ErrorBanner} ...${data.error} onRetry=${data.reload} />` : null}
    ${
      data.data
        ? html`<${IndicatorsToday} today=${data.data.actual} /><${IndicatorsWeeks} weeks=${data.data.semanas} />`
        : data.loading
          ? html`<${Spinner} label="Midiendo la base" />`
          : null
    }
  <//>`;
}
