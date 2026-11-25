// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Heading } from '../components/atoms/Heading.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { BuilderJobs } from '../components/organisms/BuilderJobs.js';
import { BuilderStatus } from '../components/organisms/BuilderStatus.js';
import { GraphsOverview } from '../components/organisms/GraphsOverview.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { REFRESH_MS, shouldRefresh } from '../core/graphs.js';
import { html, useCallback } from '../core/html.js';
import { hasRole } from '../core/roles.js';
import { useApi } from '../hooks/useApi.js';
import { useAutoRefresh } from '../hooks/useAutoRefresh.js';
import { useGraphActions } from '../hooks/useGraphActions.js';
import { useSession } from '../hooks/useSession.js';

/**
 * @typedef {import('../core/types.js').GraphsOverview} GraphsData
 * @typedef {import('../core/types.js').BuilderOverview} BuilderData
 */

/**
 * The code graphs of every project the person sees, and the builder that keeps them (SC-2026-006). A
 * reviewer reads; the administrator also rebuilds and removes. While something waits or is being built
 * the page asks again every 15 s, and stops when nothing is left.
 */
export function GraphsPage() {
  const session = useSession();
  const admin = hasRole(session?.user.role ?? '', 'admin');
  /** @type {import('../hooks/useApi.js').ApiState<GraphsData>} */
  const graphs = useApi('/graphs');
  /** @type {import('../hooks/useApi.js').ApiState<BuilderData>} */
  const builder = useApi('/graphs/builder');
  const reload = useCallback(() => {
    graphs.reload();
    builder.reload();
  }, [graphs.reload, builder.reload]);
  useAutoRefresh(shouldRefresh(graphs.data, builder.data), reload, REFRESH_MS);
  const actions = useGraphActions(reload);
  const now = Date.now();

  return html`<${PageTemplate}
    title="Grafos de código"
    description="Los grafos que consultan los agentes por el MCP kb-grafos, y el constructor que los mantiene al día desde GitLab."
    actions=${html`<${Button} variant="secondary" busy=${graphs.loading || builder.loading} onClick=${reload}>Actualizar<//>`}
  >
    <section class="kb-card kb-stack kb-stack--tight" aria-labelledby="grafos-lista">
      <${Heading} level=${2} id="grafos-lista">Grafos<//>
      ${graphs.error ? html`<${ErrorBanner} ...${graphs.error} onRetry=${graphs.reload} />` : null}
      ${
        graphs.data
          ? html`<p class="kb-muted">
                Un grafo sin enviar en más de ${graphs.data.dias_aviso} días avisa: su constructor puede haberse detenido. Los repositorios activos sin grafo
                aparecen también.
              </p>
              <${GraphsOverview}
                rows=${graphs.data.grafos}
                now=${now}
                busyKey=${actions.busyKey}
                onRebuild=${admin ? actions.rebuild : undefined}
                onRemove=${admin ? actions.askRemove : undefined}
              />`
          : graphs.loading
            ? html`<${Spinner} label="Cargando los grafos" />`
            : null
      }
    </section>
    <section class="kb-card kb-stack kb-stack--tight" aria-labelledby="grafos-constructor">
      <${Heading} level=${2} id="grafos-constructor">Constructor<//>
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
    </section>
    ${admin ? actions.dialog : null}
  <//>`;
}
