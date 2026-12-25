// @ts-check
import { Badge } from '../components/atoms/Badge.js';
import { Button } from '../components/atoms/Button.js';
import { Input } from '../components/atoms/Input.js';
import { Select } from '../components/atoms/Select.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { Textarea } from '../components/atoms/Textarea.js';
import { ConfirmDialog } from '../components/molecules/ConfirmDialog.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { ProjectSelect } from '../components/molecules/ProjectSelect.js';
import { DataTable } from '../components/organisms/DataTable.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { plural } from '../core/format.js';
import { helpFor } from '../core/help.js';
import { html, useState } from '../core/html.js';
import { canDiscard, canResolve, canTake, REQUEST_STATE_LABELS, requestsPath } from '../core/requests.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { useRemembered } from '../hooks/useRemembered.js';
import { useSession } from '../hooks/useSession.js';
import { showToast } from '../hooks/useToast.js';

/** @typedef {import('../core/requests.js').KnowledgeRequest} KnowledgeRequest */

/**
 * Solicitudes (SC-2026-058): what someone asked to have documented, by project and state, with the days each one has been
 * open and who has it. A contributor takes one and resolves it with the entry that answers it; a reviewer discards one
 * with its reason. Whoever asked hears of each step.
 * @param {{ params?: Record<string, string> }} props
 */
