// @ts-check
import { Link } from '../components/atoms/Link.js';
import { Select } from '../components/atoms/Select.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { Pagination } from '../components/molecules/Pagination.js';
import { DocumentTable } from '../components/organisms/DocumentTable.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { plural } from '../core/format.js';
import { html } from '../core/html.js';
import { projectOptions } from '../core/options.js';
import { PROJECT_CODE } from '../core/projects.js';
import { withQuery } from '../core/router.js';
import { useApi } from '../hooks/useApi.js';
import { useOffsetWithin } from '../hooks/useOffsetWithin.js';
import { useRemembered } from '../hooks/useRemembered.js';

/**
 * @typedef {import('../core/types.js').DocumentList} DocumentList
 * @typedef {import('../core/types.js').ModuleSummary} ModuleSummary
 * @typedef {import('../core/types.js').ProjectSummary} ProjectSummary
 * @typedef {{ proyecto: string, modulo: string }} DocumentFilters
 */

const PAGE_SIZE = 50;

/** The address of a page of documents, with only the filters that have a value. @param {DocumentFilters} filters @param {number} offset */
export function documentsPath(filters, offset) {
  const query = new URLSearchParams({ limit: String(PAGE_SIZE) });
  if (offset) query.set('cursor', String(offset));
  if (filters.proyecto) query.set('project', filters.proyecto);
  if (filters.modulo) query.set('modulo', filters.modulo);
  return `/documents?${query}`;
}

/**
 * The documents of the vault, by project and module, in pages. «Registrar documento» opens the form
 * with the project and module of the filters already chosen. The filters stay while the tab is open.
 */
export function DocumentsPage() {
  const [view, setView] = useRemembered('documentos', { filters: /** @type {DocumentFilters} */ ({ proyecto: '', modulo: '' }), offset: 0 });
  const { filters } = view;
  /** @type {import('../hooks/useApi.js').ApiState<ProjectSummary[]>} */
  const projects = useApi('/projects');
  /** @type {import('../hooks/useApi.js').ApiState<ModuleSummary[]>} */
  const modules = useApi(PROJECT_CODE.test(filters.proyecto) ? `/projects/${filters.proyecto}/modules` : null);
  /** @type {import('../hooks/useApi.js').ApiState<DocumentList>} */
  const list = useApi(documentsPath(filters, view.offset));
  useOffsetWithin(list.data?.total, view.offset, PAGE_SIZE, (offset) => setView({ filters, offset }));
  const apply = (/** @type {DocumentFilters} */ next) => setView({ filters: next, offset: 0 });

  // While another project's modules arrive, the previous ones are not offered: they belong elsewhere.
  const shownModules = filters.proyecto && !modules.loading ? (modules.data ?? []) : [];
  const moduleOptions = [
    { value: '', label: filters.proyecto ? (modules.loading ? 'Cargando los módulos…' : 'Todos') : 'Elija primero el proyecto' },
    ...shownModules.map((module) => ({ value: module.id, label: `${module.codigo_modulo ?? module.id} · ${module.titulo}` })),
  ];
  const register = html`<${Link} to=${withQuery('/documentos/nuevo', { proyecto: filters.proyecto, modulo: filters.modulo })} variant="primary">Registrar documento<//>`;
  return html`<${PageTemplate} title="Documentos" actions=${register}>
    <div class="kb-card kb-filters" role="group" aria-label="Filtrar los documentos">
      <${Field} id="documentos-proyecto" label="Proyecto">
        <${Select}
          id="documentos-proyecto"
          value=${filters.proyecto}
          onChange=${(/** @type {string} */ proyecto) => apply({ proyecto, modulo: '' })}
          options=${projectOptions(projects.data, 'Todos')}
        />
      <//>
      <${Field} id="documentos-modulo" label="Módulo">
        <${Select}
          id="documentos-modulo"
          value=${filters.modulo}
          onChange=${(/** @type {string} */ modulo) => apply({ ...filters, modulo })}
          options=${moduleOptions}
          disabled=${!filters.proyecto || modules.loading}
        />
      <//>
    </div>
    ${projects.error ? html`<${ErrorBanner} ...${projects.error} onRetry=${projects.reload} />` : null}
    ${modules.error ? html`<${ErrorBanner} ...${modules.error} onRetry=${modules.reload} />` : null}
    ${list.error ? html`<${ErrorBanner} ...${list.error} onRetry=${list.reload} />` : null}
    ${
      list.data
        ? html`<p class="kb-muted" aria-live="polite">${plural(list.data.total, 'documento', 'documentos')}</p>
            <${DocumentTable} documents=${list.data.documentos} />
            ${
              list.data.total > PAGE_SIZE
                ? html`<${Pagination}
                    offset=${view.offset}
                    limit=${PAGE_SIZE}
                    total=${list.data.total}
                    busy=${list.loading}
                    onChange=${(/** @type {number} */ offset) => setView({ filters, offset })}
                  />`
                : null
            }`
        : list.loading
          ? html`<${Spinner} label="Cargando los documentos" />`
          : null
    }
  <//>`;
}
