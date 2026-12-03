// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Heading } from '../components/atoms/Heading.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { KeyValueList } from '../components/molecules/KeyValueList.js';
import { UserStatus } from '../components/molecules/UserStatus.js';
import { DashboardGraphs } from '../components/organisms/DashboardGraphs.js';
import { ExpiringTokens } from '../components/organisms/ExpiringTokens.js';
import { HealthSummary } from '../components/organisms/HealthSummary.js';
import { RecentSessions } from '../components/organisms/RecentSessions.js';
import { SecurityNotices } from '../components/organisms/SecurityNotices.js';
import { ServerNotices } from '../components/organisms/ServerNotices.js';
import { UncommittedFiles } from '../components/organisms/UncommittedFiles.js';
import { VaultOverview } from '../components/organisms/VaultOverview.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { codeSummary, formatDate, formatDateTime, plural, projectsLabel, roleLabel, shortSha } from '../core/format.js';
import { html, useEffect, useState } from '../core/html.js';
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
const REFRESH_MS = 60_000;

/**
 * The start page: what the server reports about itself, the vault in figures, the code graphs and their
 * warnings, the work that waits (tokens to renew, edits to commit), its health, the server with its
 * maintenance, and the session.
 */
export function DashboardPage() {
  const session = useSession();
  /** @type {import('../hooks/useApi.js').ApiState<VaultReport>} */
  const status = useApi('/status');
  /** @type {import('../hooks/useApi.js').ApiState<HealthData>} */
  const health = useApi('/health');
  /** @type {import('../hooks/useApi.js').ApiState<GraphsData>} */
  const graphs = useApi('/graphs');
  /** @type {import('../hooks/useApi.js').ApiState<BuilderData>} */
  const builder = useApi('/graphs/builder');
  /** @type {import('../hooks/useApi.js').ApiState<{ avisos: import('../components/organisms/SecurityNotices.js').SecurityNotice[], sin_segundo_factor?: import('../components/organisms/SecurityNotices.js').MissingSecondFactor[] }>} */
  const notices = useApi('/avisos-seguridad');
  /** @type {import('../hooks/useApi.js').ApiState<{ sesiones: import('../components/organisms/RecentSessions.js').RecentSession[] }>} */
  const sessions = useApi('/sessions/recent');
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
    const result = /** @type {SyncResult} */ (await api.post('/vault/sync'));
    const count = result.confirmados.length;
    showToast(
      count
        ? { kind: 'ok', title: 'Ediciones confirmadas', detail: `${plural(count, 'archivo', 'archivos')} en el commit ${shortSha(result.commit)}` }
        : { kind: 'ok', title: 'No había ediciones sin confirmar' },
    );
    refresh();
  });
  const reload = useAction(async () => {
    const result = /** @type {VaultStatus} */ (await api.post('/vault/reload'));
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
  const tokens = report?.tokens_por_vencer ?? [];
  const files = report?.archivos_sin_commit ?? [];
  const withoutKit = report?.personas_sin_kit ?? 0;
  // Busy only with the health report: the state reloads on its own every minute, without a click.
  const actions = html`<${Button} variant="secondary" busy=${health.loading} onClick=${refresh}>Actualizar<//>`;
  return html`<${PageTemplate} title="Inicio" actions=${actions}>
    ${status.error ? html`<${ErrorBanner} ...${status.error} onRetry=${status.reload} />` : null}
    ${report ? html`<${ServerNotices} problems=${report.problemas} warnings=${report.avisos} />` : null}
    <${SecurityNotices} notices=${notices.data?.avisos ?? []} missing=${notices.data?.sin_segundo_factor ?? []} />
    ${report ? html`<${VaultOverview} report=${report} />` : status.loading ? html`<${Spinner} label="Cargando el estado del vault" />` : null}
    <${DashboardGraphs} graphs=${graphs} builder=${builder} now=${Date.now()} />
    ${
      tokens.length || files.length || withoutKit
        ? html`<section class="kb-card kb-stack kb-stack--tight" aria-labelledby="inicio-pendiente">
            <${Heading} level=${2} id="inicio-pendiente">Trabajo pendiente<//>
            ${
              tokens.length
                ? html`<${Heading} level=${3}>Tokens por vencer<//>
                    <p class="kb-muted">Renueve cada uno desde su usuario: el token anterior deja de funcionar en ese momento, así que entregue el nuevo en persona.</p>
                    <${ExpiringTokens} tokens=${tokens} />`
                : null
            }
            ${
              files.length
                ? html`<${Heading} level=${3}>Archivos sin confirmar<//>
                    <p class="kb-muted">Editados en el servidor (Obsidian) y todavía sin commit: se confirman solos tras el período de calma, o ya con «Sincronizar».</p>
                    <${UncommittedFiles} files=${files} />`
                : null
            }
            ${
              withoutKit
                ? html`<${Heading} level=${3}>Kit de Claude Code<//>
                    <p>
                      ${plural(withoutKit, 'persona', 'personas')} con cuenta activa sin el kit o sin usar la base en 14 días.
                      <${Link} to="/usuarios">Ver en Usuarios<//>
                    </p>`
                : null
            }
          </section>`
        : null
    }
    <div class="kb-grid">
      ${
        health.data
          ? html`<${HealthSummary} report=${health.data} />`
          : health.error
            ? html`<${ErrorBanner} ...${health.error} onRetry=${health.reload} />`
            : html`<div class="kb-card"><${Spinner} label="Revisando la salud del vault" /></div>`
      }
      ${
        user
          ? html`<section class="kb-card kb-stack kb-stack--tight" aria-labelledby="inicio-sesion">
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
    <${RecentSessions} sessions=${sessions.data?.sesiones ?? []} />
    <section class="kb-card kb-stack kb-stack--tight" aria-labelledby="inicio-servidor">
      <${Heading} level=${2} id="inicio-servidor">Servidor<//>
      ${
        report
          ? html`<${KeyValueList}
              items=${[
                { label: 'Carpeta del vault', value: html`<code class="kb-path">${report.vault_dir}</code>` },
                { label: 'Commit servido', value: html`<code class="kb-path">${report.served_commit}</code>` },
                { label: 'Código del servidor', value: codeSummary(report.codigo) },
                ...(report.codigo ? [{ label: 'Carpeta del código', value: html`<code class="kb-path">${report.codigo.carpeta}</code>` }] : []),
                { label: 'Servidor iniciado', value: formatDateTime(report.iniciado) },
                { label: 'Última revisión de ediciones', value: formatDateTime(report.ultima_sincronizacion) },
              ]}
            />`
          : null
      }
      <div class="kb-maintenance">
        <${Button} variant="secondary" busy=${sync.busy} disabled=${reload.busy} onClick=${sync.run}>Sincronizar<//>
        <p class="kb-muted">Confirma ya las ediciones hechas en el servidor (Obsidian), sin esperar el período de calma.</p>
        <${Button} variant="secondary" busy=${reload.busy} disabled=${sync.busy} onClick=${reload.run}>Recargar<//>
        <p class="kb-muted">Vuelve a leer todos los archivos del vault, como al reiniciar el servidor.</p>
      </div>
    </section>
  <//>`;
}
