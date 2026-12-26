// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Checkbox } from '../components/atoms/Checkbox.js';
import { Input } from '../components/atoms/Input.js';
import { Link } from '../components/atoms/Link.js';
import { Select } from '../components/atoms/Select.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { Pagination } from '../components/molecules/Pagination.js';
import { DocumentTable } from '../components/organisms/DocumentTable.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { ENTRY_ID } from '../core/entries.js';
import { plural } from '../core/format.js';
import { html, useState } from '../core/html.js';
import { PROJECT_CODE } from '../core/projects.js';
import { replaceQuery, withQuery } from '../core/router.js';
import { useApi } from '../hooks/useApi.js';
import { useOffsetWithin } from '../hooks/useOffsetWithin.js';
import { useRemembered } from '../hooks/useRemembered.js';
import { helpFor } from '../core/help.js';
import { ProjectSelect } from '../components/molecules/ProjectSelect.js';

/**
 * @typedef {import('../core/types.js').DocumentList} DocumentList
 * @typedef {import('../core/types.js').ModuleSummary} ModuleSummary
 * @typedef {import('../core/types.js').ProjectSummary} ProjectSummary
 * @typedef {{ proyecto: string, modulo: string, q: string, orden: string, vencidos: string }} DocumentFilters `orden` is `''` (the most
 * recent first) or `'antiguo'`.
 */

const PAGE_SIZE = 50;
/** As long as the API takes a search. */
export const MAX_DOCUMENT_QUERY = 200;

/** @type {DocumentFilters} */
export const NO_DOCUMENT_FILTERS = { proyecto: '', modulo: '', q: '', orden: '', vencidos: '' };
const KEYS = /** @type {const} */ (['proyecto', 'modulo', 'q', 'orden', 'vencidos']);

export const DOCUMENT_ORDERS = [
  { value: '', label: 'Lo más reciente primero' },
  { value: 'antiguo', label: 'Lo más antiguo primero' },
];

/**
 * The address of a page of documents (SC-2026-029): always with its order, and with only the filters that have a value.
 * @param {DocumentFilters} filters
 * @param {number} offset
 */
export function documentsPath(filters, offset) {
  const query = new URLSearchParams({ limit: String(PAGE_SIZE), orden: filters.orden === 'antiguo' ? 'antiguo' : 'reciente' });
  if (offset) query.set('cursor', String(offset));
  if (filters.proyecto) query.set('project', filters.proyecto);
  if (filters.modulo) query.set('modulo', filters.modulo);
  if (filters.q.trim()) query.set('q', filters.q.trim());
  // Only those whose day to be reviewed again passed (SC-2026-068).
  if (filters.vencidos === '1') query.set('vencidos', '1');
  return `/documents?${query}`;
}

/**
 * The filters an address brings (a list someone copied, or the link of a project's tab), or undefined when it brings
 * none. What the API would refuse is left out: a code that is not one, an unknown order, a search too long.
 * @param {Record<string, string>} params
 * @returns {DocumentFilters | undefined}
 */
export function documentFiltersFrom(params) {
  const proyecto = PROJECT_CODE.test(params['proyecto'] ?? '') ? (params['proyecto'] ?? '') : '';
  const filters = {
    proyecto,
    modulo: proyecto && ENTRY_ID.test(params['modulo'] ?? '') ? (params['modulo'] ?? '') : '',
    q: (params['q'] ?? '').trim().slice(0, MAX_DOCUMENT_QUERY),
    orden: params['orden'] === 'antiguo' ? 'antiguo' : '',
    // SC-2026-068: only those whose day to be reviewed again passed.
    vencidos: params['vencidos'] === '1' ? '1' : '',
  };
  return KEYS.some((key) => filters[key]) ? filters : undefined;
}

/** What goes in the address of the page: the filters that have a value. @param {DocumentFilters} filters */
export function documentFiltersQuery(filters) {
  /** @type {Record<string, string>} */
  const query = {};
  for (const key of KEYS) if (filters[key]) query[key] = filters[key];
  return query;
}

