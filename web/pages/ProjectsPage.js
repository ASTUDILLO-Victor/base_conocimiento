// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Icon } from '../components/atoms/Icon.js';
import { Link } from '../components/atoms/Link.js';
import { Select } from '../components/atoms/Select.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Pagination } from '../components/molecules/Pagination.js';
import { StatTile } from '../components/molecules/StatTile.js';
import { Tabs } from '../components/molecules/Tabs.js';
import { ProjectTable } from '../components/organisms/ProjectTable.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { plural } from '../core/format.js';
import { html, useEffect, useState } from '../core/html.js';
import { areaOptions, CRITICALITY } from '../core/new-data.js';
import { PROJECT_TABS } from '../core/projects.js';
import { useApi } from '../hooks/useApi.js';
import { useRemembered } from '../hooks/useRemembered.js';
import { helpFor } from '../core/help.js';

/**
 * @typedef {import('../core/types.js').ProjectSummary} ProjectSummary
 * @typedef {import('../core/projects.js').ProjectTab} ProjectTab
 * @typedef {{ tab: ProjectTab, text: string, familia?: string, area?: string, criticidad?: string }} ProjectFilter
 * @typedef {{
 *   total: number,
 *   proyectos: ProjectSummary[],
 *   next_cursor?: string,
 *   totales: { proyectos: number, modulos: number, documentos: number, pendientes: number },
 *   pestanas: Record<ProjectTab, number>,
 *   familias: string[],
 * }} ProjectPage What `GET /projects` answers (SC-2026-054): a page, and what the whole holds.
 */

/** Projects a page (SC-2026-054). */
const PAGE_SIZE = 50;

/** The address of a page of the list with its filters. @param {ProjectFilter} filter @param {number} offset */
function listPath(filter, offset) {
  const params = new URLSearchParams({ limit: String(PAGE_SIZE) });
  if (offset) params.set('cursor', String(offset));
  if (filter.tab !== 'todos') params.set('tab', filter.tab);
  if (filter.text.trim().length >= 1) params.set('q', filter.text.trim());
  for (const key of /** @type {const} */ (['familia', 'area', 'criticidad'])) if (filter[key]) params.set(key, filter[key] ?? '');
  return `/projects?${params}`;
}

/** What the table says when no project is left to show. @param {number} count Every project the person sees. @param {ProjectFilter} filter */
function emptyText(count, filter) {
  if (!count) return 'Todavía no hay proyectos registrados.';
  if (filter.text.trim() || filter.familia) return 'Ningún proyecto de esta pestaña coincide con los filtros.';
  return filter.tab === 'pendientes' ? 'Ningún proyecto tiene entradas por verificar.' : 'Todos los proyectos tienen entradas por verificar.';
}

/**
 * The projects of the knowledge base: what they hold together, and the list by whether a reviewer has
 * checked all of each one, filtered by name, code or family. The tab and the filters stay while the tab of the
 * browser is open. The redesign (SC-2026-042) also filters by area (those of the server's configuration) and
 * criticality, data of SC-2026-049. The server pages and filters (SC-2026-054): the page brings 50, and the totals, the
 * tabs and the families come with it, so thousands of projects never travel whole.
 */
