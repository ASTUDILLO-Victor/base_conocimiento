// @ts-check
import { Button } from '../components/atoms/Button.js';
import { BatchBar, SavedViews } from '../components/organisms/EntryViews.js';
import { useSession } from '../hooks/useSession.js';
import { hasRole } from '../core/roles.js';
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
  moreFiltersSet,
  NO_FILTERS,
  ORDERS,
  PAGE_SIZE,
  STATES,
  TYPE_GROUPS,
  WITH_TABLES,
} from '../core/entry-filters.js';
import { html, useState } from '../core/html.js';
import { typeOptions } from '../core/options.js';
import { replaceQuery, withQuery } from '../core/router.js';
import { useApi } from '../hooks/useApi.js';
import { useOffsetWithin } from '../hooks/useOffsetWithin.js';
import { useRemembered } from '../hooks/useRemembered.js';
import { helpFor } from '../core/help.js';
import { ProjectSelect } from '../components/molecules/ProjectSelect.js';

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
 * change; the text, the author, the label and the day, with «Buscar» or Enter. The filters go in the route of the page
 * (SC-2026-027), and stay while the tab is open. The search of the top bar arrives as `?q=`. While a filter loads, the
 * rows of the previous one show as busy. The filters used less go under «Más filtros» (SC-2026-042), open when one of
 * them is set.
 * @param {{ params?: Record<string, string> }} props
 */
