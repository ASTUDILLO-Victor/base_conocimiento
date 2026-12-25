// @ts-check
import { Button } from '../components/atoms/Button.js';
import { AuditAlerts } from '../components/organisms/AuditAlerts.js';
import { Tabs } from '../components/molecules/Tabs.js';
import { Heading } from '../components/atoms/Heading.js';
import { Input } from '../components/atoms/Input.js';
import { Select } from '../components/atoms/Select.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { EmptyState } from '../components/molecules/EmptyState.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { Pagination } from '../components/molecules/Pagination.js';
import { AuditChain } from '../components/organisms/AuditChain.js';
import { AuditRecordDetail } from '../components/organisms/AuditRecordDetail.js';
import { AuditTable } from '../components/organisms/AuditTable.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import {
  catalogOptions,
  eventsPath,
  exportPath,
  filtersFromParams,
  hasFilters,
  monthSpan,
  NO_FILTERS,
  PAGE_SIZE,
  referenceOf,
  searchesEveryMonth,
} from '../core/audit.js';
import { fileNameFrom, saveFile } from '../core/documents.js';
import { formatDateTime, formatMonth, plural } from '../core/format.js';
import { html, useState } from '../core/html.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { helpFor } from '../core/help.js';

/**
 * @typedef {import('../core/types.js').AuditEvents} AuditEvents
 * @typedef {import('../core/types.js').AuditRecord} AuditRecord
 * @typedef {import('../core/types.js').AuditVerification} AuditVerification
 * @typedef {import('../core/audit.js').AuditFilters} AuditFilters
 * @typedef {import('../core/audit.js').AuditCatalog} AuditCatalog
 */

const RESULTS = [
  { value: '', label: 'Todos' },
  { value: 'ok', label: 'Correctos' },
  { value: 'error', label: 'Con error' },
];
const BAD_REFERENCE = 'Pegue la referencia como aparece en la tabla o en el aviso del error: 36 caracteres con guiones.';
const BAD_DAYS = '«Desde» es posterior a «Hasta».';

/** The two tabs of Auditoría: the records, and the alerts of unusual use (SC-2026-056); `?pestana=alertas` opens those. */
export const AUDIT_TABS = [
  { key: 'registro', label: 'Registro' },
  { key: 'alertas', label: 'Alertas' },
];

/**
 * The audit trail: whether its chain is intact, and its records, newest first, with filters, pages, the whole
 * record of a row and an export in JSONL or CSV of what the filters select (SC-2026-032). By month, or, with a
 * reference, an entry or some days, in every month. The month, the selects and the days apply as soon as they
 * change; the texts, with «Filtrar» or Enter, which also brings the records written since.
 * `/auditoria?referencia=<id>`, `?entrada=<ID>` or `?usuario=<usuario>` (a link of the panel) open it filtered.
 * @param {{ params: Record<string, string> }} props
 */
