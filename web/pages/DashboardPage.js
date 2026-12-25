// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Heading } from '../components/atoms/Heading.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { HomeScene } from '../components/molecules/Illustrations.js';
import { Ring, WeekBars } from '../components/molecules/Charts.js';
import { KeyValueList } from '../components/molecules/KeyValueList.js';
import { ServerLine } from '../components/molecules/ServerLine.js';
import { UserStatus } from '../components/molecules/UserStatus.js';
import { AttentionList, QuietChecks } from '../components/organisms/AttentionList.js';
import { MyDayAssigned } from './MyDayPage.js';
import { DashboardGraphs } from '../components/organisms/DashboardGraphs.js';
import { WEEK_SERIES, weekRow } from '../components/organisms/IndicatorsWeeks.js';
import { RecentSessions } from '../components/organisms/RecentSessions.js';
import { SecurityNotices } from '../components/organisms/SecurityNotices.js';
import { ServerNotices } from '../components/organisms/ServerNotices.js';
import { VaultOverview } from '../components/organisms/VaultOverview.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { attention } from '../core/dashboard.js';
import { formatDate, plural, projectsLabel, roleLabel } from '../core/format.js';
import { helpFor } from '../core/help.js';
import { html, useEffect, useState } from '../core/html.js';
import { administersServer } from '../core/roles.js';
import { useApi } from '../hooks/useApi.js';
import { useSession } from '../hooks/useSession.js';
import { useVaultActions } from '../hooks/useVaultActions.js';

/**
 * @typedef {import('../core/types.js').VaultReport} VaultReport
 */

/** How often Inicio asks for the state of the vault again, while the tab is on screen. */
const REFRESH_MS = 6e4;
/** A card of Inicio. */
const CARD =
  'group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none';
/** What Inicio shows while a part of it loads. */
const LOADING =
  'p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none';

/**
 * The start page (SC-2026-036): what the server reports about itself and the vault in figures; then two columns, each
 * as long as it needs, with nothing under them, so no gap opens between blocks (SC-2026-042, D1). The main one has
 * «Requiere su atención», the work that waits in the order to take it, the weeks, the recent sessions and the server in
 * one line, with its link to Servidor (D3). The side one has what is verified, the code graphs one tile under the other
 * (D2), «Todo en orden», the checks at zero, and the session. On a narrow screen the two make one column, and the line
 * of the server still goes at its foot.
 */
