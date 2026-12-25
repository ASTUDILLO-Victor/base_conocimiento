// @ts-check
import { Select } from '../components/atoms/Select.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { Pagination } from '../components/molecules/Pagination.js';
import { AssignDialog } from '../components/organisms/AssignDialog.js';
import { ProposalTable } from '../components/organisms/ProposalTable.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { plural } from '../core/format.js';
import { html, useState } from '../core/html.js';
import { projectOptions } from '../core/options.js';
import { useApi } from '../hooks/useApi.js';
import { useOffsetWithin } from '../hooks/useOffsetWithin.js';
import { useRemembered } from '../hooks/useRemembered.js';
import { helpFor } from '../core/help.js';

/**
 * @typedef {import('../core/types.js').ProposalList} ProposalList
 * @typedef {import('../core/types.js').ProjectSummary} ProjectSummary
 * @typedef {{ estado: string, proyecto: string }} ProposalFilters
 */

const PAGE_SIZE = 50;
const STATES = [
  { value: 'pendiente', label: 'Pendientes' },
  { value: 'aprobada', label: 'Aprobadas' },
  { value: 'rechazada', label: 'Rechazadas' },
  { value: '', label: 'Todas' },
];

/** The address of a page of proposals, with only the filters that have a value. @param {ProposalFilters} filters @param {number} offset */
export function proposalsPath(filters, offset) {
  const query = new URLSearchParams({ limit: String(PAGE_SIZE) });
  if (offset) query.set('cursor', String(offset));
  if (filters.estado) query.set('estado', filters.estado);
  if (filters.proyecto) query.set('project', filters.proyecto);
  return `/proposals?${query}`;
}

/**
 * The proposals of change that agents and people made (ADR-007): first the pending ones, which wait for
 * a reviewer who is not who made them. The filters stay while the tab is open.
 */
export function ProposalsPage() {
  const [view, setView] = useRemembered('propuestas', { filters: /** @type {ProposalFilters} */ ({ estado: 'pendiente', proyecto: '' }), offset: 0 });
  const { filters } = view;
  /** @type {import('../hooks/useApi.js').ApiState<ProjectSummary[]>} */
  const projects = useApi('/projects');
  /** @type {import('../hooks/useApi.js').ApiState<ProposalList>} */
  const list = useApi(proposalsPath(filters, view.offset));
  useOffsetWithin(list.data?.total, view.offset, PAGE_SIZE, (offset) => setView({ filters, offset }));
  const apply = (/** @type {ProposalFilters} */ next) => setView({ filters: next, offset: 0 });

  // Giving a pending one to another reviewer (SC-2026-052).
  const [reassigning, setReassigning] = useState(/** @type {import('../components/organisms/AssignDialog.js').AssignTarget | null} */ (null));
  const reassign = (/** @type {import('../core/types.js').ProposalSummary} */ row) =>
    setReassigning({ ids: [row.id], project: row.id.split('-')[1] ?? '', kind: 'revision', title: row.id });
  return html`<${PageTemplate}
    help=${helpFor('/propuestas')} title="Propuestas">
    <div class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="group" aria-label="Filtrar las propuestas">
      <${Field} id="propuestas-estado" label="Estado">
        <${Select} id="propuestas-estado" value=${filters.estado} onChange=${(/** @type {string} */ estado) => apply({ ...filters, estado })} options=${STATES} />
      <//>
      <${Field} id="propuestas-proyecto" label="Proyecto">
        <${Select}
          id="propuestas-proyecto"
          value=${filters.proyecto}
          onChange=${(/** @type {string} */ proyecto) => apply({ ...filters, proyecto })}
          options=${projectOptions(projects.data, 'Todos')}
        />
      <//>
    </div>
    ${projects.error ? html`<${ErrorBanner} ...${projects.error} onRetry=${projects.reload} />` : null}
    ${list.error ? html`<${ErrorBanner} ...${list.error} onRetry=${list.reload} />` : null}
    ${
      list.data
        ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${plural(list.data.total, 'propuesta', 'propuestas')}</p>
            <${ProposalTable} proposals=${list.data.propuestas} onReassign=${reassign} />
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
          ? html`<${Spinner} label="Cargando las propuestas" />`
          : null
    }
    <${AssignDialog}
      target=${reassigning}
      onDone=${() => {
        setReassigning(null);
        list.reload();
      }}
      onCancel=${() => setReassigning(null)}
    />
  <//>`;
}
