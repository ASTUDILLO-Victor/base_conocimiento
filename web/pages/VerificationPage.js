// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Select } from '../components/atoms/Select.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { Pagination } from '../components/molecules/Pagination.js';
import { EntryTable } from '../components/organisms/EntryTable.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { ApiError } from '../core/errors.js';
import { plural } from '../core/format.js';
import { html, useState } from '../core/html.js';
import { STATES } from '../core/new-entry.js';
import { projectOptions, typeOptions } from '../core/options.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { useOffsetWithin } from '../hooks/useOffsetWithin.js';
import { useFocusLater } from '../hooks/useFocusLater.js';
import { useRemembered } from '../hooks/useRemembered.js';
import { showToast } from '../hooks/useToast.js';

/**
 * @typedef {import('../core/types.js').EntryList} EntryList
 * @typedef {import('../core/types.js').EntrySummary} EntrySummary
 * @typedef {import('../core/types.js').ProjectSummary} ProjectSummary
 * @typedef {{ proyecto: string, tipo: string, estado: string }} VerificationFilters
 * @typedef {'verificado' | 'no-verificable'} Verdict
 */

const PAGE_SIZE = 50;
/** @type {VerificationFilters} */
const NO_FILTERS = { proyecto: '', tipo: '', estado: '' };
/** How far a change or a decision got: the queue can show, for instance, only the changes declared resolved. */
const QUEUE_STATES = [...STATES.estado_cambio, ...STATES.estado_decision];
/** The knowledge a reviewer checks; users, proposals and the generated indexes are not in the queue. */
export const VERIFIABLE_TYPES = [
  'proyecto',
  'modulo',
  'opcion',
  'arquitectura',
  'decision',
  'conocimiento',
  'fix',
  'funcionalidad',
  'opcion-nueva',
  'documento',
];

/** The address of a page of the queue: what waits for verification, of the types a reviewer checks. @param {VerificationFilters} filters @param {number} offset */
export function verificationPath(filters, offset) {
  const query = new URLSearchParams({ verificacion: 'pendiente', tipo: filters.tipo || VERIFIABLE_TYPES.join(','), limit: String(PAGE_SIZE) });
  if (offset) query.set('cursor', String(offset));
  if (filters.proyecto) query.set('project', filters.proyecto);
  if (filters.estado) query.set('estado', filters.estado);
  return `/entries?${query}`;
}

/**
 * What the queue opens with: what the tab remembered, unless the address brings a state (the tile
 * «Resueltos sin verificar» of Inicio sends `?estado=resuelto`), which starts the queue with that state alone.
 * @param {{ filters: VerificationFilters, offset: number }} remembered
 * @param {string | undefined} estado
 * @returns {{ filters: VerificationFilters, offset: number }}
 */
export function openingQueue(remembered, estado) {
  if (estado && QUEUE_STATES.includes(estado)) return { filters: { ...NO_FILTERS, estado }, offset: 0 };
  return { filters: { ...NO_FILTERS, ...remembered.filters }, offset: remembered.offset };
}

/**
 * The body of `PATCH /entries/:id` that records the verdict of a reviewer on an entry, at the version
 * the list showed: if someone changed it since, the server refuses it.
 * @param {EntrySummary} entry
 * @param {Verdict} verdict
 */
export function verdictBody(entry, verdict) {
  return { expected_version: entry.version, operaciones: [{ op: 'set_field', campo: 'verificacion', valor: verdict }] };
}

/**
 * The verification queue: the entries a reviewer has not checked yet, most recently updated first.
 * «Verificada» records who checked it and when; «No verificable», that it cannot be checked (the server
 * removes then who and when). The filters stay while the tab is open; the address may bring a state.
 * @param {{ params?: Record<string, string> }} props
 */
