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
import { html, useState } from '../core/html.js';
import { WIZARD_STEPS } from '../core/wizard.js';
import { useApi } from '../hooks/useApi.js';
import { useAutoRefresh } from '../hooks/useAutoRefresh.js';
import { useGraphActions } from '../hooks/useGraphActions.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { showToast } from '../hooks/useToast.js';
import { GraphWizard } from './GraphWizard.js';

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
 * decides with them whether «Contratos» shows; saving reloads them. «Configurar paso a paso» opens the graphs' wizard
 * (SC-2026-014) in its place, the main action while the project has no graph or the wizard was left halfway, which
 * the tab says.
 * @param {{ code: string, graphs: import('../hooks/useApi.js').ApiState<GraphsData>, onOpenContracts?: () => void }} props
 */
export function ProjectGraphsTab({ code, graphs, onOpenContracts }) {
  const [wizard, setWizard] = useState(false);
  /** @type {import('../hooks/useApi.js').ApiState<GraphConfigView>} */
  const config = useApi(wizard ? null : '/graphs/config');
  /** @type {import('../hooks/useApi.js').ApiState<import('../core/types.js').WizardView>} */
  const progress = useApi(wizard ? null : `/graphs/wizard/${code}`);
  const reached = progress.data?.paso ?? 1;
  /** The step the wizard was left at, between the first and the last. */
  const halfway = reached > 1 && reached < WIZARD_STEPS.length ? WIZARD_STEPS.find((step) => step.paso === reached) : undefined;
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

  if (wizard) {
    const close = () => {
      setWizard(false);
      graphs.reload();
    };
    return html`<${GraphWizard} code=${code} onClose=${close} onOpenContracts=${onOpenContracts} />`;
  }
  const empty = !rows.some((row) => row.grafo);

  return html`<section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-grafos">
      <div class="group/actions flex flex-wrap items-center gap-2 justify-between group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${Heading} level=${2} id="proyecto-grafos">Grafos del proyecto<//>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${Button} variant=${empty || halfway ? 'primary' : 'secondary'} onClick=${() => setWizard(true)}>Configurar paso a paso<//>
          ${
            hasActive
              ? html`<${Button} variant="secondary" busy=${actions.busyKey === `proyecto:${code}`} onClick=${() => actions.updateProject(code)}>Actualizar el proyecto<//>`
              : null
          }
        </div>
      </div>
      ${
        halfway
          ? html`<p class="text-nota">
              El asistente quedó en el paso ${halfway.paso} de ${WIZARD_STEPS.length}, «${halfway.label}»: «Configurar paso a paso» sigue desde ahí.
            </p>`
          : null
      }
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
    <section class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="proyecto-grafos-config">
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
