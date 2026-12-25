// @ts-check
import { Input } from '../components/atoms/Input.js';
import { Select } from '../components/atoms/Select.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { Pagination } from '../components/molecules/Pagination.js';
import { Tabs } from '../components/molecules/Tabs.js';
import { CatalogGroups } from '../components/organisms/CatalogGroups.js';
import { ReviewQueueTable } from '../components/organisms/ReviewQueueTable.js';
import { AssignDialog } from '../components/organisms/AssignDialog.js';
import { VerificationQueueTable } from '../components/organisms/VerificationQueueTable.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { ApiError } from '../core/errors.js';
import { plural } from '../core/format.js';
import { html, useState } from '../core/html.js';
import { STATES } from '../core/new-entry.js';
import { typeOptions } from '../core/options.js';
import {
  acceptBody,
  EVIDENCE_FILTERS,
  groupPlace,
  groupsPath,
  KNOWLEDGE_TYPES,
  knowledgeQueuePath,
  NO_KNOWLEDGE_FILTERS,
  QUEUE_ORDERS,
  QUEUE_PAGE_SIZE,
  REVIEW_PAGE_SIZE,
  reviewQueuePath,
  rhythmLine,
  WAIT_FROM,
  WAIT_STEPS,
} from '../core/verification.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { useOffsetWithin } from '../hooks/useOffsetWithin.js';
import { useRemembered } from '../hooks/useRemembered.js';
import { showToast } from '../hooks/useToast.js';
import { helpFor } from '../core/help.js';
import { ProjectSelect } from '../components/molecules/ProjectSelect.js';

/**
 * @typedef {import('../core/types.js').ProjectSummary} ProjectSummary
 * @typedef {import('../core/verification.js').KnowledgeFilters} KnowledgeFilters
 * @typedef {import('../core/verification.js').CatalogGroup} CatalogGroup
 * @typedef {import('../components/organisms/VerificationQueueTable.js').QueueRow} QueueRow
 * @typedef {import('../components/organisms/CatalogGroups.js').SamplePreview} SamplePreview
 * @typedef {import('../components/organisms/ReviewQueueTable.js').ReviewRow} ReviewRow
 * @typedef {{ conocimiento: number, catalogo: number, revision?: number }} PerClass
 * @typedef {{ total: number, results: QueueRow[], por_clase: PerClass }} QueueList
 * @typedef {{ grupos: CatalogGroup[], por_clase: PerClass }} GroupList
 * @typedef {{ total: number, results: ReviewRow[], por_clase: PerClass }} ReviewList
 * @typedef {{ verificadas: number, omitidas: Array<{ id: string, motivo: string }>, commit?: string }} GroupAccepted
 * @typedef {'conocimiento' | 'catalogo' | 'revision'} QueueTab
 * @typedef {{ tab: QueueTab, filters: KnowledgeFilters, offset: number, catalogProject: string, reviewProject?: string, reviewOffset?: number }} QueueView
 */

/** How far a change or a decision got: the queue can show, for instance, only the changes declared resolved. */
export const QUEUE_STATES = [...STATES.estado_cambio, ...STATES.estado_decision];

/** @type {QueueView} */
const NO_VIEW = { tab: 'conocimiento', filters: NO_KNOWLEDGE_FILTERS, offset: 0, catalogProject: '' };

/**
 * The filters an address of the queue may bring, each with the values it takes: an alert of Inicio opens exactly the
 * list it counted (SC-2026-050), with the state, the evidence and the wait it means.
 * @type {Array<[keyof KnowledgeFilters, (value: string) => boolean]>}
 */
const ADDRESS_FILTERS = [
  ['estado', (value) => QUEUE_STATES.includes(value)],
  ['evidencia', (value) => EVIDENCE_FILTERS.some((one) => one.value === value)],
  ['espera', (value) => WAIT_STEPS.some((days) => String(days) === value)],
  ['espera_desde', (value) => WAIT_FROM.some((one) => one.value === value && value !== '')],
  ['orden', (value) => value === 'antiguedad'],
];

/**
 * What the queue opens with: what the tab remembered, unless the address brings filters (the alerts of Inicio send
 * `?estado=resuelto&evidencia=no-encontrada`, or the state with a wait since the resolution), which open the knowledge
 * with those filters alone. A value the queue does not know is left out.
 * @param {QueueView} remembered
 * @param {Record<string, string>} [params]
 * @returns {QueueView}
 */