export function RequestsPage({ params = {} }) {
  const session = useSession();
  const who = { user: session?.user.user ?? '', role: session?.user.role ?? '' };
  const [filter, setFilter] = useRemembered('solicitudes', { proyecto: '', estado: '' }, (remembered) =>
    params['estado'] && REQUEST_STATE_LABELS[params['estado']] ? { ...remembered, estado: params['estado'] } : remembered,
  );
  /** @type {import('../hooks/useApi.js').ApiState<{ total: number, solicitudes: KnowledgeRequest[] }>} */
  const list = useApi(requestsPath(filter));
  const [resolving, setResolving] = useState(/** @type {KnowledgeRequest | null} */ (null));
  const [discarding, setDiscarding] = useState(/** @type {KnowledgeRequest | null} */ (null));
  const [text, setText] = useState('');
  const act = useAction(async (/** @type {{ request: KnowledgeRequest, step: 'tomar' | 'resolver' | 'descartar', body?: object }} */ action) => {
    await api.post(`/requests/${action.request.id}/${action.step}`, action.body ?? {});
    const titles = { tomar: 'Solicitud tomada', resolver: 'Solicitud resuelta', descartar: 'Solicitud descartada' };
    showToast({ kind: 'ok', title: titles[action.step], detail: action.request.id });
    setResolving(null);
    setDiscarding(null);
    setText('');
    list.reload();
  });
  /** @type {Array<import('../components/organisms/DataTable.js').Column<KnowledgeRequest>>} */
  const columns = [
    {
      key: 'titulo',
      label: 'Qué se pidió',
      render: (row) =>
        html`<span class="wrap-anywhere">${row.titulo}</span><span class="block text-nota text-suave">${row.id}${row.proyecto ? ` · ${row.proyecto}` : ''}</span>`,
    },
    {
      key: 'estado',
      label: 'Estado',
      nowrap: true,
      render: (row) =>
        html`<${Badge} tone=${row.estado === 'resuelta' ? 'ok' : row.estado === 'descartada' ? 'neutral' : 'warn'} dot=${true}>${REQUEST_STATE_LABELS[row.estado] ?? row.estado}<//>`,
    },
    { key: 'solicitante', label: 'La pidió', nowrap: true, render: (row) => row.solicitante },
    { key: 'tomada_por', label: 'La tiene', nowrap: true, render: (row) => row.tomada_por ?? '—' },
    { key: 'dias', label: 'Abierta', nowrap: true, sort: (row) => row.dias_abierta, render: (row) => plural(row.dias_abierta, 'día', 'días') },
    {
      key: 'acciones',
      label: '',
      render: (row) =>
        row.respondida_por
          ? html`<span class="text-nota">La responde <code>${row.respondida_por}</code></span>`
          : row.motivo_descarte
            ? html`<span class="text-nota text-suave">${row.motivo_descarte}</span>`
            : html`<div class="flex flex-wrap gap-1">
                ${canTake(row, who.role) ? html`<${Button} variant="secondary" onClick=${() => act.run({ request: row, step: 'tomar' })}>Tomar<//>` : null}
                ${
                  canResolve(row, who)
                    ? html`<${Button} variant="secondary" onClick=${() => {
                        setResolving(row);
                        setText('');
                      }}>Resolver<//>`
                    : null
                }
                ${
                  canDiscard(row, who.role)
                    ? html`<${Button} variant="secondary" onClick=${() => {
                        setDiscarding(row);
                        setText('');
                      }}>Descartar<//>`
                    : null
                }
              </div>`,
    },
  ];
  return html`<${PageTemplate} help=${helpFor('/solicitudes')} title="Solicitudes" description="Lo que alguien pidió que se documente: se toma, se resuelve con la entrada que lo responde o se descarta.">
    <div class="flex flex-wrap items-end gap-3">
      <${Field} id="solicitudes-proyecto" label="Proyecto">
        <${ProjectSelect} id="solicitudes-proyecto" value=${filter.proyecto} onChange=${(/** @type {string} */ proyecto) => setFilter({ ...filter, proyecto })} first="Todos" />
      <//>
      <${Field} id="solicitudes-estado" label="Estado">
        <${Select}
          id="solicitudes-estado"
          value=${filter.estado}
          onChange=${(/** @type {string} */ estado) => setFilter({ ...filter, estado })}
          options=${[{ value: '', label: 'Todos' }, ...Object.entries(REQUEST_STATE_LABELS).map(([value, label]) => ({ value, label }))]}
        />
      <//>
    </div>
    ${list.error ? html`<${ErrorBanner} ...${list.error} onRetry=${list.reload} />` : null}
    ${
      list.data
        ? html`<${DataTable} caption="Solicitudes de conocimiento" columns=${columns} rows=${list.data.solicitudes} rowKey=${(/** @type {KnowledgeRequest} */ row) => row.id} empty="No hay solicitudes." />`
        : list.loading
          ? html`<${Spinner} label="Cargando las solicitudes" />`
          : null
    }
    <${ConfirmDialog}
      id="solicitud-resolver"
      open=${resolving !== null}
      title="Resolver la solicitud"
      description=${resolving ? `«${resolving.titulo}»: indique la entrada que la responde.` : ''}
      confirmLabel="Resolver"
      busy=${act.busy}
      onConfirm=${() => resolving && act.run({ request: resolving, step: 'resolver', body: { entrada: text.trim() } })}
      onCancel=${() => setResolving(null)}
    >
      <${Field} id="solicitud-entrada" label="ID de la entrada que la responde">
        <${Input} id="solicitud-entrada" value=${text} onInput=${setText} placeholder="CON-ERP-20261225-AB12" maxLength=${90} />
      <//>
    <//>
    <${ConfirmDialog}
      id="solicitud-descartar"
      open=${discarding !== null}
      title="Descartar la solicitud"
      description=${discarding ? `«${discarding.titulo}»: quien la pidió recibe el motivo.` : ''}
      confirmLabel="Descartar"
      tone="danger"
      busy=${act.busy}
      onConfirm=${() => discarding && act.run({ request: discarding, step: 'descartar', body: { motivo: text.trim() } })}
      onCancel=${() => setDiscarding(null)}
    >
      <${Field} id="solicitud-motivo" label="Motivo" hint="Por qué se descarta: 10 caracteres o más.">
        <${Textarea} id="solicitud-motivo" value=${text} onInput=${setText} rows=${3} maxLength=${500} />
      <//>
    <//>
  <//>`;
}
