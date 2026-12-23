// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Heading } from '../components/atoms/Heading.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { KeyValueList } from '../components/molecules/KeyValueList.js';
import { UserStatus } from '../components/molecules/UserStatus.js';
import { AttentionList, QuietChecks } from '../components/organisms/AttentionList.js';
import { DashboardGraphs } from '../components/organisms/DashboardGraphs.js';
import { RecentSessions } from '../components/organisms/RecentSessions.js';
import { SecurityNotices } from '../components/organisms/SecurityNotices.js';
import { ServerNotices } from '../components/organisms/ServerNotices.js';
import { VaultOverview } from '../components/organisms/VaultOverview.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api, LONG_WAIT_MS } from '../core/api.js';
import { attention } from '../core/dashboard.js';
import { codeSummary, formatDate, formatDateTime, plural, projectsLabel, roleLabel, shortSha } from '../core/format.js';
import { html, useEffect, useState } from '../core/html.js';
import { administersServer } from '../core/roles.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { useSession } from '../hooks/useSession.js';
import { showToast } from '../hooks/useToast.js';
import { helpFor } from '../core/help.js';

/**
 * @typedef {import('../core/types.js').VaultReport} VaultReport
 * @typedef {import('../core/types.js').VaultStatus} VaultStatus
 * @typedef {import('../core/types.js').HealthData} HealthData
 * @typedef {import('../core/types.js').SyncResult} SyncResult
 * @typedef {import('../core/types.js').GraphsOverview} GraphsData
 * @typedef {import('../core/types.js').BuilderOverview} BuilderData
 */

/** How often Inicio asks for the state of the vault again, while the tab is on screen. */
const REFRESH_MS = 60_000;

/**
 * The start page (SC-2026-036): what the server reports about itself; «Requiere su atención», the work that waits in
 * the order to take it, and «Todo en orden», the checks at zero; the session at the side; and under them the vault in
 * figures, the server with its maintenance, the code graphs and the recent sessions.
 */
export function DashboardPage() {
  const session = useSession();
  /** @type {import('../hooks/useApi.js').ApiState<VaultReport>} */
  const status = useApi('/status');
  // The report of Salud, the security notices, the recent sessions, a sync and a reload asked by hand are of the whole
  // server: an administrator of some projects does not get them (SC-2026-041).
  const wholeServer = administersServer(session?.user);
  /** @type {import('../hooks/useApi.js').ApiState<HealthData>} */
  const health = useApi(wholeServer ? '/health' : null);
  /** @type {import('../hooks/useApi.js').ApiState<GraphsData>} */
  const graphs = useApi('/graphs');
  /** @type {import('../hooks/useApi.js').ApiState<BuilderData>} */
  const builder = useApi('/graphs/builder');
  /** @type {import('../hooks/useApi.js').ApiState<{ avisos: import('../components/organisms/SecurityNotices.js').SecurityNotice[], sin_segundo_factor?: import('../components/organisms/SecurityNotices.js').MissingSecondFactor[] }>} */
  const notices = useApi(wholeServer ? '/avisos-seguridad' : null);
  /** @type {import('../hooks/useApi.js').ApiState<{ sesiones: import('../components/organisms/RecentSessions.js').RecentSession[] }>} */
  const sessions = useApi(wholeServer ? '/sessions/recent' : null);
  /** @type {import('../hooks/useApi.js').ApiState<{ total: number }>} */
  const review = useApi('/verification/review?limit=1');
  // A failed reload drops the data of `useApi`: the last report stays on screen under the error.
  const [lastReport, setLastReport] = useState(/** @type {VaultReport | undefined} */ (undefined));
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

  // The state follows the server every minute while the tab is visible, and at once when it comes back
  // to it. The health report reads every attachment again: it waits for «Actualizar».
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
    const result = /** @type {SyncResult} */ (await api.post('/vault/sync', {}, { timeoutMs: LONG_WAIT_MS }));
    const count = result.confirmados.length;
    showToast(
      count
        ? { kind: 'ok', title: 'Ediciones confirmadas', detail: `${plural(count, 'archivo', 'archivos')} en el commit ${shortSha(result.commit)}` }
        : { kind: 'ok', title: 'No había ediciones sin confirmar' },
    );
    refresh();
  });
  const reload = useAction(async () => {
    const result = /** @type {VaultStatus} */ (await api.post('/vault/reload', {}, { timeoutMs: LONG_WAIT_MS }));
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
  // Busy only with the health report: the state reloads on its own every minute, without a click.
  const actions = html`<${Button} variant="secondary" busy=${health.loading} onClick=${refresh}>Actualizar<//>`;
  return html`<${PageTemplate}
    title="Inicio"
    help=${helpFor('/')}
    description="Lo que espera a una persona, en el orden en que conviene atenderlo, y el estado de la base y del servidor."
    actions=${actions}
  >
    ${status.error ? html`<${ErrorBanner} ...${status.error} onRetry=${status.reload} />` : null}
    ${health.error ? html`<${ErrorBanner} ...${health.error} onRetry=${health.reload} />` : null}
    ${report ? html`<${ServerNotices} problems=${report.problemas} warnings=${report.avisos} />` : null}
    <${SecurityNotices} notices=${notices.data?.avisos ?? []} missing=${notices.data?.sin_segundo_factor ?? []} />
    <div class="items-start grid gap-6 grid-cols-[minmax(0,2fr)_minmax(min(20rem,100%),1fr)] @max-[52rem]:grid-cols-[minmax(0,1fr)]">
      <div class="grid gap-6 [:where(&>*)]:my-0">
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
              ? html`<div class="p-6 border border-line rounded-card bg-surface"><${Spinner} label="Cargando lo que espera" /></div>`
              : null
        }
        ${health.loading && !health.data ? html`<div class="p-6 border border-line rounded-card bg-surface"><${Spinner} label="Revisando la salud del vault" /></div>` : null}
      </div>
      <div class="grid gap-6 [:where(&>*)]:my-0 *:p-5 [&_dl]:text-sm">
        <${QuietChecks} checks=${quiet} />
        ${
          user
            ? html`<section class="grid gap-3 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0" aria-labelledby="inicio-sesion">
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
    ${report ? html`<${VaultOverview} report=${report} />` : null}
    <section class="grid gap-3 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0" aria-labelledby="inicio-servidor">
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
          ? html`<div class="items-center grid gap-y-3 gap-x-4 grid-cols-[max-content_1fr] [&_p]:m-0">
              <${Button} variant="secondary" busy=${sync.busy} disabled=${reload.busy} onClick=${sync.run}>Sincronizar<//>
              <p class="text-ink-muted">Confirma ya las ediciones hechas en el servidor (Obsidian), sin esperar el período de calma.</p>
              <${Button} variant="secondary" busy=${reload.busy} disabled=${sync.busy} onClick=${reload.run}>Recargar<//>
              <p class="text-ink-muted">Vuelve a leer todos los archivos del vault, como al reiniciar el servidor.</p>
            </div>`
          : null
      }
    </section>
    <${DashboardGraphs} graphs=${graphs} builder=${builder} now=${Date.now()} />
    ${wholeServer ? html`<${RecentSessions} sessions=${sessions.data?.sesiones ?? []} />` : null}
  <//>`;
}
