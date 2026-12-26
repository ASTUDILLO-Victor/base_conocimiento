// @ts-check
import { api } from '../../core/api.js';
import { batchRequest, BATCH_MAX, viewFilters } from '../../core/entry-views.js';
import { html, useState } from '../../core/html.js';
import { hasRole } from '../../core/roles.js';
import { useAction } from '../../hooks/useAction.js';
import { useApi } from '../../hooks/useApi.js';
import { useSession } from '../../hooks/useSession.js';
import { showToast } from '../../hooks/useToast.js';
import { Button } from '../atoms/Button.js';
import { Checkbox } from '../atoms/Checkbox.js';
import { Input } from '../atoms/Input.js';
import { Select } from '../atoms/Select.js';
import { Field } from '../molecules/Field.js';

/**
 * @typedef {{ id: string, nombre: string, filtros: Record<string, string>, dueno: string, publica: boolean, propia: boolean }} SavedView
 * @typedef {{ id: string, motivo: string, sugerencia?: string }} Refusal
 */

/**
 * The saved views of Entradas (SC-2026-066): the person's and the team's published ones, to open; «Guardar esta vista»
 * keeps the filters set with a name. An administrator publishes one for the team.
 * @param {{ filters: Record<string, string>, onOpen: (filters: Record<string, string>) => void }} props
 */