export function ProjectsPage() {
  const [filter, setFilter] = useRemembered('proyectos', /** @type {ProjectFilter} */ ({ tab: 'todos', text: '' }));
  const [offset, setOffset] = useState(0);
  // Another filter starts again on the first page.
  useEffect(() => setOffset(0), [filter.tab, filter.text, filter.familia, filter.area, filter.criticidad]);
  /** @type {import('../hooks/useApi.js').ApiState<ProjectPage>} */
  const projects = useApi(listPath(filter, offset));
  /** @type {import('../hooks/useApi.js').ApiState<import('../core/types.js').PanelConfig>} */
  const config = useApi('/config');
  const data = projects.data;
  const totals = data?.totales ?? { proyectos: 0, modulos: 0, documentos: 0, pendientes: 0 };
  const shown = data?.proyectos ?? [];
  const narrowed = Boolean(filter.familia || filter.text || filter.area || filter.criticidad);
  return html`<${PageTemplate}
    help=${helpFor('/proyectos')}
    title="Proyectos"
    description="Los proyectos de la base de conocimiento, con sus módulos, sus documentos y las entradas que falta verificar."
    actions=${html`<${Link} to="/proyectos/nuevo" variant="primary">Nuevo proyecto<//>`}
  >
    ${projects.error ? html`<${ErrorBanner} ...${projects.error} onRetry=${projects.reload} />` : null}
    ${
      projects.data
        ? html`<div class="group/tiles-vivas grid grid-cols-2 gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] shadow-none @min-[40rem]:grid-cols-4 [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
              <${StatTile} icon="proyectos" section="proyectos" label="Proyectos" value=${totals.proyectos} />
              <${StatTile} icon="caja" section="grafos" label="Módulos" value=${totals.modulos} />
              <${StatTile} icon="documentos" section="documentos" label="Documentos" value=${totals.documentos} />
              <${StatTile} icon="verificacion" section="verificacion" label="Por verificar" value=${totals.pendientes} tone=${totals.pendientes ? 'warn' : 'ok'} to="/verificacion" />
            </div>
            <div class="group/listing p-0 border rounded-xl border-linea/70 bg-superficie shadow-suave [&_[role=tabpanel]]:gap-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
              <${Tabs}
                id="proyectos"
                label="Proyectos según su verificación"
                tabs=${PROJECT_TABS.map((tab) => ({ ...tab, count: data?.pestanas[tab.key] ?? 0 }))}
                current=${filter.tab}
                onChange=${(/** @type {string} */ tab) => setFilter({ ...filter, tab: /** @type {ProjectTab} */ (tab) })}
              >
                <div class="group/listing-tools flex flex-wrap items-center gap-2 px-4 py-3">
                  <div class="flex items-center gap-2 h-8.5 w-full max-w-80 px-3 border rounded-full border-linea bg-superficie text-tenue shadow-suave transition-colors group-[&]/listing-tools:max-w-72 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control">
                    <label class="sr-only" for="proyectos-filtro">Filtrar por nombre, código o familia</label>
                    <${Icon} name="buscar" />
                    <input
                      id="proyectos-filtro"
                      class="flex-1 min-w-0 border-0 outline-none bg-transparent text-tinta placeholder:text-tenue"
                      type="search"
                      value=${filter.text}
                      onInput=${(/** @type {Event} */ event) => setFilter({ ...filter, text: /** @type {HTMLInputElement} */ (event.currentTarget).value })}
                      placeholder="Nombre, código o familia"
                      maxlength="120"
                      autocomplete="off"
                    />
                  </div>
                  <div>
                    <label class="sr-only" for="proyectos-familia">Todas las familias</label>
                    <${Select}
                      id="proyectos-familia"
                      value=${filter.familia ?? ''}
                      onChange=${(/** @type {string} */ familia) => setFilter({ ...filter, familia })}
                      options=${[{ value: '', label: 'Todas las familias' }, ...(data?.familias ?? []).map((one) => ({ value: one, label: one }))]}
                    />
                  </div>
                  <div>
                    <label class="sr-only" for="proyectos-area">Todas las áreas</label>
                    <${Select}
                      id="proyectos-area"
                      value=${filter.area ?? ''}
                      onChange=${(/** @type {string} */ area) => setFilter({ ...filter, area })}
                      options=${[{ value: '', label: 'Todas las áreas' }, ...areaOptions(config.data?.areas).slice(1)]}
                    />
                  </div>
                  <div>
                    <label class="sr-only" for="proyectos-criticidad">Cualquier criticidad</label>
                    <${Select}
                      id="proyectos-criticidad"
                      value=${filter.criticidad ?? ''}
                      onChange=${(/** @type {string} */ criticidad) => setFilter({ ...filter, criticidad })}
                      options=${[{ value: '', label: 'Cualquier criticidad' }, ...CRITICALITY.slice(1)]}
                    />
                  </div>
                  ${narrowed ? html`<${Button} variant="ghost" size="sm" onClick=${() => setFilter({ tab: filter.tab, text: '' })}>Quitar los filtros<//>` : null}
                </div>
                <${ProjectTable} projects=${shown} empty=${emptyText(totals.proyectos, filter)} />
                <p class="px-4 py-2 border-t border-linea text-nota text-suave" aria-live="polite">Mostrando ${shown.length} de ${plural(data?.total ?? 0, 'proyecto', 'proyectos')}</p>
                ${
                  (data?.total ?? 0) > PAGE_SIZE
                    ? html`<${Pagination} offset=${offset} limit=${PAGE_SIZE} total=${data?.total ?? 0} busy=${projects.loading} onChange=${setOffset} />`
                    : null
                }
              <//>
            </div>`
        : projects.loading
          ? html`<${Spinner} label="Cargando los proyectos" />`
          : null
    }
  <//>`;
}
