// @ts-check
import { Monogram } from '../components/atoms/Avatar.js';
import { ProjectClosingDialog, ProjectMaturity } from '../components/organisms/ProjectMaturity.js';
import { InductionRoute } from '../components/organisms/InductionRoute.js';
import { Button } from '../components/atoms/Button.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { EmptyState } from '../components/molecules/EmptyState.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Tabs } from '../components/molecules/Tabs.js';
import { DocumentTable } from '../components/organisms/DocumentTable.js';
import { HistoryList } from '../components/organisms/HistoryList.js';
import { ModuleTable } from '../components/organisms/ModuleTable.js';
import { ProjectFacts } from '../components/organisms/ProjectFacts.js';
import { StatusBadge } from '../components/atoms/StatusBadge.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { hasContracts } from '../core/graphs.js';
import { hasRole } from '../core/roles.js';
import { html, useState } from '../core/html.js';
import { PROJECT_CODE } from '../core/projects.js';
import { withQuery } from '../core/router.js';
import { useApi } from '../hooks/useApi.js';
import { useHistoryPages } from '../hooks/useHistoryPages.js';
import { useSession } from '../hooks/useSession.js';
import { ProjectContractsTab } from './ProjectContractsTab.js';
import { ProjectDatabaseTab } from './ProjectDatabaseTab.js';
import { ProjectGraphsTab } from './ProjectGraphsTab.js';

/**
 * @typedef {import('../core/types.js').ProjectOverview} ProjectOverview
 * @typedef {import('../core/types.js').ModuleSummary} ModuleSummary
 * @typedef {import('../core/types.js').DocumentList} DocumentList
 * @typedef {import('../core/types.js').ProjectHistory} ProjectHistory
 * @typedef {import('../core/types.js').GraphsOverview} GraphsData
 */

const TABS = [
  { key: 'ficha', label: 'Ficha' },
  // What to read first on arriving (SC-2026-061).
  { key: 'ruta', label: 'Para empezar' },
  { key: 'modulos', label: 'Módulos' },
  { key: 'documentos', label: 'Documentos' },
  { key: 'basedatos', label: 'Base de datos' },
  { key: 'historial', label: 'Historial' },
  { key: 'grafos', label: 'Grafos' },
];
/** Only with two or more repositories with a graph (`hasContracts`). */
const CONTRACTS_TAB = { key: 'contratos', label: 'Contratos' };
const HISTORY_SIZE = 30;
const DOCUMENTS_SIZE = 200;

/**
 * One project: its card with the latest changes, its modules, its documents, the map of its database (SC-2026-030),
 * the commits of its folder, its code graphs and, with two or more repositories graphed, their contracts (SC-2026-006).
 * Each tab asks for its data when it is chosen. The card is edited on the PRY entry. A reviewer reads it too, to
 * describe the tables of the map: without the graphs, the contracts nor what only the administrator does.
 * @param {{ params: Record<string, string> }} props
 */