export function VerificationPage({ params = {} }) {
  const [view, setView] = useRemembered('verificacion', { filters: NO_FILTERS, offset: 0 }, (remembered) => openingQueue(remembered, params['estado']));
  const { filters } = view;
  const [working, setWorking] = useState(/** @type {{ id: string, verdict: Verdict } | null} */ (null));
  const focusLater = useFocusLater();
  /** @type {import('../hooks/useApi.js').ApiState<ProjectSummary[]>} */
  const projects = useApi('/projects');
  /** @type {import('../hooks/useApi.js').ApiState<EntryList>} */
  const list = useApi(verificationPath(filters, view.offset));
  useOffsetWithin(list.data?.total, view.offset, PAGE_SIZE, (offset) => setView({ filters, offset }));
  const apply = (/** @type {VerificationFilters} */ next) => setView({ filters: next, offset: 0 });

  const judge = useAction(async (/** @type {EntrySummary} */ entry, /** @type {Verdict} */ verdict) => {
    if (working) return;
    setWorking({ id: entry.id, verdict });
    try {
      await api.patch(`/entries/${entry.id}`, verdictBody(entry, verdict));
      showToast({
        kind: 'ok',
        title: verdict === 'verificado' ? 'Entrada verificada' : 'Entrada marcada como no verificable',
        detail: `${entry.id} · ${entry.titulo}`,
      });
    } catch (error) {
      // Someone changed it since the list was read: the list comes again, with its current version.
      if (error instanceof ApiError && error.code === 'VERSION_CONFLICT') list.reload();
      throw error;
    } finally {
      setWorking(null);
    }
    list.reload();
    // The row goes away with its buttons: the count of the queue takes the focus, and is read.
    focusLater('verificacion-total');
  });

  // The row that works keeps its buttons enabled (a disabled button drops the focus), and the clicked one
  // shows it is busy; the other rows wait.
  /** @param {EntrySummary} entry @param {Verdict} verdict */
  const state = (entry, verdict) => ({
    busy: working?.id === entry.id && working.verdict === verdict,
    disabled: working !== null && working.id !== entry.id,
  });
  const actions = {
    label: 'Revisión',
    render: (/** @type {EntrySummary} */ entry) => html`<span class="kb-actions">
      <${Button} variant="secondary" size="sm" ...${state(entry, 'verificado')} onClick=${() => judge.run(entry, 'verificado')}>Verificada<//>
      <${Button} variant="ghost" size="sm" ...${state(entry, 'no-verificable')} onClick=${() => judge.run(entry, 'no-verificable')}>No verificable<//>
    </span>`,
  };
  return html`<${PageTemplate}
    title="Verificación"
    description="Entradas que un revisor todavía no verificó: proyectos, módulos, opciones, cambios, decisiones, conocimiento y documentos. Ábralas para revisarlas antes de marcarlas."
  >
    <div class="kb-card kb-filters" role="group" aria-label="Filtrar la cola">
      <${Field} id="verificacion-proyecto" label="Proyecto">
        <${Select}
          id="verificacion-proyecto"
          value=${filters.proyecto}
          onChange=${(/** @type {string} */ proyecto) => apply({ ...filters, proyecto })}
          options=${projectOptions(projects.data, 'Todos')}
        />
      <//>
      <${Field} id="verificacion-tipo" label="Tipo">
        <${Select} id="verificacion-tipo" value=${filters.tipo} onChange=${(/** @type {string} */ tipo) => apply({ ...filters, tipo })} options=${typeOptions(VERIFIABLE_TYPES, 'Todos')} />
      <//>
      <${Field} id="verificacion-estado" label="Estado">
        <${Select}
          id="verificacion-estado"
          value=${filters.estado}
          onChange=${(/** @type {string} */ estado) => apply({ ...filters, estado })}
          options=${[{ value: '', label: 'Todos' }, ...QUEUE_STATES.map((value) => ({ value, label: value }))]}
        />
      <//>
    </div>
    ${projects.error ? html`<${ErrorBanner} ...${projects.error} onRetry=${projects.reload} />` : null}
    ${list.error ? html`<${ErrorBanner} ...${list.error} onRetry=${list.reload} />` : null}
    ${
      list.data
        ? html`<p id="verificacion-total" class="kb-muted" aria-live="polite" tabindex="-1">${plural(list.data.total, 'entrada pendiente', 'entradas pendientes')}</p>
            <${EntryTable} entries=${list.data.entries} caption="Pendientes de verificación" empty="No hay entradas pendientes de verificación." verification=${false} action=${actions} />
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
          ? html`<${Spinner} label="Cargando la cola" />`
          : null
    }
  <//>`;
}
