// @ts-check
import { Badge } from '../components/atoms/Badge.js';
import { Link } from '../components/atoms/Link.js';
import { Select } from '../components/atoms/Select.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { ProjectSelect } from '../components/molecules/ProjectSelect.js';
import { DataTable } from '../components/organisms/DataTable.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { formatDay } from '../core/format.js';
import { helpFor } from '../core/help.js';
import { html } from '../core/html.js';
import { useApi } from '../hooks/useApi.js';
import { useRemembered } from '../hooks/useRemembered.js';

/**
 * @typedef {{ clase: string, id: string, nombre: string, vence: string, dias: number, avisa: boolean, enlace: string, proyecto?: string }} Expiry
 */

/** What each class is called (SC-2026-057). */
export const EXPIRY_LABELS = /** @type {Record<string, string>} */ ({
  token: 'Token',
  certificado: 'Certificado',
  credencial_git: 'Credencial de GitLab',
  revision: 'Revisión del conocimiento',
  documento: 'Documento para revisar',
  fin_acceso: 'Fin de acceso',
  prueba_respaldo: 'Prueba del respaldo',
});

/** How far a day is, in words: «vencido hace 3 días», «hoy», «en 10 días». @param {number} days */
export function distance(days) {
  if (days < 0) return days === -1 ? 'venció ayer' : `venció hace ${-days} días`;
  if (days === 0) return 'vence hoy';
  return days === 1 ? 'mañana' : `en ${days} días`;
}

/** Past is a problem; within the days its class warns about, a warning (the server says which). @param {Expiry} row */
export function expiryTone(row) {
  if (row.dias < 0) return 'danger';
  return row.avisa ? 'warn' : 'neutral';
}

/** Where the calendar asks, with its filters. @param {{ clase: string, proyecto: string }} filter */
export function expiriesPath(filter) {
  const params = new URLSearchParams({ dias: '90' });
  if (filter.clase) params.set('clase', filter.clase);
  if (filter.proyecto) params.set('proyecto', filter.proyecto);
  return `/expiries?${params}`;
}

/** @type {Array<import('../components/organisms/DataTable.js').Column<Expiry>>} */
const COLUMNS = [
  { key: 'vence', label: 'Vence', nowrap: true, sort: (row) => row.vence, render: (row) => formatDay(row.vence) },
  {
    key: 'dias',
    label: 'Cuándo',
    nowrap: true,
    sort: (row) => row.dias,
    render: (row) => html`<${Badge} tone=${expiryTone(row)} dot=${true}>${distance(row.dias)}<//>`,
  },
  { key: 'clase', label: 'Qué', render: (row) => EXPIRY_LABELS[row.clase] ?? row.clase },
  {
    key: 'nombre',
    label: 'Nombre',
    render: (row) =>
      html`<span class="wrap-anywhere">${row.nombre}</span>${row.proyecto ? html`<span class="block text-nota text-suave">${row.proyecto}</span>` : null}`,
  },
  { key: 'enlace', label: '', render: (row) => html`<${Link} to=${row.enlace} variant="secondary">Ver<//>` },
];

/**
 * Sistema → Vencimientos (SC-2026-057): what expires in the next 90 days and what already expired, ordered by date, each
 * row with where it is solved. Filtered by class and by project.
 */
export function ExpiriesPage() {
  const [filter, setFilter] = useRemembered('vencimientos', { clase: '', proyecto: '' });
  /** @type {import('../hooks/useApi.js').ApiState<{ dias: number, vencimientos: Expiry[] }>} */
  const list = useApi(expiriesPath(filter));
  return html`<${PageTemplate}
    help=${helpFor('/vencimientos')}
    title="Vencimientos"
    description="Lo que vence en los próximos 90 días y lo ya vencido, en una sola lista."
  >
    <div class="flex flex-wrap items-end gap-3">
      <${Field} id="vencimientos-clase" label="Qué">
        <${Select}
          id="vencimientos-clase"
          value=${filter.clase}
          onChange=${(/** @type {string} */ clase) => setFilter({ ...filter, clase })}
          options=${[{ value: '', label: 'Todo' }, ...Object.entries(EXPIRY_LABELS).map(([value, label]) => ({ value, label }))]}
        />
      <//>
      <${Field} id="vencimientos-proyecto" label="Proyecto">
        <${ProjectSelect} id="vencimientos-proyecto" value=${filter.proyecto} onChange=${(/** @type {string} */ proyecto) => setFilter({ ...filter, proyecto })} first="Todos" />
      <//>
    </div>
    ${list.error ? html`<${ErrorBanner} ...${list.error} onRetry=${list.reload} />` : null}
    ${
      list.data
        ? html`<${DataTable}
            caption="Lo que vence"
            columns=${COLUMNS}
            rows=${list.data.vencimientos}
            rowKey=${(/** @type {Expiry} */ row) => `${row.clase}:${row.id}`}
            empty="Nada vence en los próximos 90 días."
          />`
        : list.loading
          ? html`<${Spinner} label="Cargando los vencimientos" />`
          : null
    }
  <//>`;
}
