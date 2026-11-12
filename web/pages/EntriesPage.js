// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Input } from '../components/atoms/Input.js';
import { Link } from '../components/atoms/Link.js';
import { Select } from '../components/atoms/Select.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { Pagination } from '../components/molecules/Pagination.js';
import { EntryTable } from '../components/organisms/EntryTable.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { plural } from '../core/format.js';
import { html, useState } from '../core/html.js';
import { projectOptions, typeOptions } from '../core/options.js';
import { projectFamilies } from '../core/projects.js';
import { withQuery } from '../core/router.js';
import { useApi } from '../hooks/useApi.js';
import { useOffsetWithin } from '../hooks/useOffsetWithin.js';
import { useRemembered } from '../hooks/useRemembered.js';

/**
 * @typedef {import('../core/types.js').EntryList} EntryList
 * @typedef {import('../core/types.js').SearchResults} SearchResults
 * @typedef {import('../core/types.js').PanelConfig} PanelConfig
 * @typedef {import('../core/types.js').ProjectSummary} ProjectSummary
 * @typedef {{ q: string, proyecto: string, familia: string, tipo: string, verificacion: string }} EntryFilters
 */

const PAGE_SIZE = 50;
/** @type {EntryFilters} */
const NO_FILTERS = { q: '', proyecto: '', familia: '', tipo: '', verificacion: '' };
const VERIFICATION = [
  { value: '', label: 'Todas' },
  { value: 'pendiente', label: 'Pendientes' },
  { value: 'verificado', label: 'Verificadas' },
  { value: 'no-verificable', label: 'No verificables' },
];

/**
 * The address of a page of entries: a search by relevance when there is text (the search does not
 * filter by verification), otherwise the list, most recently updated first.
 * @param {EntryFilters} filters
 * @param {number} offset
 */
export function entriesPath(filters, offset) {
  const query = new URLSearchParams({ limit: String(PAGE_SIZE) });
  if (offset) query.set('cursor', String(offset));
  if (filters.proyecto) query.set('project', filters.proyecto);
  if (filters.familia) query.set('familia', filters.familia);
  if (filters.tipo) query.set('tipo', filters.tipo);
  const text = filters.q.trim();
  if (text) {
    query.set('q', text);
    return `/entries/search?${query}`;
  }
  if (filters.verificacion) query.set('verificacion', filters.verificacion);
  return `/entries?${query}`;
}

/** @param {EntryFilters} filters */
function hasFilters(filters) {
  return Object.values(filters).some(Boolean);
}

const SHORT_TEXT = 'Escriba al menos 2 caracteres, o deje el campo vacío para ver la lista.';

/**
 * What Entradas opens with: what the tab remembered, unless the address brings a text to search (the
 * search of the top bar), which starts a new search with that text alone. A text of one character
 * cannot be searched: the page keeps what it had.
 * @param {{ filters: EntryFilters, offset: number }} remembered
 * @param {string | undefined} q
 * @returns {{ filters: EntryFilters, offset: number }}
 */
export function openingView(remembered, q) {
  const text = q?.trim() ?? '';
  return text.length >= 2 ? { filters: { ...NO_FILTERS, q: text }, offset: 0 } : remembered;
}

/**
 * Every entry the vault serves: a search by text, or the list with filters, in pages. The selects apply
 * as soon as they change; the text, with «Buscar» or Enter. The filters stay while the tab is open. The
 * search of the top bar arrives as `?q=`.
 * @param {{ params?: Record<string, string> }} props
 */
