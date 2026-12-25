// @ts-check
import { api } from '../../core/api.js';
import { html, useState } from '../../core/html.js';
import { moveRow, ROUTE_MAX, routeBody, routeProblem, rowsOf } from '../../core/induction.js';
import { useAction } from '../../hooks/useAction.js';
import { showToast } from '../../hooks/useToast.js';
import { Badge } from '../atoms/Badge.js';
import { Button } from '../atoms/Button.js';
import { Input } from '../atoms/Input.js';
import { Link } from '../atoms/Link.js';

/** @typedef {import('../../core/induction.js').RouteView} RouteView */
/** @typedef {import('../../core/induction.js').RouteRow} RouteRow */

/**
 * The list of a route: each item in order with its link, its why and, if it no longer counts, «ya no vigente».
 * @param {{ route: RouteView[], linkOf: (id: string) => string }} props
 */
export function RouteList({ route, linkOf }) {
  return html`<ol class="grid gap-1.5 pl-5 m-0">
    ${route.map(
      (item) => html`<li key=${item.entrada}>
        <${Link} to=${linkOf(item.entrada)}>${item.titulo ?? item.entrada}<//>
        ${item.vigente ? null : html` <${Badge} tone="warn" dot=${true}>${item.aviso ?? 'ya no vigente'}<//>`}
        ${item.por_que ? html`<span class="block text-nota text-suave">${item.por_que}</span>` : null}
      </li>`,
    )}
  </ol>`;
}

/**
 * «Para empezar» of a project (SC-2026-061): what to read first on arriving. A reviewer or the administrator edits it:
 * «Sugerir una ruta» fills the list with the architecture, the decisions in force, the most read and the manuals, to
 * edit before saving; nothing is saved by itself.
 * @param {{ code: string, route: RouteView[], canEdit: boolean, onSaved: () => void }} props
 */
export function InductionRoute({ code, route, canEdit, onSaved }) {
  const [editing, setEditing] = useState(false);
  const [rows, setRows] = useState(/** @type {RouteRow[]} */ ([]));
  const [problem, setProblem] = useState(/** @type {string | undefined} */ (undefined));
  const suggest = useAction(async () => {
    const result = /** @type {{ sugerencia: Array<{ entrada: string, por_que: string }> }} */ (await api.get(`/projects/${code}/ruta/sugerencia`));
    setRows(rowsOf(result.sugerencia));
  });
  const save = useAction(async () => {
    const why = routeProblem(rows);
    if (why) {
      setProblem(why);
      return;
    }
    await api.put(`/projects/${code}/ruta`, routeBody(rows));
    showToast({ kind: 'ok', title: 'Ruta guardada', detail: `${rows.length} elemento(s)` });
    setEditing(false);
    onSaved();
  });
  const set = (/** @type {number} */ index, /** @type {Partial<RouteRow>} */ change) =>
    setRows(rows.map((row, at) => (at === index ? { ...row, ...change } : row)));
  if (editing) {
    return html`<section class="group/stack grid gap-3" aria-label="Editar la ruta">
      <p class="text-nota text-suave">Hasta ${ROUTE_MAX} entradas o documentos del proyecto, en el orden en que se leen, cada uno con una línea de por qué.</p>
      ${rows.map(
        (row, index) => html`<div key=${index} class="grid gap-2 [grid-template-columns:minmax(0,14rem)_minmax(0,1fr)_auto] items-end">
          <${Input} id=${`ruta-${index}`} value=${row.entrada} onInput=${(/** @type {string} */ entrada) => set(index, { entrada })} placeholder="ARQ-ERP-…" maxLength=${90} />
          <${Input} id=${`ruta-por-que-${index}`} value=${row.por_que} onInput=${(/** @type {string} */ por_que) => set(index, { por_que })} placeholder="Por qué se lee" maxLength=${160} />
          <div class="flex gap-1">
            <${Button} variant="secondary" onClick=${() => setRows(moveRow(rows, index, -1))}>Subir<//>
            <${Button} variant="secondary" onClick=${() => setRows(moveRow(rows, index, 1))}>Bajar<//>
            <${Button} variant="secondary" onClick=${() => setRows(rows.filter((_row, at) => at !== index))}>Quitar<//>
          </div>
        </div>`,
      )}
      ${problem ? html`<p class="text-nota text-error" role="alert">${problem}</p>` : null}
      <div class="flex flex-wrap gap-2">
        <${Button} variant="secondary" disabled=${rows.length >= ROUTE_MAX} onClick=${() => setRows([...rows, { entrada: '', por_que: '' }])}>Agregar<//>
        <${Button} variant="secondary" busy=${suggest.busy} onClick=${() => suggest.run()}>Sugerir una ruta<//>
        <${Button} busy=${save.busy} onClick=${() => save.run()}>Guardar<//>
        <${Button} variant="secondary" onClick=${() => setEditing(false)}>Cancelar<//>
      </div>
    </section>`;
  }
  return html`<section class="group/stack grid gap-3" aria-label="Para empezar">
    ${
      route.length
        ? html`<${RouteList} route=${route} linkOf=${(/** @type {string} */ id) => `/entradas/${id}`} />`
        : html`<p class="text-suave">Este proyecto no tiene ruta de inducción todavía.</p>`
    }
    ${
      canEdit
        ? html`<div><${Button}
            variant="secondary"
            onClick=${() => {
              setRows(rowsOf(route));
              setProblem(undefined);
              setEditing(true);
            }}
            >Cambiar la ruta<//
          ></div>`
        : null
    }
  </section>`;
}