export function ProjectDetailPage({ params }) {
  const code = params['codigo'] ?? '';
  // Only a valid code goes into an address of the API.
  const known = PROJECT_CODE.test(code);
  const path = `/projects/${code}`;
  const [tab, setTab] = useState('ficha');
  // The guided closing (SC-2026-064).
  const [closing, setClosing] = useState(false);
  const session = useSession();
  const admin = hasRole(session?.user.role ?? '', 'admin');
  /** @type {import('../hooks/useApi.js').ApiState<ProjectOverview>} */
  const overview = useApi(known ? path : null);
  /** @type {import('../hooks/useApi.js').ApiState<ModuleSummary[]>} */
  const modules = useApi(known && tab === 'modulos' ? `${path}/modules` : null);
  /** @type {import('../hooks/useApi.js').ApiState<DocumentList>} */
  const documents = useApi(known && tab === 'documentos' ? `/documents?project=${code}&limit=${DOCUMENTS_SIZE}` : null);
  // In pages back to its first commit (SC-2026-027).
  const history = useHistoryPages(known && tab === 'historial' ? `${path}/history` : null, HISTORY_SIZE);
  // Asked with the page: they say whether «Contratos» shows.
  /** @type {import('../hooks/useApi.js').ApiState<GraphsData>} */
  const graphs = useApi(known && admin ? '/graphs' : null);
  const tabs = !admin ? TABS.filter((item) => item.key !== 'grafos') : graphs.data && hasContracts(graphs.data.grafos, code) ? [...TABS, CONTRACTS_TAB] : TABS;

  if (!known) {
    return html`<${PageTemplate} title="Proyecto">
      <${EmptyState} title="No existe ese proyecto."><${Link} to="/proyectos">Volver a Proyectos<//><//>
    <//>`;
  }

  /**
   * @template T
   * @param {import('../hooks/useApi.js').ApiState<T>} state
   * @param {string} loading
   * @param {(data: T) => import('preact').ComponentChildren} show
   */
  const part = (state, loading, show) =>
    state.error ? html`<${ErrorBanner} ...${state.error} onRetry=${state.reload} />` : state.data ? show(state.data) : html`<${Spinner} label=${loading} />`;

  const data = overview.data;
  let panel = null;
  if (data && tab === 'ficha') {
    // The maturity of the project (SC-2026-064), under its card.
    panel = html`<${ProjectFacts} overview=${data} /><${ProjectMaturity} code=${code} />`;
  }
  if (data && tab === 'ruta') {
    panel = html`<${InductionRoute} code=${code} route=${data.ruta_induccion ?? []} canEdit=${hasRole(session?.user.role ?? '', 'revisor')} onSaved=${overview.reload} />`;
  }
  if (tab === 'modulos') {
    panel = html`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        ${admin ? html`<${Link} to=${`/proyectos/${code}/modulos/nuevo`} variant="secondary">Nuevo módulo<//>` : null}
        <${Link} to=${withQuery('/entradas/nueva', { proyecto: code })} variant="secondary">Nueva entrada<//>
      </div>
      ${part(modules, 'Cargando los módulos', (list) => html`<${ModuleTable} modules=${list} />`)}`;
  }
  if (tab === 'documentos') {
    panel = html`${admin ? html`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${Link} to=${withQuery('/documentos/nuevo', { proyecto: code })} variant="secondary">Registrar documento<//></div>` : null}
      ${part(
        documents,
        'Cargando los documentos',
        (list) => html`<${DocumentTable} documents=${list.documentos} empty="El proyecto todavía no tiene documentos." />
          ${
            list.total > DOCUMENTS_SIZE
              ? html`<p class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
                  Se muestran ${DOCUMENTS_SIZE} de ${list.total}: <${Link} to=${withQuery('/documentos', { proyecto: code })}>vea todos los del proyecto en Documentos<//>.
                </p>`
              : null
          }`,
      )}`;
  }
  if (tab === 'basedatos') panel = html`<${ProjectDatabaseTab} code=${code} admin=${admin} />`;
  if (tab === 'grafos' && admin) {
    const openContracts = tabs.includes(CONTRACTS_TAB) ? () => setTab('contratos') : undefined;
    panel = html`<${ProjectGraphsTab} code=${code} graphs=${graphs} onOpenContracts=${openContracts} />`;
  }
  if (tab === 'contratos' && tabs.includes(CONTRACTS_TAB)) panel = html`<${ProjectContractsTab} code=${code} />`;
  if (tab === 'historial') {
    panel = html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los commits que tocaron la carpeta del proyecto, del más reciente al más antiguo. Lo que cambió cada uno se ve en su entrada.</p>
      ${part(
        history,
        'Cargando el historial',
        (result) => html`<${HistoryList} commits=${result.commits} />
          ${history.hasMore ? html`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${Button} variant="secondary" busy=${history.busy} onClick=${() => history.more()}>Ver más<//></div>` : null}`,
      )}`;
  }

  const retired = data?.ficha.frontmatter['estado_proyecto'] === 'retirado';
  const actions =
    data && admin
      ? html`<${Link} to=${`/entradas/${data.ficha.id}?editar=campos`} variant="secondary">Editar la ficha<//>
          ${retired ? null : html`<${Button} variant="secondary" onClick=${() => setClosing(true)}>Cerrar el proyecto<//>`}`
      : null;
  return html`<${PageTemplate}
    title=${data ? `${data.ficha.titulo} (${code})` : code}
    badges=${data ? html`<${StatusBadge} value=${data.ficha.frontmatter['estado_proyecto']} />` : null}
    mark=${data ? html`<${Monogram} code=${code} family=${String(data.ficha.frontmatter['familia'] ?? '')} size="lg" />` : undefined}
    actions=${actions}
  >
    ${overview.error ? html`<${ErrorBanner} ...${overview.error} onRetry=${overview.reload} />` : null}
    ${
      data
        ? html`<${Tabs} id="proyecto" label="Partes del proyecto" tabs=${tabs} current=${tab} onChange=${setTab}>${panel}<//>`
        : overview.loading
          ? html`<${Spinner} label="Cargando el proyecto" />`
          : null
    }
    <${ProjectClosingDialog}
      code=${code}
      open=${closing}
      onDone=${() => {
        setClosing(false);
        overview.reload();
      }}
      onCancel=${() => setClosing(false)}
    />
  <//>`;
}