export function EntriesPage({ params = {} }) {
  const [view, setView] = useRemembered('entradas', { filters: NO_FILTERS, offset: 0 }, (remembered) => openingView(remembered, params.q, params));
  const short = (params.q?.trim() ?? '').length === 1;
  const [typed, setTyped] = useState({
    q: short ? (params.q?.trim() ?? '') : view.filters.q,
    autor: view.filters.autor,
    etiqueta: view.filters.etiqueta,
    desde: view.filters.desde,
  });
  const [problems, setProblems] = useState(/** @type {Record<string, string>} */ (short ? { q: SHORT_TEXT } : {}));
  // The families of the projects, without every project (SC-2026-054): the first page brings them all.
  /** @type {import('../hooks/useApi.js').ApiState<{ familias: string[] }>} */
  const projects = useApi('/projects?limit=1');
  /** @type {import('../hooks/useApi.js').ApiState<PanelConfig>} */
  const config = useApi('/config');
  const { filters } = view;
  // The rows chosen for a change in batch (SC-2026-066): a reviewer's.
  const session = useSession();
  const reviewer = hasRole(session?.user.role ?? '', 'revisor');
  const [chosen, setChosen] = useState(/** @type {string[]} */ ([]));
  /** @type {import('../hooks/useApi.js').ApiState<ModuleSummary[]>} */
  const modules = useApi(filters.proyecto ? `/projects/${filters.proyecto}/modules` : null);
  /** @type {import('../hooks/useApi.js').ApiState<EntryList & SearchResults>} */
  const list = useApi(entriesPath(filters, view.offset, config.data?.tipos ?? []));
  useOffsetWithin(list.data?.total, view.offset, PAGE_SIZE, (offset) => setView({ filters, offset }));

  const apply = (/** @type {EntryFilters} */ next) => {
    setView({ filters: next, offset: 0 });
    replaceQuery('/entradas', filtersQuery(next));
  };
  /** @param {'q' | 'autor' | 'etiqueta' | 'desde'} name @param {string} value */
  const type = (name, value) => {
    setTyped({ ...typed, [name]: value });
    setProblems({ ...problems, [name]: '' });
  };
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    const next = { ...filters, q: typed.q.trim(), autor: typed.autor.trim(), etiqueta: typed.etiqueta.trim(), desde: typed.desde.trim() };
    /** @type {Record<string, string>} */
    const found = { ...filterProblems(next), ...(next.q.length === 1 ? { q: SHORT_TEXT } : {}) };
    setProblems(found);
    if (Object.values(found).some(Boolean)) return;
    apply(next);
    list.reload();
  };
  const clear = () => {
    setTyped({ q: '', autor: '', etiqueta: '', desde: '' });
    setProblems({});
    apply(NO_FILTERS);
  };

  const families = projects.data?.familias ?? [];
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
    <form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Buscar entradas" onSubmit=${submit}>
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
        <${ProjectSelect}
          id="entradas-proyecto"
          value=${filters.proyecto}
          onChange=${(/** @type {string} */ proyecto) => apply({ ...filters, proyecto, familia: '', modulo: '' })}
          first="Todos"
        />
      <//>
      <${Field} id="entradas-tipo" label="Tipo" wide>
        <${Select}
          id="entradas-tipo"
          value=${filters.tipo}
          onChange=${(/** @type {string} */ tipo) => apply({ ...filters, tipo, excluir: tipo && tipo !== ALL_TYPES ? filters.excluir : '' })}
          options=${[...typeOptions(config.data?.tipos, 'Todos menos las tablas del mapa'), WITH_TABLES, ...TYPE_GROUPS]}
        />
      <//>
      <${Field} id="entradas-estado" label="Estado">
        <${Select} id="entradas-estado" value=${filters.estado} onChange=${(/** @type {string} */ estado) => apply({ ...filters, estado })} options=${STATE_OPTIONS} />
      <//>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-3 [grid-column:1_/_-1]">
      <details class="open:basis-full [&>div]:grid [&>div]:items-start [&>div]:gap-3 [&>summary]:w-fit [&>div]:mt-3 [&>summary]:text-nota [&>summary]:font-medium [&>summary]:text-accion [&>div]:animate-cae [&>div]:[grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))]" open=${moreFiltersSet(filters)}>
        <summary>Más filtros: módulo, familia, autor, verificación, etiqueta, fecha y orden</summary>
        <div>
          <${Field} id="entradas-modulo" label="Módulo">
            <${Select}
              id="entradas-modulo"
              value=${filters.modulo}
              onChange=${(/** @type {string} */ modulo) => apply({ ...filters, modulo })}
              options=${moduleOptions}
              disabled=${!filters.proyecto}
            />
          <//>
          <div class="flex items-center min-h-8.5 self-end">
            <${Checkbox}
              id="entradas-excluir"
              checked=${filters.excluir === '1'}
              disabled=${!filters.tipo || filters.tipo === ALL_TYPES}
              onChange=${(/** @type {boolean} */ leaveOut) => apply({ ...filters, excluir: leaveOut ? '1' : '' })}
              label="Todos menos el tipo elegido"
            />
          </div>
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
          <${Field} id="entradas-autor" label="Autor">
            <${Input}
              id="entradas-autor"
              value=${typed.autor}
              onInput=${(/** @type {string} */ value) => type('autor', value)}
              placeholder="Su usuario, como jojeda"
              maxLength=${100}
              autocomplete="off"
              describedBy="entradas-nota"
            />
          <//>
          <${Field} id="entradas-verificacion" label="Verificación">
            <${Select}
              id="entradas-verificacion"
              value=${filters.verificacion}
              onChange=${(/** @type {string} */ verificacion) => apply({ ...filters, verificacion })}
              options=${VERIFICATION}
              describedBy="entradas-nota"
            />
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
        </div>
      </details>
      <details class="open:basis-full text-nota text-suave [&_ol]:grid [&_ol]:gap-1 [&>summary]:w-fit [&_ol]:max-w-3xl [&_p]:mt-1.5 [&_ol]:mt-1.5 [&_ol]:pl-5 [&_ol]:list-decimal group-[:not([data-portada])]/page-header:[&>summary]:text-accion-2 group-[&]/page-header-portada:text-white group-[&]/page-header-portada:[&>summary]:text-white [&>summary]:font-medium [&>summary]:text-accion [&_p]:[max-width:72ch] [&_ol]:animate-cae">
        <summary>Cómo se ordena la lista</summary>
        <p id="entradas-nota" class="text-nota">
          Con texto, primero van las entradas que tienen todas las palabras, por relevancia y confianza: lo verificado sube; lo devuelto, el catálogo y las tablas sin descripción bajan. El autor, la verificación y la fecha filtran también la búsqueda; el orden lo da la relevancia. Sin texto, el orden es el elegido. «Pendientes» cuenta lo mismo que la cola de verificación. Los filtros se recuerdan mientras esta pestaña del navegador siga abierta.
        </p>
      </details>
      <span class="flex flex-wrap items-center gap-2 ml-auto">
        <${Button} type="submit">Buscar<//>
        <${Button} variant="secondary" disabled=${!hasFilters(filters) && !typed.q && !typed.autor && !typed.etiqueta && !typed.desde} onClick=${clear}>Quitar los filtros<//>
      </span>
      </div>
    </form>
    ${projects.error ? html`<${ErrorBanner} ...${projects.error} onRetry=${projects.reload} />` : null}
    ${config.error ? html`<${ErrorBanner} ...${config.error} onRetry=${config.reload} />` : null}
    ${list.error ? html`<${ErrorBanner} ...${list.error} onRetry=${list.reload} />` : null}
    <${SavedViews} filters=${filters} onOpen=${(/** @type {EntryFilters} */ next) => apply({ ...NO_FILTERS, ...next })} />
    ${
      reviewer
        ? html`<${BatchBar}
            chosen=${chosen}
            pageIds=${(list.data?.results ?? list.data?.entries ?? []).map((/** @type {{ id: string }} */ row) => row.id)}
            modules=${modules.data ?? []}
            onChoose=${setChosen}
            onDone=${() => {
              setChosen([]);
              list.reload();
            }}
          />`
        : null
    }
    <${EntryResults}
      data=${list.data}
      loading=${list.loading}
      searching=${searching}
      offset=${view.offset}
      limit=${PAGE_SIZE}
      onPage=${(/** @type {number} */ offset) => setView({ filters, offset })}
      chosen=${reviewer ? chosen : undefined}
      onChoose=${reviewer ? (/** @type {string} */ id, /** @type {boolean} */ on) => setChosen(on ? [...chosen, id] : chosen.filter((one) => one !== id)) : undefined}
    />
  <//>`;
}
