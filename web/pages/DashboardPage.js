// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Heading } from '../components/atoms/Heading.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { HomeScene } from '../components/molecules/Illustrations.js';
import { Ring, WeekBars } from '../components/molecules/Charts.js';
import { KeyValueList } from '../components/molecules/KeyValueList.js';
import { UserStatus } from '../components/molecules/UserStatus.js';
import { AttentionList, QuietChecks } from '../components/organisms/AttentionList.js';
import { DashboardGraphs } from '../components/organisms/DashboardGraphs.js';
import { WEEK_SERIES, weekRow } from '../components/organisms/IndicatorsWeeks.js';
import { RecentSessions } from '../components/organisms/RecentSessions.js';
import { SecurityNotices } from '../components/organisms/SecurityNotices.js';
import { ServerNotices } from '../components/organisms/ServerNotices.js';
import { VaultOverview } from '../components/organisms/VaultOverview.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { LONG_WAIT_MS, api } from '../core/api.js';
import { attention } from '../core/dashboard.js';
import { codeSummary, formatDate, formatDateTime, plural, projectsLabel, roleLabel, shortSha } from '../core/format.js';
import { helpFor } from '../core/help.js';
import { html, useEffect, useState } from '../core/html.js';
import { administersServer } from '../core/roles.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { useSession } from '../hooks/useSession.js';
import { showToast } from '../hooks/useToast.js';

/**
 * @typedef {import('../core/types.js').VaultReport} VaultReport
 * @typedef {import('../core/types.js').VaultStatus} VaultStatus
 * @typedef {import('../core/types.js').HealthData} HealthData
 * @typedef {import('../core/types.js').SyncResult} SyncResult
 * @typedef {import('../core/types.js').GraphsOverview} GraphsData
 * @typedef {import('../core/types.js').BuilderOverview} BuilderData
 */

/** How often Inicio asks for the state of the vault again, while the tab is on screen. */
const REFRESH_MS = 6e4;
/**
 * The start page (SC-2026-036): what the server reports about itself; «Requiere su atención», the work that waits in
 * the order to take it, and «Todo en orden», the checks at zero; the session at the side; and under them the vault in
 * figures, the server with its maintenance, the code graphs and the recent sessions.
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
  const sync = useAction(async () => {
    const result =
      /** @type {SyncResult} */
      (await api.post('/vault/sync', {}, { timeoutMs: LONG_WAIT_MS }));
    const count = result.confirmados.length;
    showToast(
      count
        ? { kind: 'ok', title: 'Ediciones confirmadas', detail: `${plural(count, 'archivo', 'archivos')} en el commit ${shortSha(result.commit)}` }
        : { kind: 'ok', title: 'No había ediciones sin confirmar' },
    );
    refresh();
  });
  const reload = useAction(async () => {
    const result =
      /** @type {VaultStatus} */
      (await api.post('/vault/reload', {}, { timeoutMs: LONG_WAIT_MS }));
    const notLoaded = result.problemas_de_carga.length;
    showToast({
      kind: 'ok',
      title: 'Índice recargado',
      detail: `${plural(result.entradas, 'entrada', 'entradas')}${notLoaded ? `; ${plural(notLoaded, 'nota', 'notas')} sin cargar` : ''}`,
    });
    refresh();
  });
  const report = status.data ?? lastReport;
  const user = session?.user;
  const { tasks, quiet } = attention(report, health.data, review.data?.total);
  const first = tasks.find((task) => task.to);
  const actions = html`${first ? html`<${Link} to=${first.to ?? '/'} variant="primary">Empezar por lo primero<//>` : null}
    <${Button} variant="secondary" busy=${health.loading} onClick=${refresh}>Actualizar<//>`;
  const measures = useApi('/indicators');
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
      <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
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
              ? html`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none"><${Spinner} label="Cargando lo que espera" /></div>`
              : null
        }
        ${
          measures.data
            ? html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="inicio-semanas">
                <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${Heading} level=${2} id="inicio-semanas">Semana a semana<//><${Link} to="/indicadores">Ver los indicadores<//></div>
                <${WeekBars} label="Semana a semana" series=${WEEK_SERIES} rows=${measures.data.semanas.map(weekRow)} />
              </section>`
            : null
        }
        ${health.loading && !health.data ? html`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none"><${Spinner} label="Revisando la salud del vault" /></div>` : null}
      </div>
      <div class="group/dashboard-side group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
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
        <${QuietChecks} checks=${quiet} />
        ${
          user
            ? html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="inicio-sesion">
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
    <div class="grid gap-4 items-stretch [:where(&>*)]:content-start @min-[50rem]:[grid-template-columns:minmax(0,_1.9fr)_minmax(0,_1fr)]">
    <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="inicio-servidor">
      <${Heading} level=${2} id="inicio-servidor">Servidor<//>
      ${
        report
          ? html`<${KeyValueList}
              items=${[
                { label: 'Carpeta del vault', value: html`<code class="wrap-anywhere">${report.vault_dir}</code>` },
                { label: 'Commit servido', value: html`<code class="wrap-anywhere">${report.served_commit}</code>` },
                { label: 'Código del servidor', value: codeSummary(report.codigo) },
                ...(report.codigo ? [{ label: 'Carpeta del código', value: html`<code class="wrap-anywhere">${report.codigo.carpeta}</code>` }] : []),
                { label: 'Servidor iniciado', value: formatDateTime(report.iniciado) },
                { label: 'Última revisión de ediciones', value: formatDateTime(report.ultima_sincronizacion) },
              ]}
            />`
          : null
      }
      ${
        wholeServer
          ? html`<div class="grid items-center gap-x-3 gap-y-2 text-nota [grid-template-columns:max-content_minmax(0,_1fr)]">
              <${Button} variant="secondary" busy=${sync.busy} disabled=${reload.busy} onClick=${sync.run}>Sincronizar<//>
              <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Confirma ya las ediciones hechas en el servidor (Obsidian), sin esperar el período de calma.</p>
              <${Button} variant="secondary" busy=${reload.busy} disabled=${sync.busy} onClick=${reload.run}>Recargar<//>
              <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Vuelve a leer todos los archivos del vault, como al reiniciar el servidor.</p>
            </div>`
          : null
      }
    </section>
    <div class="group/dashboard-side group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${DashboardGraphs} graphs=${graphs} builder=${builder} now=${Date.now()} />
    ${wholeServer ? html`<${RecentSessions} sessions=${sessions.data?.sesiones ?? []} />` : null}
    </div></div>
  <//>`;
}
