// @ts-check
import { Badge } from '../components/atoms/Badge.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { ProjectSelect } from '../components/molecules/ProjectSelect.js';
import { DataTable } from '../components/organisms/DataTable.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { helpFor } from '../core/help.js';
import { html } from '../core/html.js';
import { useApi } from '../hooks/useApi.js';
import { useRemembered } from '../hooks/useRemembered.js';

/**
 * @typedef {{ id: string, titulo: string, proyecto: string, desde: string, dias: number, detalle?: string }} WorkItem
 * @typedef {{
 *   usuario: string,
 *   nombre?: string,
 *   frenado: boolean,
 *   motivos: string[],
 *   devueltas: WorkItem[],
 *   sin_evidencia: WorkItem[],
 *   sin_integrar: WorkItem[],
 *   esperando_qa: WorkItem[],
 * }} TeamRow What `GET /work` gives of a person (SC-2026-045).
 */

/** Where «Seguimiento» asks, for every project the reviewer reaches or for one. @param {string} project */
export function workPath(project) {
  return project ? `/work?${new URLSearchParams({ proyecto: project })}` : '/work';
}

/**
 * A count of a list that opens it: the entries, each with how many days it has been there.
 * @param {WorkItem[]} items
 * @param {string} label
 */
export function workCell(items, label) {
  if (!items.length) return html`<span class="text-suave">0</span>`;
  return html`<details class="group/work">
    <summary class="cursor-pointer font-medium" aria-label=${`${items.length} ${label}`}>${items.length}</summary>
    <ul class="grid gap-1 p-0 mt-1 list-none">
      ${items.map(
        (item) => html`<li key=${item.id} class="text-nota">
          <${Link} to=${`/entradas/${item.id}`}>${item.id}<//> · ${item.titulo} · ${item.dias === 1 ? '1 día' : `${item.dias} días`}
          ${item.detalle ? html`<span class="block text-suave wrap-anywhere">${item.detalle}</span>` : null}
        </li>`,
      )}
    </ul>
  </details>`;
}

/** The days the oldest of a list has waited, or nothing. @param {WorkItem[]} items */
function oldest(items) {
  const days = Math.max(...items.map((item) => item.dias));
  return items.length ? ` (el más antiguo, ${days === 1 ? '1 día' : `${days} días`})` : '';
}

/** @type {Array<import('../components/organisms/DataTable.js').Column<TeamRow>>} */
const COLUMNS = [
  {
    key: 'usuario',
    label: 'Persona',
    render: (row) => html`<span class="font-medium">${row.nombre ?? row.usuario}</span><span class="block text-nota text-suave">${row.usuario}</span>`,
  },
  {
    key: 'estado',
    label: 'Estado',
    nowrap: true,
    sort: (row) => Number(row.frenado),
    render: (row) =>
      row.frenado
        ? html`<${Badge} tone="danger" dot=${true}>Frenada<//><span class="block text-nota text-suave">${row.motivos.join(' ')}</span>`
        : html`<${Badge} tone="ok" dot=${true}>Puede seguir<//>`,
  },
  {
    key: 'esperando_qa',
    label: 'Esperan a QA',
    sort: (row) => row.esperando_qa.length,
    render: (row) => html`${workCell(row.esperando_qa, 'esperan a QA')}<span class="text-nota text-suave">${oldest(row.esperando_qa)}</span>`,
  },
  { key: 'devueltas', label: 'Devueltas', sort: (row) => row.devueltas.length, render: (row) => workCell(row.devueltas, 'devueltas') },
  { key: 'sin_integrar', label: 'Sin integrar', sort: (row) => row.sin_integrar.length, render: (row) => workCell(row.sin_integrar, 'sin integrar') },
  { key: 'sin_evidencia', label: 'Sin evidencia', sort: (row) => row.sin_evidencia.length, render: (row) => workCell(row.sin_evidencia, 'sin evidencia') },
];

/**
 * «Seguimiento» (SC-2026-045), for reviewers and administrators: a row per person with what waits for QA and since when,
 * what QA returned, what was verified and did not reach the main branch, and whether the cycle stops them. Only the
 * people and changes of the projects the reviewer reaches; filtered by project. Each number opens its list.
 */
export function TrackingPage() {
  const [filter, setFilter] = useRemembered('seguimiento', { project: '' });
  /** @type {import('../hooks/useApi.js').ApiState<{ personas: TeamRow[], tope: number }>} */
  const work = useApi(workPath(filter.project));
  const people = work.data?.personas ?? [];
  const stopped = people.filter((row) => row.frenado).length;
  return html`<${PageTemplate}
    help=${helpFor('/seguimiento')}
    title="Seguimiento"
    description="Lo que cada persona tiene abierto en el ciclo: lo que espera a QA, lo devuelto y lo verificado que no llegó a la rama principal."
  >
    <div class="flex flex-wrap items-end gap-3">
      <${Field} id="seguimiento-proyecto" label="Proyecto">
        <${ProjectSelect} id="seguimiento-proyecto" value=${filter.project} onChange=${(/** @type {string} */ project) => setFilter({ project })} first="Todos" />
      <//>
      ${work.data ? html`<p class="text-nota text-suave" aria-live="polite">${stopped === 1 ? '1 persona frenada' : `${stopped} personas frenadas`}; el tope de cambios esperando a QA es ${work.data.tope}.</p>` : null}
    </div>
    ${work.error ? html`<${ErrorBanner} ...${work.error} onRetry=${work.reload} />` : null}
    ${
      work.data
        ? html`<${DataTable}
            caption="Lo que cada persona tiene abierto"
            columns=${COLUMNS}
            rows=${people}
            rowKey=${(/** @type {TeamRow} */ row) => row.usuario}
            empty="Nadie tiene nada abierto en el ciclo."
          />`
        : work.loading
          ? html`<${Spinner} label="Cargando el seguimiento" />`
          : null
    }
  <//>`;
}