export function openingQueue(remembered, params = {}) {
  const brought = ADDRESS_FILTERS.filter(([key, valid]) => typeof params[key] === 'string' && valid(params[key]));
  if (brought.length) return { ...NO_VIEW, filters: { ...NO_KNOWLEDGE_FILTERS, ...Object.fromEntries(brought.map(([key]) => [key, params[key]])) } };
  return { ...NO_VIEW, ...remembered, filters: { ...NO_KNOWLEDGE_FILTERS, ...remembered.filters } };
}

/** The tab a name of the address or of what was remembered stands for; anything else is the knowledge. @param {string} tab @returns {QueueTab} */
export function queueTab(tab) {
  return tab === 'catalogo' || tab === 'revision' ? tab : 'conocimiento';
}

/**
 * The verification queue (SC-2026-018), in three tabs. **Conocimiento**: what a reviewer opens one by one, the oldest
 * first, with its author and how long it waits; the verdict is given on the entry's page. **Catálogo**: projects,
 * modules, options and documents by group, accepted together once the sample of each was opened. **Para revisar de
 * nuevo** (SC-2026-035): verified knowledge whose day came, opened one by one to say whether it still holds.
 * @param {{ params?: Record<string, string> }} props
 */
export function VerificationPage({ params = {} }) {
  // Giving an entry of the queue to another reviewer (SC-2026-052).
  const [reassigning, setReassigning] = useState(/** @type {import('../components/organisms/AssignDialog.js').AssignTarget | null} */ (null));
  const [view, setView] = useRemembered('verificacion', NO_VIEW, (remembered) => openingQueue(remembered, params));
  const { filters } = view;
  /** @type {import('../hooks/useApi.js').ApiState<QueueList>} */
  const knowledge = useApi(view.tab === 'conocimiento' ? knowledgeQueuePath(filters, view.offset) : null);
  /** @type {import('../hooks/useApi.js').ApiState<GroupList>} */
  const groups = useApi(view.tab === 'catalogo' ? groupsPath(view.catalogProject) : null);
  const reviewProject = view.reviewProject ?? '';
  const reviewOffset = view.reviewOffset ?? 0;
  /** @type {import('../hooks/useApi.js').ApiState<ReviewList>} */
  const review = useApi(view.tab === 'revision' ? reviewQueuePath(reviewProject, reviewOffset) : null);
  useOffsetWithin(knowledge.data?.total, view.offset, QUEUE_PAGE_SIZE, (offset) => setView({ ...view, offset }));
  useOffsetWithin(review.data?.total, reviewOffset, REVIEW_PAGE_SIZE, (offset) => setView({ ...view, reviewOffset: offset }));
  // What the reviewer opened of each sample, while the page is open.
  const [seen, setSeen] = useState(/** @type {string[]} */ ([]));
  const [preview, setPreview] = useState(/** @type {SamplePreview | null} */ (null));
  const [opening, setOpening] = useState(/** @type {string | undefined} */ (undefined));
  const [accepting, setAccepting] = useState(/** @type {string | undefined} */ (undefined));

  const apply = (/** @type {KnowledgeFilters} */ next) => setView({ ...view, filters: next, offset: 0 });
  const set = (/** @type {keyof KnowledgeFilters} */ key) => (/** @type {string} */ value) => apply({ ...filters, [key]: value });

  const open = useAction(async (/** @type {string} */ id) => {
    setOpening(id);
    try {
      const entry = /** @type {{ id: string, titulo: string, tipo: string, body?: string }} */ (await api.get(`/entries/${id}`));
      setPreview({ id: entry.id, titulo: entry.titulo, tipo: entry.tipo, cuerpo: entry.body ?? '' });
      setSeen((current) => (current.includes(id) ? current : [...current, id]));
    } finally {
      setOpening(undefined);
    }
  });

  const accept = useAction(async (/** @type {CatalogGroup} */ group) => {
    setAccepting(group.grupo);
    try {
      const result = /** @type {GroupAccepted} */ (await api.post('/verification/groups/accept', acceptBody(group, seen)));
      const left = result.omitidas.length
        ? `; ${plural(result.omitidas.length, 'quedó afuera', 'quedaron afuera')}: ${result.omitidas.map((one) => `${one.id} (${one.motivo})`).join(', ')}`
        : '';
      showToast({
        kind: 'ok',
        title: `Grupo aceptado: ${groupPlace(group)}`,
        detail: `${plural(result.verificadas, 'entrada verificada', 'entradas verificadas')}${left}`,
      });
    } catch (error) {
      // Someone changed the group since it was read: the list comes again, with its new sample.
      if (error instanceof ApiError && error.code === 'VERSION_CONFLICT') groups.reload();
      throw error;
    } finally {
      setAccepting(undefined);
    }
    setPreview(null);
    groups.reload();
  });

  // The counts come with whichever list is open: what the reviewer may see of each class.
  const perClass = knowledge.data?.por_clase ?? groups.data?.por_clase ?? review.data?.por_clase;
  // The rhythm of the queue, from the verdicts of the last weeks (SC-2026-036, SC-2026-034).
  /** @type {import('../hooks/useApi.js').ApiState<{ semanas: Array<{ curacion: { veredictos: number } }> }>} */
  const indicators = useApi('/indicators');
  const tabs = [
    { key: 'conocimiento', label: 'Conocimiento', ...(perClass ? { count: perClass.conocimiento } : {}) },
    { key: 'catalogo', label: 'Catálogo', ...(perClass ? { count: perClass.catalogo } : {}) },
    { key: 'revision', label: 'Para revisar de nuevo', ...(perClass?.revision !== undefined ? { count: perClass.revision } : {}) },
  ];
  const knowledgePanel = html`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar el conocimiento">
      <${Field} id="verificacion-proyecto" label="Proyecto">
        <${ProjectSelect} id="verificacion-proyecto" value=${filters.proyecto} onChange=${set('proyecto')} first="Todos" />
      <//>
      <${Field} id="verificacion-tipo" label="Tipo">
        <${Select} id="verificacion-tipo" value=${filters.tipo} onChange=${set('tipo')} options=${typeOptions(KNOWLEDGE_TYPES, 'Todos')} />
      <//>
      <${Field} id="verificacion-orden" label="Orden">
        <${Select} id="verificacion-orden" value=${filters.orden} onChange=${set('orden')} options=${QUEUE_ORDERS} />
      <//>
      <${Field} id="verificacion-estado" label="Estado">
        <${Select}
          id="verificacion-estado"
          value=${filters.estado}
          onChange=${set('estado')}
          options=${[{ value: '', label: 'Todos' }, ...QUEUE_STATES.map((value) => ({ value, label: value }))]}
        />
      <//>
      <details class="[grid-column:1_/_-1] [&>div]:grid [&>div]:items-start [&>div]:gap-3 [&>summary]:w-fit [&>div]:mt-3 [&>summary]:text-nota [&>summary]:font-medium [&>summary]:text-accion [&>div]:animate-cae [&>div]:[grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))]" open=${Boolean(filters.modulo || filters.autor || filters.espera || filters.evidencia || filters.espera_desde)}>
        <summary>Más filtros: módulo, autor, espera y evidencia</summary>
        <div>
          <${Field} id="verificacion-modulo" label="Módulo" hint="Su ID, como MOD-ERP-CXC.">
            <${Input} id="verificacion-modulo" value=${filters.modulo} onInput=${set('modulo')} />
          <//>
          <${Field} id="verificacion-autor" label="Autor">
            <${Input} id="verificacion-autor" value=${filters.autor} onInput=${set('autor')} />
          <//>
          <${Field} id="verificacion-espera" label="En espera">
            <${Select}
              id="verificacion-espera"
              value=${filters.espera}
              onChange=${set('espera')}
              options=${[{ value: '', label: 'Cualquiera' }, ...WAIT_STEPS.map((days) => ({ value: String(days), label: `Más de ${days} días` }))]}
            />
          <//>
          <${Field} id="verificacion-espera-desde" label="Contar la espera desde">
            <${Select} id="verificacion-espera-desde" value=${filters.espera_desde} onChange=${set('espera_desde')} options=${WAIT_FROM} />
          <//>
          <${Field} id="verificacion-evidencia" label="Evidencia">
            <${Select}
              id="verificacion-evidencia"
              value=${filters.evidencia}
              onChange=${set('evidencia')}
              options=${[{ value: '', label: 'Cualquiera' }, ...EVIDENCE_FILTERS]}
            />
          <//>
        </div>
      </details>
    </div>
    ${knowledge.error ? html`<${ErrorBanner} ...${knowledge.error} onRetry=${knowledge.reload} />` : null}
    ${
      knowledge.data
        ? html`<p id="verificacion-total" class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite" tabindex="-1">
              ${plural(knowledge.data.total, 'entrada espera', 'entradas esperan')} verificación${
                filters.orden === 'antiguedad'
                  ? ', de la más antigua a la más nueva.'
                  : ': arriba lo más leído, lo reportado y lo más grave; debajo de cada entrada, por qué.'
              }
            </p>
            <${VerificationQueueTable}
              rows=${knowledge.data.results}
              onReassign=${(/** @type {QueueRow} */ row) => setReassigning({ ids: [row.id], project: row.proyecto ?? '', kind: 'revision', title: row.id })}
            />
            ${
              knowledge.data.total > QUEUE_PAGE_SIZE
                ? html`<${Pagination}
                    offset=${view.offset}
                    limit=${QUEUE_PAGE_SIZE}
                    total=${knowledge.data.total}
                    busy=${knowledge.loading}
                    onChange=${(/** @type {number} */ offset) => setView({ ...view, offset })}
                  />`
                : null
            }`
        : knowledge.loading
          ? html`<${Spinner} label="Cargando la cola" />`
          : null
    }
  </div>`;
  const catalogPanel = html`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar el catálogo">
      <${Field} id="catalogo-proyecto" label="Proyecto">
        <${ProjectSelect}
          id="catalogo-proyecto"
          value=${view.catalogProject}
          onChange=${(/** @type {string} */ catalogProject) => setView({ ...view, catalogProject })}
          first="Todos"
        />
      <//>
    </div>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      El catálogo describe lo que existe y suele cargarse en tandas: se acepta por grupo, después de abrir la muestra que eligió el servidor.
    </p>
    ${groups.error ? html`<${ErrorBanner} ...${groups.error} onRetry=${groups.reload} />` : null}
    ${
      groups.data
        ? html`<${CatalogGroups}
            groups=${groups.data.grupos}
            seen=${seen}
            opening=${opening}
            preview=${preview}
            accepting=${accepting}
            onOpen=${open.run}
            onAccept=${accept.run}
          />`
        : groups.loading
          ? html`<${Spinner} label="Cargando el catálogo" />`
          : null
    }
  </div>`;
  const reviewPanel = html`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar lo que hay que revisar de nuevo">
      <${Field} id="revision-proyecto" label="Proyecto">
        <${ProjectSelect}
          id="revision-proyecto"
          value=${reviewProject}
          onChange=${(/** @type {string} */ project) => setView({ ...view, reviewProject: project, reviewOffset: 0 })}
          first="Todos"
        />
      <//>
    </div>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      El conocimiento, las decisiones y la arquitectura verificados se revisan de nuevo a los 180 días: si siguen vigentes, se verifican otra vez con lo
      que se comprobó; si no, se devuelven o se propone retirarlos.
    </p>
    ${review.error ? html`<${ErrorBanner} ...${review.error} onRetry=${review.reload} />` : null}
    ${
      review.data
        ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${plural(review.data.total, 'entrada', 'entradas')} para revisar de nuevo, de la que venció primero a la última.</p>
            <${ReviewQueueTable} rows=${review.data.results} />
            ${
              review.data.total > REVIEW_PAGE_SIZE
                ? html`<${Pagination}
                    offset=${reviewOffset}
                    limit=${REVIEW_PAGE_SIZE}
                    total=${review.data.total}
                    busy=${review.loading}
                    onChange=${(/** @type {number} */ offset) => setView({ ...view, reviewOffset: offset })}
                  />`
                : null
            }`
        : review.loading
          ? html`<${Spinner} label="Cargando lo que hay que revisar de nuevo" />`
          : null
    }
  </div>`;
  const panels = { conocimiento: knowledgePanel, catalogo: catalogPanel, revision: reviewPanel };
  return html`<${PageTemplate}
    help=${helpFor('/verificacion')}
    title="Verificación"
    description="El conocimiento se abre y se verifica de a una entrada; el catálogo se acepta por grupo, después de abrir una muestra; lo verificado se revisa de nuevo a los 180 días."
  >
    ${perClass && indicators.data ? html`<p class="px-3 py-2 rounded-lg font-medium">${rhythmLine(perClass.conocimiento, indicators.data.semanas)}</p>` : null}
    <${Tabs}
      id="verificacion"
      label="Clases de la cola"
      tabs=${tabs}
      current=${view.tab}
      onChange=${(/** @type {string} */ tab) => setView({ ...view, tab: queueTab(tab) })}
      >${panels[queueTab(view.tab)]}<//
    >
    <${AssignDialog}
      target=${reassigning}
      onDone=${() => {
        setReassigning(null);
        knowledge.reload();
      }}
      onCancel=${() => setReassigning(null)}
    />
  <//>`;
}