export function SavedViews({ filters, onOpen }) {
  const session = useSession();
  const admin = hasRole(session?.user.role ?? '', 'admin');
  /** @type {import('../../hooks/useApi.js').ApiState<{ vistas: SavedView[] }>} */
  const views = useApi(hasRole(session?.user.role ?? '', 'revisor') ? '/views' : null);
  const [name, setName] = useState('');
  const [team, setTeam] = useState(false);
  const save = useAction(async () => {
    if (!name.trim()) return;
    await api.post('/views', { nombre: name.trim(), filtros: viewFilters(filters), ...(admin && team ? { publica: true } : {}) });
    showToast({ kind: 'ok', title: 'Vista guardada', detail: name.trim() });
    setName('');
    views.reload();
  });
  const remove = useAction(async (/** @type {SavedView} */ view) => {
    await api.del(`/views/${view.id}`);
    showToast({ kind: 'ok', title: 'Vista borrada', detail: view.nombre });
    views.reload();
  });
  if (!views.data) return null;
  return html`<div class="flex flex-wrap items-end gap-3" role="group" aria-label="Vistas guardadas">
    <${Field} id="vistas-abrir" label="Vistas guardadas">
      <${Select}
        id="vistas-abrir"
        value=""
        onChange=${(/** @type {string} */ id) => {
          const view = views.data?.vistas.find((one) => one.id === id);
          if (view) onOpen(view.filtros);
        }}
        options=${[{ value: '', label: views.data.vistas.length ? 'Abrir una vista' : 'Todavía no hay vistas' }, ...views.data.vistas.map((view) => ({ value: view.id, label: `${view.nombre}${view.publica ? ' (del equipo)' : ''}` }))]}
      />
    <//>
    <${Field} id="vistas-nombre" label="Guardar esta vista como">
      <${Input} id="vistas-nombre" value=${name} onInput=${setName} maxLength=${80} placeholder="Pendientes de ERP" />
    <//>
    ${admin ? html`<${Checkbox} id="vistas-equipo" checked=${team} onChange=${setTeam} label="Para todo el equipo" />` : null}
    <${Button} variant="secondary" busy=${save.busy} disabled=${!name.trim()} onClick=${() => save.run()}>Guardar esta vista<//>
    ${views.data.vistas
      .filter((view) => view.propia || admin)
      .map((view) => html`<${Button} key=${view.id} variant="secondary" onClick=${() => remove.run(view)}>Borrar «${view.nombre}»<//>`)}
  </div>`;
}

/**
 * The bar of a change in batch (SC-2026-066), for a reviewer: the rows chosen, «Elegir todas las de esta página», what to
 * change to all and, before applying, how many and which change; what is refused says why.
 * @param {{ chosen: string[], pageIds: string[], modules: Array<{ id: string, titulo: string }>, onChoose: (ids: string[]) => void, onDone: () => void }} props
 */
export function BatchBar({ chosen, pageIds, modules, onChoose, onDone }) {
  const [change, setChange] = useState({ kind: '', value: '' });
  const [checked, setChecked] = useState(/** @type {{ aplicadas: number, rechazadas: Refusal[] } | null} */ (null));
  const send = useAction(async (/** @type {boolean} */ dryRun) => {
    const result = /** @type {{ aplicadas: number, rechazadas: Refusal[], commit?: string }} */ (
      await api.post('/entries/batch', batchRequest(chosen, change, dryRun))
    );
    if (dryRun || result.rechazadas.length) {
      setChecked(result);
      return;
    }
    showToast({ kind: 'ok', title: 'Cambio aplicado', detail: `${result.aplicadas} entrada(s) en un commit` });
    setChecked(null);
    onDone();
  });
  return html`<div class="grid gap-2 p-3 border rounded-xl border-linea/70 bg-superficie" role="group" aria-label="Cambio en lote">
    <div class="flex flex-wrap items-end gap-3">
      <span class="text-nota">${chosen.length} elegida(s), hasta ${BATCH_MAX}</span>
      <${Button} variant="secondary" onClick=${() => onChoose([...new Set([...chosen, ...pageIds])])}>Elegir todas las de esta página<//>
      ${chosen.length ? html`<${Button} variant="secondary" onClick=${() => onChoose([])}>Quitar la elección<//>` : null}
      <${Field} id="lote-que" label="Cambiar a todas">
        <${Select}
          id="lote-que"
          value=${change.kind}
          onChange=${(/** @type {string} */ kind) => {
            setChange({ kind, value: '' });
            setChecked(null);
          }}
          options=${[
            { value: '', label: 'Elija qué' },
            { value: 'modulo', label: 'El módulo' },
            { value: 'tags_agregar', label: 'Agregar una etiqueta' },
            { value: 'tags_quitar', label: 'Quitar una etiqueta' },
            { value: 'responsable', label: 'El responsable' },
            { value: 'archivar', label: 'Archivar (se propone una por una)' },
          ]}
        />
      <//>
      ${
        change.kind === 'modulo'
          ? html`<${Field} id="lote-modulo" label="Módulo"><${Select} id="lote-modulo" value=${change.value} onChange=${(/** @type {string} */ value) => setChange({ ...change, value })} options=${[{ value: '', label: 'Elija uno' }, ...modules.map((module) => ({ value: module.id, label: module.titulo }))]} /><//>`
          : ['tags_agregar', 'tags_quitar', 'responsable'].includes(change.kind)
            ? html`<${Field} id="lote-valor" label=${change.kind === 'responsable' ? 'Usuario' : 'Etiqueta'}><${Input} id="lote-valor" value=${change.value} onInput=${(/** @type {string} */ value) => setChange({ ...change, value })} maxLength=${100} /><//>`
            : null
      }
      <${Button} variant="secondary" busy=${send.busy} disabled=${!chosen.length || !change.kind} onClick=${() => send.run(true)}>Ver qué cambia<//>
      <${Button} busy=${send.busy} disabled=${!checked || checked.rechazadas.length > 0 || !checked.aplicadas} onClick=${() => send.run(false)}>Aplicar<//>
    </div>
    ${
      checked
        ? checked.rechazadas.length
          ? html`<div role="alert" class="grid gap-1"><p class="m-0 font-medium text-error">No se aplica a ninguna: ${checked.rechazadas.length} no se pueden cambiar así.</p>
              <ul class="grid gap-0.5 pl-5 m-0 text-nota">${checked.rechazadas.map((one) => html`<li key=${one.id}><code>${one.id}</code>: ${one.motivo}${one.sugerencia ? ' (ábrala y propóngalo)' : ''}</li>`)}</ul></div>`
          : html`<p class="m-0 text-nota" role="status">Cambian ${checked.aplicadas} entrada(s), en un solo commit.</p>`
        : null
    }
  </div>`;
}