export function DashboardPage() {
  const session = useSession();
  const status = useApi('/status');
  const wholeServer = administersServer(session?.user);
  const health = useApi(wholeServer ? '/health' : null);
  const graphs = useApi('/graphs');
  const builder = useApi('/graphs/builder');
  const notices = useApi(wholeServer ? '/avisos-seguridad' : null);
  const sessions = useApi(wholeServer ? '/sessions/recent' : null);
  const review = useApi('/verification/review?limit=1');
  const [lastReport, setLastReport] = useState(
    /** @type {VaultReport | undefined} */
    (undefined),
  );
  useEffect(() => {
    if (status.data) setLastReport(status.data);
  }, [status.data]);
  const refresh = () => {
    status.reload();
    health.reload();
    graphs.reload();
    builder.reload();
    notices.reload();
    sessions.reload();
    review.reload();
  };
  useEffect(() => {
    const again = () => {
      if (document.visibilityState === 'visible') status.reload();
    };
    const timer = setInterval(again, REFRESH_MS);
    document.addEventListener('visibilitychange', again);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', again);
    };
  }, [status.reload]);
  const { sync } = useVaultActions(refresh);
  const report = status.data ?? lastReport;
  const user = session?.user;
  const { tasks, quiet } = attention(report, health.data, review.data?.total);
  const first = tasks.find((task) => task.to);
  const actions = html`${first ? html`<${Link} to=${first.to ?? '/'} variant="primary">Empezar por lo primero<//>` : null}
    <${Button} variant="secondary" busy=${health.loading} onClick=${refresh}>Actualizar<//>`;
  const measures = useApi('/indicators');
  // «Mi día» (SC-2026-052): what is assigned to the administrator, above what waits for anyone.
  /** @type {import('../hooks/useApi.js').ApiState<import('./MyDayPage.js').MyDay>} */
  const myDay = useApi('/me/dia');
  const hour = new Date().getHours();
  const greeting = `${hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches'}, ${(user?.name ?? '').split(' ')[0]}`;
  const waiting = tasks.length
    ? `Hay ${plural(tasks.length, 'cosa', 'cosas')} por atender. ${first ? `Lo primero: ${first.text}.` : ''}`
    : 'Todo está al día: nada espera a una persona.';
  return html`<${PageTemplate}
    title=${greeting}
    help=${helpFor('/')}
    description=${waiting}
    cover=${html`<${HomeScene} />`}
    actions=${actions}
  >
    ${status.error ? html`<${ErrorBanner} ...${status.error} onRetry=${status.reload} />` : null}
    ${health.error ? html`<${ErrorBanner} ...${health.error} onRetry=${health.reload} />` : null}
    ${report ? html`<${ServerNotices} problems=${report.problemas} warnings=${report.avisos} />` : null}
    <${SecurityNotices} notices=${notices.data?.avisos ?? []} missing=${notices.data?.sin_segundo_factor ?? []} />
    ${report ? html`<${VaultOverview} report=${report} />` : null}
    <div class="grid items-start gap-4 @min-[50rem]:[grid-template-columns:minmax(0,_1.9fr)_minmax(0,_1fr)]">
      <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @max-[50rem]:contents">
        ${myDay.data?.asignado.length ? html`<${MyDayAssigned} day=${myDay.data} links=${true} />` : null}
        ${
          report
            ? html`<${AttentionList}
                tasks=${tasks}
                tokens=${report.tokens_por_vencer ?? []}
                files=${report.archivos_sin_commit ?? []}
                syncing=${sync.busy}
                onSync=${wholeServer ? sync.run : undefined}
              />`
            : status.loading
              ? html`<div class=${LOADING}><${Spinner} label="Cargando lo que espera" /></div>`
              : null
        }
        ${
          measures.data
            ? html`<section class=${CARD} aria-labelledby="inicio-semanas">
                <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${Heading} level=${2} id="inicio-semanas">Semana a semana<//><${Link} to="/indicadores">Ver los indicadores<//></div>
                <${WeekBars} label="Semana a semana" series=${WEEK_SERIES} rows=${measures.data.semanas.map(weekRow)} />
              </section>`
            : null
        }
        ${health.loading && !health.data ? html`<div class=${LOADING}><${Spinner} label="Revisando la salud del vault" /></div>` : null}
        ${wholeServer ? html`<${RecentSessions} sessions=${sessions.data?.sesiones ?? []} />` : null}
        ${report ? html`<div class="@max-[50rem]:order-last"><${ServerLine} report=${report} toServer=${wholeServer} /></div>` : null}
      </div>
      <div class="group/dashboard-side group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @max-[50rem]:contents">
        ${
          measures.data
            ? html`<section class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-seccion="verificacion"><${Ring}
                part=${measures.data.actual.confianza.verificadas}
                total=${measures.data.actual.confianza.conocimiento}
                label="Conocimiento verificado"
                detail=${`${measures.data.actual.confianza.verificadas.toLocaleString('es-EC')} de ${measures.data.actual.confianza.conocimiento.toLocaleString('es-EC')} entradas tienen el sello de un revisor.`}
              /></section>`
            : null
        }
        <${DashboardGraphs} graphs=${graphs} builder=${builder} now=${Date.now()} />
        <${QuietChecks} checks=${quiet} />
        ${
          user
            ? html`<section class=${CARD} aria-labelledby="inicio-sesion">
                <${Heading} level=${2} id="inicio-sesion">Su sesión<//>
                <${KeyValueList}
                  items=${[
                    { label: 'Usuario', value: `${user.name} (${user.user})` },
                    { label: 'Rol', value: roleLabel(user.role) },
                    { label: 'Proyectos', value: projectsLabel(user.projects) },
                    { label: 'Su token vence', value: html`${formatDate(user.expires)} <${UserStatus} user=${user} />` },
                  ]}
                />
                <p><${Link} to=${`/usuarios/${user.user}`}>Ver o renovar su usuario<//></p>
              </section>`
            : null
        }
      </div>
    </div>
  <//>`;
}