export function EntriesPage({ params = {} }) {
  const [view, setView] = useRemembered('entradas', { filters: NO_FILTERS, offset: 0 }, (remembered) => openingView(remembered, params.q));
  const short = (params.q?.trim() ?? '').length === 1;
  const [text, setText] = useState(short ? (params.q?.trim() ?? '') : view.filters.q);
  const [textError, setTextError] = useState(short ? SHORT_TEXT : '');
  /** @type {import('../hooks/useApi.js').ApiState<ProjectSummary[]>} */
  const projects = useApi('/projects');
  /** @type {import('../hooks/useApi.js').ApiState<PanelConfig>} */
  const config = useApi('/config');
  /** @type {import('../hooks/useApi.js').ApiState<EntryList & SearchResults>} */
  const list = useApi(entriesPath(view.filters, view.offset));
  useOffsetWithin(list.data?.total, view.offset, PAGE_SIZE, (offset) => setView({ filters: view.filters, offset }));
  const { filters } = view;

  const apply = (/** @type {EntryFilters} */ next) => setView({ filters: next, offset: 0 });
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    const q = text.trim();
    if (q.length === 1) {
      setTextError(SHORT_TEXT);
      return;
    }
    apply({ ...filters, q });
    list.reload();
  };
  const clear = () => {
    setText('');
    setTextError('');
    apply(NO_FILTERS);
  };

  const families = projectFamilies(projects.data ?? []);
  const rows = list.data ? (list.data.results ?? list.data.entries ?? []) : [];
  const searching = filters.q !== '';
  const create = html`<${Link} to=${withQuery('/entradas/nueva', { proyecto: filters.proyecto })} variant="secondary">Nueva entrada<//>`;
  return html`<${PageTemplate} title="Entradas" actions=${create}>
    <form class="kb-card kb-filters" role="search" aria-label="Buscar entradas" onSubmit=${submit}>
      <${Field} id="entradas-texto" label="Buscar" error=${textError}>
        <${Input}
          id="entradas-texto"
          type="search"
          value=${text}
          onInput=${(/** @type {string} */ value) => {
            setText(value);
            setTextError('');
          }}
          placeholder="cobro duplicado"
          maxLength=${500}
          autocomplete="off"
          invalid=${Boolean(textError)}
          describedBy=${textError ? 'entradas-texto-error entradas-nota' : 'entradas-nota'}
        />
      <//>
      <${Field} id="entradas-proyecto" label="Proyecto">
        <${Select}
          id="entradas-proyecto"
          value=${filters.proyecto}
          onChange=${(/** @type {string} */ proyecto) => apply({ ...filters, proyecto, familia: '' })}
          options=${projectOptions(projects.data, 'Todos')}
        />
      <//>
      ${
        families.length
          ? html`<${Field} id="entradas-familia" label="Familia" hint="Todos los proyectos de la familia, como los forks de un mismo producto.">
              <${Select}
                id="entradas-familia"
                value=${filters.familia ?? ''}
                onChange=${(/** @type {string} */ familia) => apply({ ...filters, familia, proyecto: '' })}
                options=${[{ value: '', label: 'Todas' }, ...families.map((value) => ({ value, label: value }))]}
                describedBy="entradas-familia-hint"
              />
            <//>`
          : null
      }
      <${Field} id="entradas-tipo" label="Tipo">
        <${Select} id="entradas-tipo" value=${filters.tipo} onChange=${(/** @type {string} */ tipo) => apply({ ...filters, tipo })} options=${typeOptions(config.data?.tipos, 'Todos')} />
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
      <div class="kb-actions">
        <${Button} type="submit">Buscar<//>
        <${Button} variant="secondary" disabled=${!hasFilters(filters) && !text} onClick=${clear}>Quitar los filtros<//>
      </div>
    </form>
    <p id="entradas-nota" class="kb-muted kb-note">
      Con texto, la búsqueda ordena por relevancia y no filtra por verificación. Sin texto, primero van las actualizadas más recientemente.
    </p>
    ${projects.error ? html`<${ErrorBanner} ...${projects.error} onRetry=${projects.reload} />` : null}
    ${config.error ? html`<${ErrorBanner} ...${config.error} onRetry=${config.reload} />` : null}
    ${list.error ? html`<${ErrorBanner} ...${list.error} onRetry=${list.reload} />` : null}
    ${
      list.data
        ? html`<p class="kb-muted" aria-live="polite">${plural(list.data.total, searching ? 'resultado' : 'entrada', searching ? 'resultados' : 'entradas')}</p>
            <${EntryTable} entries=${rows} />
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
          ? html`<${Spinner} label="Cargando las entradas" />`
          : null
    }
  <//>`;
}
