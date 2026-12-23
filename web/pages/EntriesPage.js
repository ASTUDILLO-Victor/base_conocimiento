// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Checkbox } from '../components/atoms/Checkbox.js';
import { Input } from '../components/atoms/Input.js';
import { Link } from '../components/atoms/Link.js';
import { Select } from '../components/atoms/Select.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { EntryResults } from '../components/organisms/EntryResults.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import {
  ALL_TYPES,
  entriesPath,
  filterProblems,
  filtersFromQuery,
  filtersQuery,
  NO_FILTERS,
  ORDERS,
  PAGE_SIZE,
  STATES,
  TYPE_GROUPS,
  WITH_TABLES,
} from '../core/entry-filters.js';
import { html, useState } from '../core/html.js';
import { projectOptions, typeOptions } from '../core/options.js';
import { projectFamilies } from '../core/projects.js';
import { replaceQuery, withQuery } from '../core/router.js';
import { useApi } from '../hooks/useApi.js';
import { useOffsetWithin } from '../hooks/useOffsetWithin.js';
import { useRemembered } from '../hooks/useRemembered.js';
import { helpFor } from '../core/help.js';

export { entriesPath };

/**
 * @typedef {import('../core/types.js').EntryList} EntryList
 * @typedef {import('../core/types.js').SearchResults} SearchResults
 * @typedef {import('../core/types.js').PanelConfig} PanelConfig
 * @typedef {import('../core/types.js').ProjectSummary} ProjectSummary
 * @typedef {import('../core/types.js').ModuleSummary} ModuleSummary
 * @typedef {import('../core/entry-filters.js').EntryFilters} EntryFilters
 */

const VERIFICATION = [
  { value: '', label: 'Todas' },
  { value: 'pendiente', label: 'Pendientes (como la cola)' },
  { value: 'verificado', label: 'Verificadas' },
  { value: 'devuelta', label: 'Devueltas a su autor' },
  { value: 'no-verificable', label: 'No verificables' },
];
const STATE_OPTIONS = [{ value: '', label: 'Todos' }, ...STATES.map((value) => ({ value, label: value }))];

/** @param {EntryFilters} filters */
function hasFilters(filters) {
  return Object.values(filters).some(Boolean);
}

const SHORT_TEXT = 'Escriba al menos 2 caracteres, o deje el campo vacío para ver la lista.';

/**
 * What Entradas opens with: the filters the address brings (a list someone copied, or the search of the top bar, which
 * starts a new search with that text alone), or else what the tab remembered. A text of one character cannot be
 * searched: the page keeps what it had.
 * @param {{ filters: EntryFilters, offset: number }} remembered
 * @param {string | undefined} q
 * @param {Record<string, string>} [params]
 * @returns {{ filters: EntryFilters, offset: number }}
 */
export function openingView(remembered, q, params = {}) {
  const text = q?.trim() ?? '';
  const fromAddress = filtersFromQuery({ ...params, q: text.length >= 2 ? text : '' });
  return fromAddress ? { filters: fromAddress, offset: 0 } : remembered;
}

/**
 * Every entry the vault serves: a search by text, or the list with filters, in pages. The selects apply as soon as they
 * change; the text, the label and the day, with «Buscar» or Enter. The filters go in the address, which can be copied
 * (SC-2026-027), and stay while the tab is open. The search of the top bar arrives as `?q=`. While a filter loads, the
 * rows of the previous one show as busy.
 * @param {{ params?: Record<string, string> }} props
 */
