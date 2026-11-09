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
import { api } from '../core/api.js';
import { channelOptions, eventsPath, exportPath, hasFilters, monthSpan, NO_FILTERS, PAGE_SIZE, referenceOf } from '../core/audit.js';
import { fileNameFrom, saveFile } from '../core/documents.js';
import { formatDateTime, formatMonth, plural } from '../core/format.js';
import { html, useState } from '../core/html.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';

/**
 * @typedef {import('../core/types.js').AuditEvents} AuditEvents
 * @typedef {import('../core/types.js').AuditVerification} AuditVerification
 * @typedef {import('../core/audit.js').AuditFilters} AuditFilters
 */

const RESULTS = [
  { value: '', label: 'Todos' },
  { value: 'ok', label: 'Correctos' },
  { value: 'error', label: 'Con error' },
];
const CHANNEL_OPTIONS = channelOptions();
const BAD_REFERENCE = 'Pegue la referencia como aparece en la tabla o en el aviso del error: 36 caracteres con guiones.';

/**
 * The audit trail: whether its chain is intact, and its records by month, newest first, with filters,
 * pages and a JSONL export of what the filters select. A reference is looked for in every month. The
 * month, the result and the channel apply as soon as they change; the texts, with «Filtrar» or Enter,
 * which also brings the records written since. `#/auditoria?referencia=<id>` opens it filtered.
 * @param {{ params: Record<string, string> }} props
 */
export function AuditPage({ params }) {
  /** @type {import('../hooks/useApi.js').ApiState<string[]>} */
  const months = useApi('/audit/months');
  /** @type {import('../hooks/useApi.js').ApiState<AuditVerification>} */
  const chain = useApi('/audit/verify');
  const [month, setMonth] = useState('');
  const [draft, setDraft] = useState(() => ({ ...NO_FILTERS, request_id: referenceOf(params['referencia'] ?? '') ?? '' }));
  const [filters, setFilters] = useState(draft);
  const [referenceError, setReferenceError] = useState('');
  const [offset, setOffset] = useState(0);
  const shownMonth = month || months.data?.[0] || '';
  /** @type {import('../hooks/useApi.js').ApiState<AuditEvents>} */
  const events = useApi(shownMonth ? eventsPath(shownMonth, filters, offset) : null);
  const exporter = useAction(async () => {
    const file = await api.download(exportPath(shownMonth, filters));
    saveFile(file.blob, fileNameFrom(file.disposition));
  });

  /** Applies the filters, unless the reference has no id in it. @param {AuditFilters} next */
  const apply = (next) => {
    const reference = referenceOf(next.request_id);
    if (reference === undefined) {
      setDraft(next);
      setReferenceError(BAD_REFERENCE);
      return false;
    }
    const clean = { ...next, request_id: reference };
    setReferenceError('');
    setDraft(clean);
    setFilters(clean);
    setOffset(0);
    return true;
  };
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (apply(draft)) events.reload();
  };

  let records = months.loading ? html`<${Spinner} label="Cargando los meses" />` : null;
  if (months.data && !months.data.length) {
    records = html`<${EmptyState} title="Todavía no hay registros de auditoría." />`;
  } else if (months.data) {
    const byReference = filters.request_id !== '';
    const span = byReference ? undefined : monthSpan(shownMonth);
    const found = events.data?.meses ?? [];
    const total = events.data?.total ?? 0;
    records = html`<form class="kb-card kb-filters" role="search" aria-label="Filtrar los registros" onSubmit=${submit}>
        <${Field} id="auditoria-mes" label="Mes">
          <${Select}
            id="auditoria-mes"
            value=${shownMonth}
            onChange=${(/** @type {string} */ value) => {
              setMonth(value);
              setOffset(0);
            }}
            options=${months.data.map((value) => ({ value, label: formatMonth(value) }))}
            disabled=${draft.request_id.trim() !== ''}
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
        <${Field} id="auditoria-canal" label="Canal">
          <${Select} id="auditoria-canal" value=${draft.client} onChange=${(/** @type {string} */ client) => apply({ ...draft, client })} options=${CHANNEL_OPTIONS} />
        <//>
        <${Field} id="auditoria-resultado" label="Resultado">
          <${Select} id="auditoria-resultado" value=${draft.result} onChange=${(/** @type {string} */ result) => apply({ ...draft, result })} options=${RESULTS} />
        <//>
        <${Field} id="auditoria-referencia" label="Referencia" hint="Se busca en todos los meses." error=${referenceError} wide>
          <${Input}
            id="auditoria-referencia"
            value=${draft.request_id}
            onInput=${(/** @type {string} */ request_id) => setDraft({ ...draft, request_id })}
            maxLength=${120}
            invalid=${referenceError !== ''}
            describedBy=${referenceError ? 'auditoria-referencia-hint auditoria-referencia-error' : 'auditoria-referencia-hint'}
            autocomplete="off"
          />
        <//>
        <div class="kb-actions">
          <${Button} type="submit">Filtrar<//>
          <${Button} variant="secondary" disabled=${!hasFilters(filters) && !hasFilters(draft)} onClick=${() => apply(NO_FILTERS)}>Quitar los filtros<//>
        </div>
      </form>
      <p id="auditoria-nota" class="kb-muted kb-note">
        El usuario, la operación y la referencia se buscan por su valor exacto, como aparecen en la tabla.
        ${span ? ` Este mes va del ${formatDateTime(span.from)} al ${formatDateTime(span.to)}, hora local: la auditoría cuenta los meses en UTC.` : ''}
        ${byReference && found.length ? ` La referencia está en ${found.map(formatMonth).join(', ')}.` : ''}
      </p>
      ${events.error ? html`<${ErrorBanner} ...${events.error} onRetry=${events.reload} />` : null}
      ${
        events.data && total > 0
          ? html`<div class="kb-actions">
              <${Button} variant="secondary" busy=${exporter.busy} onClick=${exporter.run}>
                ${hasFilters(filters) ? `Exportar ${plural(total, 'registro', 'registros')} (JSONL)` : 'Exportar el mes (JSONL)'}
              <//>
            </div>`
          : null
      }
      ${
        events.data
          ? html`<${AuditTable} records=${events.data.registros} />
              ${total > PAGE_SIZE ? html`<${Pagination} offset=${offset} limit=${PAGE_SIZE} total=${total} busy=${events.loading} onChange=${setOffset} />` : null}`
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
