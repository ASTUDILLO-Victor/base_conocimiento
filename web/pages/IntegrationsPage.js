// @ts-check
import { useState } from 'preact/hooks';
import { Button } from '../components/atoms/Button.js';
import { Select } from '../components/atoms/Select.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { DataTable } from '../components/organisms/DataTable.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { formatDay } from '../core/format.js';
import { helpFor } from '../core/help.js';
import { html } from '../core/html.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { showToast } from '../hooks/useToast.js';

/**
 * @typedef {{ merge: string, proyecto: string, repositorio: string, rama_origen: string, autor_correo: string, titulo: string, fecha: string, commits: string[] }} WaitingMerge
 * @typedef {{ user: string, name: string, active: boolean, projects: string[] }} Account
 */

/** Where a merge without an owner is given to a person or discarded (SC-2026-060). @param {string} merge @param {'asignar' | 'descartar'} step */
export function integrationPath(merge, step) {
  return `/integrations/${encodeURIComponent(merge)}/${step}`;
}

/** The accounts a merge of `project` can be given to: active, and working in that project. @param {Account[]} accounts @param {string} project */
export function ownersFor(accounts, project) {
  return accounts.filter((one) => one.active && (one.projects.includes('*') || one.projects.includes(project)));
}

/**
 * Integraciones sin entrada (SC-2026-060), from Salud: the merges of a change branch whose author has no account. The
 * administrator gives each one to the person who made it (its draft is written for that person) or discards it.
 */
export function IntegrationsPage() {
  /** @type {import('../hooks/useApi.js').ApiState<{ sin_entrada: WaitingMerge[] }>} */
  const list = useApi('/integrations');
  /** @type {import('../hooks/useApi.js').ApiState<Account[]>} */
  const accounts = useApi('/users');
  const [chosen, setChosen] = useState(/** @type {Record<string, string>} */ ({}));
  const assign = useAction(async (/** @type {WaitingMerge} */ row) => {
    const result = /** @type {{ id: string }} */ (await api.post(integrationPath(row.merge, 'asignar'), { usuario: chosen[row.merge] }));
    showToast({ kind: 'ok', title: 'Asignada', detail: `Se creó el borrador ${result.id}.` });
    list.reload();
  });
  const discard = useAction(async (/** @type {WaitingMerge} */ row) => {
    await api.post(integrationPath(row.merge, 'descartar'), {});
    showToast({ kind: 'ok', title: 'Descartada', detail: 'Ninguna vuelta la vuelve a traer.' });
    list.reload();
  });
  /** @type {Array<import('../components/organisms/DataTable.js').Column<WaitingMerge>>} */
  const columns = [
    { key: 'fecha', label: 'Fecha', nowrap: true, render: (row) => formatDay(row.fecha.slice(0, 10)) },
    {
      key: 'titulo',
      label: 'Integración',
      render: (row) =>
        html`<span class="wrap-anywhere">${row.titulo}</span><span class="block text-nota text-suave wrap-anywhere">${row.proyecto} · ${row.rama_origen || 'sin rama'} · ${row.merge.slice(0, 8)}</span>`,
    },
    { key: 'autor_correo', label: 'Autor', render: (row) => html`<span class="wrap-anywhere">${row.autor_correo || '—'}</span>` },
    {
      key: 'acciones',
      label: '',
      render: (row) => html`<div class="flex flex-wrap items-center gap-2">
        <${Field} id=${`integracion-${row.merge}`} label="Persona">
          <${Select}
            id=${`integracion-${row.merge}`}
            value=${chosen[row.merge] ?? ''}
            onChange=${(/** @type {string} */ user) => setChosen({ ...chosen, [row.merge]: user })}
            options=${[{ value: '', label: 'Elija la persona' }, ...ownersFor(accounts.data ?? [], row.proyecto).map((one) => ({ value: one.user, label: `${one.name} (${one.user})` }))]}
          />
        <//>
        <${Button} busy=${assign.busy} disabled=${!chosen[row.merge]} onClick=${() => assign.run(row)}>Asignar<//>
        <${Button} variant="secondary" busy=${discard.busy} onClick=${() => discard.run(row)}>Descartar<//>
      </div>`,
    },
  ];
  return html`<${PageTemplate}
    help=${helpFor('/integraciones')}
    title="Integraciones sin entrada"
    description="Integraciones de una rama de cambio cuyo autor no tiene cuenta: asígnelas a quien las hizo o descártelas."
  >
    ${list.error ? html`<${ErrorBanner} ...${list.error} onRetry=${list.reload} />` : null}
    ${
      list.data
        ? html`<${DataTable}
            caption="Integraciones sin entrada"
            columns=${columns}
            rows=${list.data.sin_entrada}
            rowKey=${(/** @type {WaitingMerge} */ row) => row.merge}
            empty="Ninguna integración espera dueño."
          />`
        : list.loading
          ? html`<${Spinner} label="Cargando las integraciones" />`
          : null
    }
  <//>`;
}