export function AuditPage({ params }) {
  const [tab, setTab] = useState(params['pestana'] === 'alertas' ? 'alertas' : 'registro');
  /** @type {import('../hooks/useApi.js').ApiState<string[]>} */
  const months = useApi('/audit/months');
  /** @type {import('../hooks/useApi.js').ApiState<AuditVerification>} */
  const chain = useApi('/audit/verify');
  /** @type {import('../hooks/useApi.js').ApiState<AuditCatalog>} */
  const catalog = useApi('/audit/operations');
  const [month, setMonth] = useState('');
  const [draft, setDraft] = useState(() => filtersFromParams(params));
  const [filters, setFilters] = useState(draft);
  const [referenceError, setReferenceError] = useState('');
  const [daysError, setDaysError] = useState('');
  const [offset, setOffset] = useState(0);
  const [open, setOpen] = useState(/** @type {AuditRecord | null} */ (null));
  const shownMonth = month || months.data?.[0] || '';
  /** @type {import('../hooks/useApi.js').ApiState<AuditEvents>} */
  const events = useApi(shownMonth ? eventsPath(shownMonth, filters, offset) : null);
  const exporter = useAction(async (/** @type {'jsonl' | 'csv'} */ format) => {
    const file = await api.download(exportPath(shownMonth, filters, format));
    saveFile(file.blob, fileNameFrom(file.disposition));
  });
  const brokenExporter = useAction(async (/** @type {string} */ broken) => {
    const file = await api.download(exportPath(broken, NO_FILTERS));
    saveFile(file.blob, fileNameFrom(file.disposition));
  });

  /** Applies the filters, unless the reference has no id in it or the days are backwards. @param {AuditFilters} next */
  const apply = (next) => {
    const reference = referenceOf(next.request_id);
    const backwards = next.desde !== '' && next.hasta !== '' && next.desde > next.hasta;
    setReferenceError(reference === undefined ? BAD_REFERENCE : '');
    setDaysError(backwards ? BAD_DAYS : '');
    if (reference === undefined || backwards) {
      setDraft(next);
      return false;
    }
    const clean = { ...next, request_id: reference, entrada: next.entrada.trim().toUpperCase(), direccion: next.direccion.trim() };
    setDraft(clean);
    setFilters(clean);
    setOffset(0);
    setOpen(null);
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
    const everyMonth = searchesEveryMonth(filters);
    const span = everyMonth ? undefined : monthSpan(shownMonth);
    const found = events.data?.meses ?? [];
    const total = events.data?.total ?? 0;
    const what = hasFilters(filters) ? plural(total, 'registro', 'registros') : 'el mes';
    records = html`<form class="group/filters grid items-start gap-3 p-3.5 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="search" aria-label="Filtrar los registros" onSubmit=${submit}>
        <${Field} id="auditoria-mes" label="Mes" hint=${searchesEveryMonth(draft) ? 'Con referencia, entrada o fechas se busca en todos los meses.' : undefined}>
          <${Select}
            id="auditoria-mes"
            value=${shownMonth}
            onChange=${(/** @type {string} */ value) => {
              setMonth(value);
              setOffset(0);
              setOpen(null);
            }}
            options=${months.data.map((value) => ({ value, label: formatMonth(value) }))}
            disabled=${searchesEveryMonth(draft)}
          />
        <//>
        <${Field} id="auditoria-desde" label="Desde">
          <${Input} id="auditoria-desde" type="date" value=${draft.desde} onInput=${(/** @type {string} */ desde) => apply({ ...draft, desde })} />
        <//>
        <${Field} id="auditoria-hasta" label="Hasta" error=${daysError}>
          <${Input}
            id="auditoria-hasta"
            type="date"
            value=${draft.hasta}
            onInput=${(/** @type {string} */ hasta) => apply({ ...draft, hasta })}
            invalid=${daysError !== ''}
            describedBy=${daysError ? 'auditoria-hasta-error' : undefined}
          />
        <//>
        <${Field} id="auditoria-operacion" label="Operación">
          <${Select}
            id="auditoria-operacion"
            value=${draft.tool}
            onChange=${(/** @type {string} */ tool) => apply({ ...draft, tool })}
            options=${catalogOptions(catalog.data?.operaciones)}
          />
        <//>
        <${Field} id="auditoria-canal" label="Canal">
          <${Select}
            id="auditoria-canal"
            value=${draft.client}
            onChange=${(/** @type {string} */ client) => apply({ ...draft, client })}
            options=${catalogOptions(catalog.data?.canales)}
          />
        <//>
        <${Field} id="auditoria-resultado" label="Resultado">
          <${Select} id="auditoria-resultado" value=${draft.result} onChange=${(/** @type {string} */ result) => apply({ ...draft, result })} options=${RESULTS} />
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
        <${Field} id="auditoria-entrada" label="Entrada" hint="Su ID, o USR- y el usuario.">
          <${Input}
            id="auditoria-entrada"
            value=${draft.entrada}
            onInput=${(/** @type {string} */ entrada) => setDraft({ ...draft, entrada })}
            placeholder="FIX-MV3-20261124-ABCD"
            maxLength=${80}
            describedBy="auditoria-entrada-hint auditoria-nota"
            autocomplete="off"
          />
        <//>
        <${Field} id="auditoria-direccion" label="Dirección de origen">
          <${Input}
            id="auditoria-direccion"
            value=${draft.direccion}
            onInput=${(/** @type {string} */ direccion) => setDraft({ ...draft, direccion })}
            placeholder="10.0.0.25"
            maxLength=${45}
            describedBy="auditoria-nota"
            autocomplete="off"
          />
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
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${Button} type="submit">Filtrar<//>
          <${Button} variant="secondary" disabled=${!hasFilters(filters) && !hasFilters(draft)} onClick=${() => apply(NO_FILTERS)}>Quitar los filtros<//>
        </div>
      </form>
      <p id="auditoria-nota" class="text-suave text-nota group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        El usuario, la entrada, la dirección y la referencia se buscan por su valor exacto, como aparecen en el registro. La dirección se guarda en cada pedido
        desde el panel, la API y el MCP; los registros anteriores la tienen solo en los ingresos y los tokens rechazados.
        ${span ? ` Este mes va del ${formatDateTime(span.from)} al ${formatDateTime(span.to)}, hora local: la auditoría cuenta los meses en UTC.` : ''}
        ${everyMonth && found.length ? ` Se encontraron registros en ${found.map(formatMonth).join(', ')}.` : ''}
      </p>
      ${events.error ? html`<${ErrorBanner} ...${events.error} onRetry=${events.reload} />` : null}
      ${
        events.data && total > 0
          ? html`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${Button} variant="secondary" busy=${exporter.busy} onClick=${() => exporter.run('jsonl')}>Exportar ${what} (JSONL)<//>
              <${Button} variant="secondary" busy=${exporter.busy} onClick=${() => exporter.run('csv')}>Exportar ${what} (CSV)<//>
            </div>`
          : null
      }
      ${open ? html`<${AuditRecordDetail} record=${open} catalog=${catalog.data ?? undefined} onClose=${() => setOpen(null)} />` : null}
      ${
        events.data
          ? html`<${AuditTable} records=${events.data.registros} catalog=${catalog.data ?? undefined} onOpen=${setOpen} />
              ${total > PAGE_SIZE ? html`<${Pagination} offset=${offset} limit=${PAGE_SIZE} total=${total} busy=${events.loading} onChange=${setOffset} />` : null}`
          : events.loading
            ? html`<${Spinner} label="Cargando los registros" />`
            : null
      }`;
  }

  return html`<${PageTemplate}
    help=${helpFor('/auditoria')} title="Auditoría">
    <${Tabs} id="auditoria" label="Partes de la auditoría" tabs=${AUDIT_TABS} current=${tab} onChange=${setTab}>
    ${
      tab === 'alertas'
        ? html`<${AuditAlerts} />`
        : html`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${AuditChain}
      result=${chain.data}
      error=${chain.error}
      checking=${chain.loading}
      onVerify=${chain.reload}
      onExportBroken=${brokenExporter.run}
      exporting=${brokenExporter.busy}
    />
    <section class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="auditoria-registros">
      <${Heading} level=${2} id="auditoria-registros">Registros<//>
      ${months.error ? html`<${ErrorBanner} ...${months.error} onRetry=${months.reload} />` : null}
      ${catalog.error ? html`<${ErrorBanner} ...${catalog.error} onRetry=${catalog.reload} />` : null}
      ${records}
    </section>
    </div>`
    }
    <//>
  <//>`;
}
