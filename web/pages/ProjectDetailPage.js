// @ts-check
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
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { hasContracts } from '../core/graphs.js';
import { html, useState } from '../core/html.js';
import { PROJECT_CODE } from '../core/projects.js';
import { withQuery } from '../core/router.js';
import { useApi } from '../hooks/useApi.js';
import { useHistoryPages } from '../hooks/useHistoryPages.js';
import { ProjectContractsTab } from './ProjectContractsTab.js';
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
  { key: 'modulos', label: 'Módulos' },
  { key: 'documentos', label: 'Documentos' },
  { key: 'historial', label: 'Historial' },
  { key: 'grafos', label: 'Grafos' },
];
/** Only with two or more repositories with a graph (`hasContracts`). */
const CONTRACTS_TAB = { key: 'contratos', label: 'Contratos' };
const HISTORY_SIZE = 30;
const DOCUMENTS_SIZE = 200;

/**
 * One project: its card with the latest changes, its modules, its documents, the commits of its folder,
 * its code graphs and, with two or more repositories graphed, their contracts (SC-2026-006). Each tab
 * asks for its data when it is chosen. The card is edited on the PRY entry.
 * @param {{ params: Record<string, string> }} props
 */
export function ProjectDetailPage({ params }) {
  const code = params['codigo'] ?? '';
  // Only a valid code goes into an address of the API.
  const known = PROJECT_CODE.test(code);
  const path = `/projects/${code}`;
  const [tab, setTab] = useState('ficha');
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
  const graphs = useApi(known ? '/graphs' : null);
  const tabs = graphs.data && hasContracts(graphs.data.grafos, code) ? [...TABS, CONTRACTS_TAB] : TABS;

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
  if (data && tab === 'ficha') panel = html`<${ProjectFacts} overview=${data} />`;
  if (tab === 'modulos') {
    panel = html`<div class="kb-actions">
        <${Link} to=${`/proyectos/${code}/modulos/nuevo`} variant="secondary">Nuevo módulo<//>
        <${Link} to=${withQuery('/entradas/nueva', { proyecto: code })} variant="secondary">Nueva entrada<//>
      </div>
      ${part(modules, 'Cargando los módulos', (list) => html`<${ModuleTable} modules=${list} />`)}`;
  }
  if (tab === 'documentos') {
    panel = html`<div class="kb-actions"><${Link} to=${withQuery('/documentos/nuevo', { proyecto: code })} variant="secondary">Registrar documento<//></div>
      ${part(
        documents,
        'Cargando los documentos',
        (list) => html`<${DocumentTable} documents=${list.documentos} empty="El proyecto todavía no tiene documentos." />
          ${
            list.total > DOCUMENTS_SIZE
              ? html`<p class="kb-muted kb-note">
                  Se muestran ${DOCUMENTS_SIZE} de ${list.total}: <${Link} to=${withQuery('/documentos', { proyecto: code })}>vea todos los del proyecto en Documentos<//>.
                </p>`
              : null
          }`,
      )}`;
  }
  if (tab === 'grafos') {
    const openContracts = tabs.includes(CONTRACTS_TAB) ? () => setTab('contratos') : undefined;
    panel = html`<${ProjectGraphsTab} code=${code} graphs=${graphs} onOpenContracts=${openContracts} />`;
  }
  if (tab === 'contratos' && tabs.includes(CONTRACTS_TAB)) panel = html`<${ProjectContractsTab} code=${code} />`;
  if (tab === 'historial') {
    panel = html`<p class="kb-muted">Los commits que tocaron la carpeta del proyecto, del más reciente al más antiguo. Lo que cambió cada uno se ve en su entrada.</p>
      ${part(
        history,
        'Cargando el historial',
        (result) => html`<${HistoryList} commits=${result.commits} />
          ${history.hasMore ? html`<div class="kb-actions"><${Button} variant="secondary" busy=${history.busy} onClick=${() => history.more()}>Ver más<//></div>` : null}`,
      )}`;
  }

  const actions = data ? html`<${Link} to=${`/entradas/${data.ficha.id}?editar=campos`} variant="secondary">Editar la ficha<//>` : null;
  return html`<${PageTemplate} title=${data ? `${data.ficha.titulo} (${code})` : code} actions=${actions}>
    ${overview.error ? html`<${ErrorBanner} ...${overview.error} onRetry=${overview.reload} />` : null}
    ${
      data
        ? html`<${Tabs} id="proyecto" label="Partes del proyecto" tabs=${tabs} current=${tab} onChange=${setTab}>${panel}<//>`
        : overview.loading
          ? html`<${Spinner} label="Cargando el proyecto" />`
          : null
    }
  <//>`;
}
