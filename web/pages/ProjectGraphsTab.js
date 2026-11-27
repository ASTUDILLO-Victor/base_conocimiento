// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Heading } from '../components/atoms/Heading.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { EmptyState } from '../components/molecules/EmptyState.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { GraphRepoForm } from '../components/organisms/GraphRepoForm.js';
import { GraphsOverview } from '../components/organisms/GraphsOverview.js';
import { api } from '../core/api.js';
import { REFRESH_MS, repoValues, revisionValues, shouldRefresh, toProjectGraphs, toRevision } from '../core/graphs.js';
import { html } from '../core/html.js';
import { useApi } from '../hooks/useApi.js';
import { useAutoRefresh } from '../hooks/useAutoRefresh.js';
import { useGraphActions } from '../hooks/useGraphActions.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { showToast } from '../hooks/useToast.js';

/**
 * @typedef {import('../core/types.js').GraphsOverview} GraphsData
 * @typedef {import('../core/types.js').GraphConfigView} GraphConfigView
 * @typedef {import('../core/graphs.js').RepoValues} RepoValues
 * @typedef {import('../core/graphs.js').RevisionValues} RevisionValues
 */

/**
 * The «Grafos» tab of a project, the administrator's: the state of each of its graphs, with «update», «rebuild
 * from scratch» and «remove», «update the project» for all of them at once (SC-2026-013), and what the builder
 * graphs of each repository of its card and when it looks at them. The graphs come from the page, which also
 * decides with them whether «Contratos» shows; saving reloads them.
 * @param {{ code: string, graphs: import('../hooks/useApi.js').ApiState<GraphsData> }} props
 */
export function ProjectGraphsTab({ code, graphs }) {
  /** @type {import('../hooks/useApi.js').ApiState<GraphConfigView>} */
  const config = useApi('/graphs/config');
  const rows = graphs.data?.grafos.filter((row) => row.proyecto === code) ?? [];
  useAutoRefresh(shouldRefresh(graphs.data && { ...graphs.data, grafos: rows }, undefined), graphs.reload, REFRESH_MS);
  const actions = useGraphActions(graphs.reload);
  const project = config.data?.proyectos[code];
  const hasActive = rows.some((row) => row.activo && row.repo !== '_contratos');
  const save = useSubmit(async (/** @type {{ rows: RepoValues[], revision: RevisionValues }} */ values) => {
    await api.put(`/graphs/config/proyectos/${code}`, toProjectGraphs(values.rows, project?.contratos, toRevision(values.revision)));
    showToast({ kind: 'ok', title: 'Configuración guardada', detail: 'El constructor la toma en su próximo minuto.' });
    config.reload();
    graphs.reload();
  });

  return html`<section class="kb-stack kb-stack--tight" aria-labelledby="proyecto-grafos">
      <div class="kb-actions kb-actions--between">
        <${Heading} level=${2} id="proyecto-grafos">Grafos del proyecto<//>
        ${
          hasActive
            ? html`<${Button} variant="secondary" busy=${actions.busyKey === `proyecto:${code}`} onClick=${() => actions.updateProject(code)}>Actualizar el proyecto<//>`
            : null
        }
      </div>
      ${graphs.error ? html`<${ErrorBanner} ...${graphs.error} onRetry=${graphs.reload} />` : null}
      ${
        graphs.data
          ? html`<${GraphsOverview}
              rows=${rows}
              now=${Date.now()}
              showProject=${false}
              busyKey=${actions.busyKey}
              onUpdate=${actions.update}
              onRebuild=${actions.rebuild}
              onRemove=${actions.askRemove}
              empty="El proyecto todavía no tiene grafos ni repositorios activos."
            />`
          : html`<${Spinner} label="Cargando los grafos" />`
      }
    </section>
    <section class="kb-stack kb-stack--tight" aria-labelledby="proyecto-grafos-config">
      <${Heading} level=${2} id="proyecto-grafos-config">Qué grafica el constructor<//>
      ${config.error ? html`<${ErrorBanner} ...${config.error} onRetry=${config.reload} />` : null}
      ${
        config.data
          ? project?.repos.length
            ? html`<${GraphRepoForm}
                key=${JSON.stringify([project.repos, project.revision ?? null])}
                initial=${repoValues(project.repos)}
                initialRevision=${revisionValues(project.revision)}
                interval=${config.data.constructor.intervaloMinutos}
                profiles=${config.data.contenido_perfiles}
                busy=${save.busy}
                error=${save.failure?.error ?? null}
                onSubmit=${save.submit}
              />`
            : html`<${EmptyState} title="La ficha del proyecto no lista repositorios.">Agréguelos en la ficha para graficarlos.<//>`
          : config.loading
            ? html`<${Spinner} label="Cargando la configuración" />`
            : null
      }
    </section>
    ${actions.dialog}`;
}