export function EntriesPage({ params = {} }) {
  const [view, setView] = useRemembered('entradas', { filters: NO_FILTERS, offset: 0 }, (remembered) => openingView(remembered, params.q, params));
  const short = (params.q?.trim() ?? '').length === 1;
  const [typed, setTyped] = useState({ q: short ? (params.q?.trim() ?? '') : view.filters.q, etiqueta: view.filters.etiqueta, desde: view.filters.desde });
  const [problems, setProblems] = useState(/** @type {Record<string, string>} */ (short ? { q: SHORT_TEXT } : {}));
  /** @type {import('../hooks/useApi.js').ApiState<ProjectSummary[]>} */
  const projects = useApi('/projects');
  /** @type {import('../hooks/useApi.js').ApiState<PanelConfig>} */
  const config = useApi('/config');
  const { filters } = view;
  /** @type {import('../hooks/useApi.js').ApiState<ModuleSummary[]>} */
  const modules = useApi(filters.proyecto ? `/projects/${filters.proyecto}/modules` : null);
  /** @type {import('../hooks/useApi.js').ApiState<EntryList & SearchResults>} */
  const list = useApi(entriesPath(filters, view.offset, config.data?.tipos ?? []));
  useOffsetWithin(list.data?.total, view.offset, PAGE_SIZE, (offset) => setView({ filters, offset }));

  const apply = (/** @type {EntryFilters} */ next) => {
    setView({ filters: next, offset: 0 });
    replaceQuery('/entradas', filtersQuery(next));
  };
  /** @param {'q' | 'etiqueta' | 'desde'} name @param {string} value */
  const type = (name, value) => {
    setTyped({ ...typed, [name]: value });
    setProblems({ ...problems, [name]: '' });
  };
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    const next = { ...filters, q: typed.q.trim(), etiqueta: typed.etiqueta.trim(), desde: typed.desde.trim() };
    /** @type {Record<string, string>} */
    const found = { ...filterProblems(next), ...(next.q.length === 1 ? { q: SHORT_TEXT } : {}) };
    setProblems(found);
    if (Object.values(found).some(Boolean)) return;
    apply(next);
    list.reload();
  };
  const clear = () => {
    setTyped({ q: '', etiqueta: '', desde: '' });
    setProblems({});
    apply(NO_FILTERS);
  };

  const families = projectFamilies(projects.data ?? []);
  const searching = filters.q !== '';
  const moduleOptions = [
    { value: '', label: filters.proyecto ? 'Todos' : 'Elija un proyecto' },
    ...(modules.data ?? []).map((module) => ({ value: module.id, label: `${module.codigo_modulo ?? module.id} · ${module.titulo}` })),
  ];
  const actions = html`<${Link} to="/entradas/eliminadas" variant="secondary">Eliminadas<//>
    <${Link} to=${withQuery('/entradas/nueva', { proyecto: filters.proyecto })} variant="primary">Nueva entrada<//>`;
  /** @param {string} name @param {boolean} [hint] */
  const describedBy = (name, hint = false) =>
    [problems[name] ? `entradas-${name}-error` : '', hint ? 'entradas-nota' : ''].filter(Boolean).join(' ') || undefined;
  return html`<${PageTemplate}
    help=${helpFor('/entradas')} title="Entradas" actions=${actions}>
    <form class="items-start grid gap-4 grid-cols-[repeat(auto-fill,minmax(min(12.5rem,100%),1fr))] p-6 border border-line rounded-card bg-surface [&>button]:self-end [&>label:has(>_input[type='checkbox'])]:self-end [&>button]:min-h-control [&>label:has(>_input[type='checkbox'])]:min-h-control [&>div:has(>button)]:col-span-full [&_div:has(>label:first-child)]:min-w-0" role="search" aria-label="Buscar entradas" onSubmit=${submit}>
      <${Field} id="entradas-q" label="Buscar" error=${problems['q']} wide>
        <${Input}
          id="entradas-q"
          type="search"
          value=${typed.q}
          onInput=${(/** @type {string} */ value) => type('q', value)}
          placeholder="cobro duplicado"
          maxLength=${500}
          autocomplete="off"
          invalid=${Boolean(problems['q'])}
          describedBy=${describedBy('q', true)}
        />
      <//>
      <${Field} id="entradas-proyecto" label="Proyecto">
        <${Select}
          id="entradas-proyecto"
          value=${filters.proyecto}
          onChange=${(/** @type {string} */ proyecto) => apply({ ...filters, proyecto, familia: '', modulo: '' })}
          options=${projectOptions(projects.data, 'Todos')}
        />
      <//>
      ${
        families.length
          ? html`<${Field} id="entradas-familia" label="Familia" hint="Todos los proyectos de la familia, como los forks de un mismo producto.">
              <${Select}
                id="entradas-familia"
                value=${filters.familia ?? ''}
                onChange=${(/** @type {string} */ familia) => apply({ ...filters, familia, proyecto: '', modulo: '' })}
                options=${[{ value: '', label: 'Todas' }, ...families.map((value) => ({ value, label: value }))]}
                describedBy="entradas-familia-hint"
              />
            <//>`
          : null
      }
      <${Field} id="entradas-modulo" label="Módulo">
        <${Select}
          id="entradas-modulo"
          value=${filters.modulo}
          onChange=${(/** @type {string} */ modulo) => apply({ ...filters, modulo })}
          options=${moduleOptions}
          disabled=${!filters.proyecto}
        />
      <//>
      <div class="grid gap-2 @min-[34rem]:[grid-column:span_2]">
        <${Field} id="entradas-tipo" label="Tipo">
          <${Select}
            id="entradas-tipo"
            value=${filters.tipo}
            onChange=${(/** @type {string} */ tipo) => apply({ ...filters, tipo, excluir: tipo && tipo !== ALL_TYPES ? filters.excluir : '' })}
            options=${[...typeOptions(config.data?.tipos, 'Todos menos las tablas del mapa'), WITH_TABLES, ...TYPE_GROUPS]}
          />
        <//>
        <${Checkbox}
          id="entradas-excluir"
          checked=${filters.excluir === '1'}
          disabled=${!filters.tipo || filters.tipo === ALL_TYPES}
          onChange=${(/** @type {boolean} */ leaveOut) => apply({ ...filters, excluir: leaveOut ? '1' : '' })}
          label="Todos menos este tipo"
        />
      </div>
      <${Field} id="entradas-estado" label="Estado">
        <${Select} id="entradas-estado" value=${filters.estado} onChange=${(/** @type {string} */ estado) => apply({ ...filters, estado })} options=${STATE_OPTIONS} />
      <//>
      <${Field} id="entradas-etiqueta" label="Etiqueta" error=${problems['etiqueta']}>
        <${Input}
          id="entradas-etiqueta"
          value=${typed.etiqueta}
          onInput=${(/** @type {string} */ value) => type('etiqueta', value)}
          placeholder="cobranza"
          maxLength=${60}
          autocomplete="off"
        />
      <//>
      <${Field} id="entradas-verificacion" label="Verificación">
        <${Select}
          id="entradas-verificacion"
          value=${searching ? '' : filters.verificacion}
          onChange=${(/** @type {string} */ verificacion) => apply({ ...filters, verificacion })}
          options=${VERIFICATION}
          describedBy="entradas-nota"
          disabled=${searching}
        />
      <//>
      <${Field} id="entradas-desde" label="Actualizadas desde" error=${problems['desde']}>
        <${Input}
          id="entradas-desde"
          value=${typed.desde}
          onInput=${(/** @type {string} */ value) => type('desde', value)}
          placeholder="AAAA-MM-DD"
          maxLength=${10}
          autocomplete="off"
          invalid=${Boolean(problems['desde'])}
          describedBy=${describedBy('desde', true)}
          disabled=${searching}
        />
      <//>
      <${Field} id="entradas-orden" label="Orden">
        <${Select}
          id="entradas-orden"
          value=${searching ? '' : filters.orden}
          onChange=${(/** @type {string} */ orden) => apply({ ...filters, orden })}
          options=${ORDERS}
          describedBy="entradas-nota"
          disabled=${searching}
        />
      <//>
      <div class="items-center flex flex-wrap gap-2">
        <${Button} type="submit">Buscar<//>
        <${Button} variant="secondary" disabled=${!hasFilters(filters) && !typed.q && !typed.etiqueta && !typed.desde} onClick=${clear}>Quitar los filtros<//>
      </div>
      <details class="col-span-full m-0 text-ink-muted text-sm [&_ol]:grid [&_ol]:gap-1 [&>summary]:w-fit [&_ol]:max-w-192 [&_p]:max-w-measure [&_ol]:mt-2 [&_ol]:mx-0 [&_ol]:mb-0 [&_p]:mt-2 [&_p]:mx-0 [&_p]:mb-0 [&>summary:focus-visible]:[outline:2px_solid_var(--kb-focus)] [&>summary:focus-visible]:[outline-offset:2px] [&>summary]:text-action [&>summary]:font-semibold [&>summary]:cursor-pointer [&_ol]:[padding-inline-start:var(--kb-space-6)]">
        <summary>Cómo se ordena la lista</summary>
        <p id="entradas-nota" class="text-(length:--kb-size-sm)">
          Con texto, primero van las entradas que tienen todas las palabras, por relevancia y confianza: lo verificado sube; lo devuelto, el catálogo y las tablas sin descripción bajan. La búsqueda no filtra por verificación ni por fecha, ni cambia de orden. Sin texto, el orden es el elegido. «Pendientes» cuenta lo mismo que la cola de verificación. La dirección de la página lleva los filtros: cópiela para compartir la lista.
        </p>
      </details>
    </form>
    ${projects.error ? html`<${ErrorBanner} ...${projects.error} onRetry=${projects.reload} />` : null}
    ${config.error ? html`<${ErrorBanner} ...${config.error} onRetry=${config.reload} />` : null}
    ${list.error ? html`<${ErrorBanner} ...${list.error} onRetry=${list.reload} />` : null}
    <${EntryResults}
      data=${list.data}
      loading=${list.loading}
      searching=${searching}
      offset=${view.offset}
      limit=${PAGE_SIZE}
      onPage=${(/** @type {number} */ offset) => setView({ filters, offset })}
    />
  <//>`;
}
