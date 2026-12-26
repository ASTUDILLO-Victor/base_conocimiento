// @ts-check
import { Button } from '../components/atoms/Button.js';
import { GraphImpact } from '../components/organisms/GraphImpact.js';
import { Heading } from '../components/atoms/Heading.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Tabs } from '../components/molecules/Tabs.js';
import { BuilderJobs } from '../components/organisms/BuilderJobs.js';
import { BuilderProcess } from '../components/organisms/BuilderProcess.js';
import { BuilderSettingsForm } from '../components/organisms/BuilderSettingsForm.js';
import { BuilderStatus } from '../components/organisms/BuilderStatus.js';
import { GitlabCredentials } from '../components/organisms/GitlabCredentials.js';
import { GraphsOverview } from '../components/organisms/GraphsOverview.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { builderValues, graphTabs, REFRESH_MS, shouldRefresh, shouldRefreshProcess, toBuilderBody } from '../core/graphs.js';
import { html, useCallback, useState } from '../core/html.js';
import { administersServer, hasRole } from '../core/roles.js';
import { useApi } from '../hooks/useApi.js';
import { useAutoRefresh } from '../hooks/useAutoRefresh.js';
import { useBuilderProcessActions } from '../hooks/useBuilderProcessActions.js';
import { useCredentialActions } from '../hooks/useCredentialActions.js';
import { useGraphActions } from '../hooks/useGraphActions.js';
import { useSession } from '../hooks/useSession.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { showToast } from '../hooks/useToast.js';
import { helpFor } from '../core/help.js';

/**
 * @typedef {import('../core/types.js').GraphsOverview} GraphsData
 * @typedef {import('../core/types.js').BuilderOverview} BuilderData
 * @typedef {import('../core/types.js').BuilderProcess} ProcessData
 * @typedef {import('../core/types.js').CredentialsView} CredentialsData
 */

/**
 * The code graphs of every project the person sees, and the builder that keeps them (SC-2026-006). A
 * reviewer reads; the administrator also updates, rebuilds and removes, turns on, stops or starts again the
 * builder the server runs (SC-2026-010), and sets how it works (SC-2026-013). While something waits or is being
 * built, or the builder runs, the page asks again every 15 s, and stops when nothing is left. In tabs, as Servidor
 * (SC-2026-042, D7): the graphs, the builder and the GitLab credentials; `?pestana=` opens one.
 * @param {{ params?: Record<string, string> }} props
 */