/**
 * The documents of the vault, the most recent first, by project and module and by words of their title, file or summary,
 * in pages. The selects apply as soon as they change; the words, with «Buscar» or Enter. The filters go in the address,
 * which can be copied (SC-2026-029), and stay while the tab is open. «Registrar documento» opens the form with the
 * project and module of the filters already chosen.
 * @param {{ params?: Record<string, string> }} props
 */
export function DocumentsPage({ params = {} }) {
  const [view, setView] = useRemembered('documentos', { filters: NO_DOCUMENT_FILTERS, offset: 0 }, (remembered) => {
    const fromAddress = documentFiltersFrom(params);
    return fromAddress ? { filters: fromAddress, offset: 0 } : remembered;
  });
  const { filters } = view;
  const [typed, setTyped] = useState(filters.q);
  /** @type {import('../hooks/useApi.js').ApiState<ModuleSummary[]>} */
  const modules = useApi(PROJECT_CODE.test(filters.proyecto) ? `/projects/${filters.proyecto}/modules` : null);
  /** @type {import('../hooks/useApi.js').ApiState<DocumentList>} */
  const list = useApi(documentsPath(filters, view.offset));
  useOffsetWithin(list.data?.total, view.offset, PAGE_SIZE, (offset) => setView({ filters, offset }));
  const apply = (/** @type {DocumentFilters} */ next) => {
    setView({ filters: next, offset: 0 });
    replaceQuery('/documentos', documentFiltersQuery(next));
  };
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    apply({ ...filters, q: typed.trim() });
  };
  const clear = () => {
    setTyped('');
    apply(NO_DOCUMENT_FILTERS);
  };

  // While another project's modules arrive, the previous ones are not offered: they belong elsewhere.
  const shownModules = filters.proyecto && !modules.loading ? (modules.data ?? []) : [];
  const moduleOptions = [
    { value: '', label: filters.proyecto ? (modules.loading ? 'Cargando los módulos…' : 'Todos') : 'Elija un proyecto' },
    ...shownModules.map((module) => ({ value: module.id, label: `${module.codigo_modulo ?? module.id} · ${module.titulo}` })),
  ];
  const register = html`<${Link} to=${withQuery('/documentos/nuevo', { proyecto: filters.proyecto, modulo: filters.modulo })} variant="primary">Registrar documento<//>`;
  return html`<${PageTemplate}
    help=${helpFor('/documentos')} title="Documentos" actions=${register}>
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar documentos" onSubmit=${submit}>
      <${Field} id="documentos-q" label="Buscar" hint="Palabras del título, del resumen o de dentro del archivo.">
        <${Input}
          id="documentos-q"
          type="search"
          value=${typed}
          onInput=${setTyped}
          placeholder="manual de cobranza"
          maxLength=${MAX_DOCUMENT_QUERY}
          autocomplete="off"
          describedBy="documentos-q-hint"
        />
      <//>
      <${Field} id="documentos-proyecto" label="Proyecto">
        <${ProjectSelect}
          id="documentos-proyecto"
          value=${filters.proyecto}
          onChange=${(/** @type {string} */ proyecto) => apply({ ...filters, proyecto, modulo: '' })}
          first="Todos"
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
      <${Checkbox} id="documentos-vencidos" checked=${filters.vencidos === '1'} onChange=${(/** @type {boolean} */ on) => apply({ ...filters, vencidos: on ? '1' : '' })} label="Solo los vencidos" />
      <${Field} id="documentos-orden" label="Orden" wide>
        <${Select} id="documentos-orden" value=${filters.orden} onChange=${(/** @type {string} */ orden) => apply({ ...filters, orden })} options=${DOCUMENT_ORDERS} />
      <//>
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${Button} type="submit">Buscar<//>
        <${Button} variant="secondary" disabled=${!Object.values(filters).some(Boolean) && !typed} onClick=${clear}>Quitar los filtros<//>
      </div>
    </form>
    ${modules.error ? html`<${ErrorBanner} ...${modules.error} onRetry=${modules.reload} />` : null}
    ${list.error ? html`<${ErrorBanner} ...${list.error} onRetry=${list.reload} />` : null}
    ${
      list.data
        ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${plural(list.data.total, 'documento', 'documentos')}</p>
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
