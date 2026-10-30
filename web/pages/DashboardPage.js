// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Heading } from '../components/atoms/Heading.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { KeyValueList } from '../components/molecules/KeyValueList.js';
import { UserStatus } from '../components/molecules/UserStatus.js';
import { HealthSummary } from '../components/organisms/HealthSummary.js';
import { VaultOverview } from '../components/organisms/VaultOverview.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { formatDate, formatDateTime, plural, projectsLabel, roleLabel, shortSha } from '../core/format.js';
import { html } from '../core/html.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { useSession } from '../hooks/useSession.js';
import { showToast } from '../hooks/useToast.js';

/**
 * @typedef {import('../core/types.js').VaultReport} VaultReport
 * @typedef {import('../core/types.js').VaultStatus} VaultStatus
 * @typedef {import('../core/types.js').HealthData} HealthData
 * @typedef {import('../core/types.js').SyncResult} SyncResult
 */

/** The start page: the vault in figures, its health, the server with its maintenance, and the session. */
export function DashboardPage() {
  const session = useSession();
  /** @type {import('../hooks/useApi.js').ApiState<VaultReport>} */
  const status = useApi('/status');
  /** @type {import('../hooks/useApi.js').ApiState<HealthData>} */
  const health = useApi('/health');
  const refresh = () => {
    status.reload();
    health.reload();
  };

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

  const report = status.data;
  const user = session?.user;
  return html`<${PageTemplate} title="Inicio">
    ${status.error ? html`<${ErrorBanner} ...${status.error} onRetry=${status.reload} />` : null}
    ${report ? html`<${VaultOverview} report=${report} />` : status.loading ? html`<${Spinner} label="Cargando el estado del vault" />` : null}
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
    <section class="kb-card kb-stack kb-stack--tight" aria-labelledby="inicio-servidor">
      <${Heading} level=${2} id="inicio-servidor">Servidor<//>
      ${
        report
          ? html`<${KeyValueList}
              items=${[
                { label: 'Carpeta del vault', value: html`<code class="kb-path">${report.vault_dir}</code>` },
                { label: 'Commit servido', value: html`<code class="kb-path">${report.served_commit}</code>` },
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