export function GraphsPage({ params = {} }) {
  const session = useSession();
  const admin = hasRole(session?.user.role ?? '', 'admin');
  // The builder, how it works and the GitLab credentials are of the whole server (SC-2026-041).
  const wholeServer = administersServer(session?.user);
  const { tabs, opening } = graphTabs(wholeServer, params.pestana);
  const [tab, setTab] = useState(opening);
  /** @type {import('../hooks/useApi.js').ApiState<GraphsData>} */
  const graphs = useApi('/graphs');
  /** @type {import('../hooks/useApi.js').ApiState<BuilderData>} */
  const builder = useApi('/graphs/builder');
  /** @type {import('../hooks/useApi.js').ApiState<ProcessData>} */
  const builderProcess = useApi('/graphs/builder/process');
  /** @type {import('../hooks/useApi.js').ApiState<CredentialsData>} */
  const credentials = useApi(wholeServer ? '/graphs/credentials' : null);
  const reload = useCallback(() => {
    graphs.reload();
    builder.reload();
    builderProcess.reload();
    credentials.reload();
  }, [graphs.reload, builder.reload, builderProcess.reload, credentials.reload]);
  useAutoRefresh(shouldRefresh(graphs.data, builder.data) || shouldRefreshProcess(builderProcess.data), reload, REFRESH_MS);
  const actions = useGraphActions(reload);
  const processActions = useBuilderProcessActions(reload);
  const credentialActions = useCredentialActions(reload);
  const saveSettings = useSubmit(async (/** @type {import('../core/graphs.js').BuilderValues} */ values) => {
    await api.put('/graphs/config/constructor', toBuilderBody(values));
    showToast({ kind: 'ok', title: 'Ajustes guardados', detail: 'El constructor los toma en su próximo minuto.' });
    builder.reload();
  });
  const now = Date.now();

  return html`<${PageTemplate}
    help=${helpFor('/grafos')}
    title="Grafos de código"
    description="Los grafos que consultan los agentes por el MCP kb-grafos, y el constructor que los mantiene al día desde GitLab."
    actions=${html`<${Button} variant="secondary" busy=${graphs.loading || builder.loading} onClick=${reload}>Actualizar<//>`}
  >
    <${Tabs} id="grafos" label="Partes de los grafos" tabs=${tabs} current=${tab} onChange=${setTab}>
    ${
      tab === 'grafos'
        ? html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-lista">
      <${Heading} level=${2} id="grafos-lista">Grafos<//>
      ${graphs.error ? html`<${ErrorBanner} ...${graphs.error} onRetry=${graphs.reload} />` : null}
      ${
        graphs.data
          ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
                Un grafo sin enviar en más de ${graphs.data.dias_aviso} días avisa: su constructor puede haberse detenido. Los repositorios activos sin grafo
                aparecen también.
              </p>
              <${GraphsOverview}
                rows=${graphs.data.grafos}
                now=${now}
                busyKey=${actions.busyKey}
                onUpdate=${admin ? actions.update : undefined}
                onRebuild=${admin ? actions.rebuild : undefined}
                onRemove=${admin ? actions.askRemove : undefined}
              />`
          : graphs.loading
            ? html`<${Spinner} label="Cargando los grafos" />`
            : null
      }
    </section>`
        : null
    }
    ${
      tab === 'constructor'
        ? html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-constructor">
      <${Heading} level=${2} id="grafos-constructor">Constructor<//>
      ${builderProcess.error ? html`<${ErrorBanner} ...${builderProcess.error} onRetry=${builderProcess.reload} />` : null}
      ${
        builderProcess.data
          ? html`<${BuilderProcess}
              process=${builderProcess.data}
              now=${now}
              busy=${processActions.busy}
              onAction=${wholeServer ? processActions.act : undefined}
            />`
          : builderProcess.loading
            ? html`<${Spinner} label="Cargando el proceso del constructor" />`
            : null
      }
      <${Heading} level=${3}>Su último informe<//>
      ${builder.error ? html`<${ErrorBanner} ...${builder.error} onRetry=${builder.reload} />` : null}
      ${
        builder.data
          ? html`<${BuilderStatus} builder=${builder.data} now=${now} />
              <${Heading} level=${3}>Últimos trabajos<//>
              <${BuilderJobs} jobs=${builder.data.trabajos} />`
          : builder.loading
            ? html`<${Spinner} label="Cargando el estado del constructor" />`
            : null
      }
      ${
        wholeServer && builder.data
          ? html`<${Heading} level=${3}>Cómo trabaja<//>
              <${BuilderSettingsForm}
                key=${JSON.stringify(builder.data.constructor)}
                initial=${builderValues(builder.data.constructor)}
                busy=${saveSettings.busy}
                error=${saveSettings.failure?.error ?? null}
                onSubmit=${saveSettings.submit}
              />`
          : null
      }
    </section>`
        : null
    }
    ${tab === 'impacto' ? html`<${GraphImpact} project=${params['proyecto'] ?? ''} node=${params['nodo'] ?? ''} />` : null}
    ${
      wholeServer && tab === 'credenciales'
        ? html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="grafos-credenciales">
            <${Heading} level=${2} id="grafos-credenciales">Credenciales de GitLab<//>
            ${credentials.error ? html`<${ErrorBanner} ...${credentials.error} onRetry=${credentials.reload} />` : null}
            ${
              credentials.data
                ? html`<${GitlabCredentials}
                    view=${credentials.data}
                    busy=${credentialActions.busy}
                    onAdd=${credentialActions.add}
                    onReplace=${credentialActions.replace}
                    onRemove=${credentialActions.askRemove}
                  />`
                : credentials.loading
                  ? html`<${Spinner} label="Cargando las credenciales" />`
                  : null
            }
          </section>`
        : null
    }
    <//>
    ${admin ? actions.dialog : null}
    ${wholeServer ? processActions.dialog : null}
    ${wholeServer ? credentialActions.dialog : null}
  <//>`;
}
