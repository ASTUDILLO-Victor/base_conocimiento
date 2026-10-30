// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Heading } from '../components/atoms/Heading.js';
import { Input } from '../components/atoms/Input.js';
import { Select } from '../components/atoms/Select.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { EmptyState } from '../components/molecules/EmptyState.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { Pagination } from '../components/molecules/Pagination.js';
import { AuditChain } from '../components/organisms/AuditChain.js';
import { AuditTable } from '../components/organisms/AuditTable.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { formatDateTime, formatMonth } from '../core/format.js';
import { html, useState } from '../core/html.js';
import { useApi } from '../hooks/useApi.js';

/**
 * @typedef {import('../core/types.js').AuditEvents} AuditEvents
 * @typedef {import('../core/types.js').AuditVerification} AuditVerification
 * @typedef {{ user: string, tool: string, result: string }} AuditFilters
 */

const PAGE_SIZE = 50;
/** @type {AuditFilters} */
const NO_FILTERS = { user: '', tool: '', result: '' };
const RESULTS = [
  { value: '', label: 'Todos' },
  { value: 'ok', label: 'Correctos' },
  { value: 'error', label: 'Con error' },
];

/**
 * The address of one page of the records of `month`, with only the filters that have a value.
 * @param {string} month
 * @param {AuditFilters} filters
 * @param {number} offset
 */
export function eventsPath(month, filters, offset) {
  const query = new URLSearchParams({ month, limit: String(PAGE_SIZE) });
  if (offset) query.set('cursor', String(offset));
  for (const [key, value] of Object.entries(filters)) if (value.trim()) query.set(key, value.trim());
  return `/audit/events?${query}`;
}

/**
 * When a month of the audit trail starts and ends: its files follow the UTC calendar, so near midnight
 * a record falls in the neighbouring local month. Undefined where local time is UTC.
 * @param {string} month `AAAA-MM`
 * @returns {{ from: string, to: string } | undefined}
 */
export function monthSpan(month) {
  const [year, number] = month.split('-').map(Number);
  if (!year || !number) return undefined;
  const from = new Date(Date.UTC(year, number - 1, 1));
  const to = new Date(Date.UTC(year, number, 1));
  return from.getTimezoneOffset() === 0 && to.getTimezoneOffset() === 0 ? undefined : { from: from.toISOString(), to: to.toISOString() };
}

/** @param {AuditFilters} filters */
function hasFilters(filters) {
  return filters.user !== '' || filters.tool !== '' || filters.result !== '';
}

/**
 * The audit trail: whether its chain is intact, and its records by month, newest first, with filters
 * and pages. The month and the result apply as soon as they change; the texts, with «Filtrar» or Enter,
 * which also brings the records written since.
 */
export function AuditPage() {
  /** @type {import('../hooks/useApi.js').ApiState<string[]>} */
  const months = useApi('/audit/months');
  /** @type {import('../hooks/useApi.js').ApiState<AuditVerification>} */
  const chain = useApi('/audit/verify');
  const [month, setMonth] = useState('');
  const [draft, setDraft] = useState(NO_FILTERS);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [offset, setOffset] = useState(0);
  const shownMonth = month || months.data?.[0] || '';
  /** @type {import('../hooks/useApi.js').ApiState<AuditEvents>} */
  const events = useApi(shownMonth ? eventsPath(shownMonth, filters, offset) : null);

  const apply = (/** @type {AuditFilters} */ next) => {
    setDraft(next);
    setFilters(next);
    setOffset(0);
  };
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    apply(draft);
    events.reload();
  };

  let records = months.loading ? html`<${Spinner} label="Cargando los meses" />` : null;
  if (months.data && !months.data.length) {
    records = html`<${EmptyState} title="Todavía no hay registros de auditoría." />`;
  } else if (months.data) {
    const span = monthSpan(shownMonth);
    records = html`<form class="kb-filters" role="search" aria-label="Filtrar los registros" onSubmit=${submit}>
        <${Field} id="auditoria-mes" label="Mes">
          <${Select}
            id="auditoria-mes"
            value=${shownMonth}
            onChange=${(/** @type {string} */ value) => {
              setMonth(value);
              setOffset(0);
            }}
            options=${months.data.map((value) => ({ value, label: formatMonth(value) }))}
          />
        <//>
        <${Field} id="auditoria-usuario" label="Usuario">
          <${Input}
            id="auditoria-usuario"
            value=${draft.user}
            onInput=${(/** @type {string} */ user) => setDraft({ ...draft, user: user.toLowerCase() })}
            placeholder="jperez"
            maxLength=${40}
            describedBy="auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${Field} id="auditoria-operacion" label="Operación">
          <${Input}
            id="auditoria-operacion"
            value=${draft.tool}
            onInput=${(/** @type {string} */ tool) => setDraft({ ...draft, tool: tool.toLowerCase() })}
            placeholder="crear_usuario"
            maxLength=${60}
            describedBy="auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${Field} id="auditoria-resultado" label="Resultado">
          <${Select} id="auditoria-resultado" value=${draft.result} onChange=${(/** @type {string} */ result) => apply({ ...draft, result })} options=${RESULTS} />
        <//>
        <div class="kb-actions">
          <${Button} type="submit">Filtrar<//>
          <${Button} variant="secondary" disabled=${!hasFilters(filters) && !hasFilters(draft)} onClick=${() => apply(NO_FILTERS)}>Quitar los filtros<//>
        </div>
      </form>
      <p id="auditoria-nota" class="kb-muted kb-note">
        El usuario y la operación se buscan por su valor exacto, como aparecen en la tabla.
        ${span ? ` Este mes va del ${formatDateTime(span.from)} al ${formatDateTime(span.to)}, hora local: la auditoría cuenta los meses en UTC.` : ''}
      </p>
      ${events.error ? html`<${ErrorBanner} ...${events.error} onRetry=${events.reload} />` : null}
      ${
        events.data
          ? html`<${AuditTable} records=${events.data.registros} />
              ${
                events.data.total > PAGE_SIZE
                  ? html`<${Pagination} offset=${offset} limit=${PAGE_SIZE} total=${events.data.total} busy=${events.loading} onChange=${setOffset} />`
                  : null
              }`
          : events.loading
            ? html`<${Spinner} label="Cargando los registros" />`
            : null
      }`;
  }

  return html`<${PageTemplate} title="Auditoría">
    <${AuditChain} result=${chain.data} error=${chain.error} checking=${chain.loading} onVerify=${chain.reload} />
    <section class="kb-stack" aria-labelledby="auditoria-registros">
      <${Heading} level=${2} id="auditoria-registros">Registros<//>
      ${months.error ? html`<${ErrorBanner} ...${months.error} onRetry=${months.reload} />` : null}
      ${records}
    </section>
  <//>`;
}
