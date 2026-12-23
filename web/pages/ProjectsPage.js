// @ts-check
import { Icon } from '../components/atoms/Icon.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { StatTile } from '../components/molecules/StatTile.js';
import { Tabs } from '../components/molecules/Tabs.js';
import { ProjectTable } from '../components/organisms/ProjectTable.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { plural } from '../core/format.js';
import { html } from '../core/html.js';
import { filterProjects, projectTabs, projectTotals } from '../core/projects.js';
import { useApi } from '../hooks/useApi.js';
import { useRemembered } from '../hooks/useRemembered.js';
import { helpFor } from '../core/help.js';

/**
 * @typedef {import('../core/types.js').ProjectSummary} ProjectSummary
 * @typedef {import('../core/projects.js').ProjectTab} ProjectTab
 * @typedef {{ tab: ProjectTab, text: string }} ProjectFilter
 */

/** What the table says when no project is left to show. @param {ProjectSummary[]} projects @param {ProjectFilter} filter */
function emptyText(projects, filter) {
  if (!projects.length) return 'Todavía no hay proyectos registrados.';
  if (filter.text.trim()) return 'Ningún proyecto de esta pestaña coincide con el filtro.';
  return filter.tab === 'pendientes' ? 'Ningún proyecto tiene entradas por verificar.' : 'Todos los proyectos tienen entradas por verificar.';
}

/**
 * The projects of the knowledge base: what they hold together, and the list by whether a reviewer has
 * checked all of each one, filtered by name or code. The tab and the filter stay while the tab of the
 * browser is open.
 */
export function ProjectsPage() {
  /** @type {import('../hooks/useApi.js').ApiState<ProjectSummary[]>} */
  const projects = useApi('/projects');
  const [filter, setFilter] = useRemembered('proyectos', /** @type {ProjectFilter} */ ({ tab: 'todos', text: '' }));
  const all = projects.data ?? [];
  const totals = projectTotals(all);
  const shown = filterProjects(all, filter);
  return html`<${PageTemplate}
    help=${helpFor('/proyectos')}
    title="Proyectos"
    description="Los proyectos de la base de conocimiento, con sus módulos, sus documentos y las entradas que falta verificar."
    actions=${html`<${Link} to="/proyectos/nuevo" variant="primary">Nuevo proyecto<//>`}
  >
    ${projects.error ? html`<${ErrorBanner} ...${projects.error} onRetry=${projects.reload} />` : null}
    ${
      projects.data
        ? html`<div class="grid gap-0 grid-cols-[repeat(2,minmax(0,1fr))] overflow-hidden border border-line rounded-card bg-surface has-[>*:only-child]:grid-cols-[minmax(12rem,max-content)] @min-[51rem]:grid-cols-[repeat(4,minmax(0,1fr))] @max-[25rem]:grid-cols-[1fr] has-[>*:only-child]:w-fit">
              <${StatTile} label="Proyectos" value=${totals.proyectos} />
              <${StatTile} label="Módulos" value=${totals.modulos} />
              <${StatTile} label="Documentos" value=${totals.documentos} />
              <${StatTile} label="Por verificar" value=${totals.pendientes} tone=${totals.pendientes ? 'warn' : 'ok'} to="/verificacion" />
            </div>
            <div class="p-0 border border-line rounded-card bg-surface [&_[role='tabpanel']]:gap-0 [&_:has(>[role=tablist])]:gap-0 [&_[role=tablist]]:px-5 [&_[role=tablist]]:pt-2 [&_[role=tablist]]:pb-0 [&_:has(>table)]:rounded-none [&_:has(>table)]:border-0 [&_:has(>table)]:border-t [&_:has(>table)]:shadow-none">
              <${Tabs}
                id="proyectos"
                label="Proyectos según su verificación"
                tabs=${projectTabs(all)}
                current=${filter.tab}
                onChange=${(/** @type {string} */ tab) => setFilter({ ...filter, tab: /** @type {ProjectTab} */ (tab) })}
              >
                <div class="py-4 px-5">
                  <div class="items-center flex gap-2 h-10 max-w-80 w-full py-0 px-3 border border-line-control rounded-control bg-surface text-ink-subtle focus-within:[outline:2px_solid_var(--kb-focus)] focus-within:[outline-offset:2px]">
                    <label class="sr-only" for="proyectos-filtro">Filtrar por nombre o código</label>
                    <${Icon} name="buscar" />
                    <input
                      id="proyectos-filtro"
                      class="flex-1 min-w-0 border-0 px-0.5 py-px [outline:none] bg-transparent text-ink placeholder:text-ink-subtle placeholder:opacity-100"
                      type="search"
                      value=${filter.text}
                      onInput=${(/** @type {Event} */ event) => setFilter({ ...filter, text: /** @type {HTMLInputElement} */ (event.currentTarget).value })}
                      placeholder="Filtrar por nombre o código"
                      maxlength="120"
                      autocomplete="off"
                    />
                  </div>
                </div>
                <${ProjectTable} projects=${shown} empty=${emptyText(all, filter)} />
                <p class="m-0 py-3 px-5 border-t border-t-line text-ink-muted text-(length:--kb-size-sm)" aria-live="polite">Mostrando ${shown.length} de ${plural(all.length, 'proyecto', 'proyectos')}</p>
              <//>
            </div>`
        : projects.loading
          ? html`<${Spinner} label="Cargando los proyectos" />`
          : null
    }
  <//>`;
}
