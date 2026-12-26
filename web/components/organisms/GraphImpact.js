// @ts-check
import { api } from '../../core/api.js';
import { impactBody, impactRows } from '../../core/graphs.js';
import { html, useState } from '../../core/html.js';
import { useAction } from '../../hooks/useAction.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { Input } from '../atoms/Input.js';
import { Link } from '../atoms/Link.js';
import { Select } from '../atoms/Select.js';
import { ConfidenceBadge } from '../molecules/ConfidenceBadge.js';
import { Field } from '../molecules/Field.js';
import { ProjectSelect } from '../molecules/ProjectSelect.js';

/** Where a node is: its file and its line. @param {{ file?: string, line?: number | string }} item */
function placeOf(item) {
  return [item.file, item.line].filter((part) => part !== undefined && part !== '').join(':');
}
/**
 * @typedef {{ label: string, id: string, file: string, line: string, relation: string }} ImpactNode
 * @typedef {{ mensaje?: string, nodo?: { label: string, id: string, file: string, line: string, kind: string, community: string }, niveles: ImpactNode[][], recortado: boolean, entradas: Array<{ id: string, titulo: string, tipo: string, confianza: string }> }} ImpactAnswer
 */

const CARD =
  'group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none';

/**
 * Grafos → Impacto (SC-2026-065): who depends on a symbol, a file or an id before changing it. The node found, those that
 * call or import it by level (up to 3 hops with «Más lejos»), whether the walk was cut, and the entries of the base on the
 * modules of those files.
 * @param {{ project?: string, node?: string }} props
 */
export function GraphImpact({ project = '', node = '' }) {
  const [form, setForm] = useState({ project, node, depth: '1' });
  const [answer, setAnswer] = useState(/** @type {ImpactAnswer | null} */ (null));
  const ask = useAction(async () => {
    setAnswer(/** @type {ImpactAnswer} */ (await api.post('/graphs/impact', impactBody(form))));
  });
  return html`<section class=${CARD} aria-labelledby="grafos-impacto">
    <${Heading} level=${2} id="grafos-impacto">Impacto<//>
    <p class="text-suave">Quién depende de un símbolo, un archivo o un id: los que lo llaman o lo importan, antes de cambiarlo.</p>
    <form
      class="flex flex-wrap items-end gap-3"
      onSubmit=${(/** @type {Event} */ event) => {
        event.preventDefault();
        void ask.run();
      }}
    >
      <${Field} id="impacto-proyecto" label="Proyecto">
        <${ProjectSelect} id="impacto-proyecto" value=${form.project} onChange=${(/** @type {string} */ value) => setForm({ ...form, project: value })} first="Elija uno" />
      <//>
      <${Field} id="impacto-nodo" label="Símbolo, archivo o id">
        <${Input} id="impacto-nodo" value=${form.node} onInput=${(/** @type {string} */ value) => setForm({ ...form, node: value })} maxLength=${300} />
      <//>
      <${Field} id="impacto-saltos" label="Hasta">
        <${Select}
          id="impacto-saltos"
          value=${form.depth}
          onChange=${(/** @type {string} */ value) => setForm({ ...form, depth: value })}
          options=${[
            { value: '1', label: 'Los que dependen directo' },
            { value: '2', label: 'Más lejos: 2 saltos' },
            { value: '3', label: 'Más lejos: 3 saltos' },
          ]}
        />
      <//>
      <${Button} type="submit" busy=${ask.busy} disabled=${!form.project || !form.node.trim()}>Ver el impacto<//>
    </form>
    ${
      answer?.mensaje
        ? html`<pre class="whitespace-pre-wrap text-nota">${answer.mensaje}</pre>`
        : answer?.nodo
          ? html`<div class="grid gap-3">
              <p><strong>${answer.nodo.label}</strong> <span class="text-nota text-suave">${answer.nodo.file} ${answer.nodo.line} · ${answer.nodo.kind}${answer.nodo.community ? ` · ${answer.nodo.community}` : ''}</span></p>
              ${answer.niveles.length ? null : html`<p class="text-suave">Nadie depende de este nodo en el grafo.</p>`}
              ${impactRows(answer.niveles).map(
                (level) => html`<div key=${level.nivel} class="grid gap-1">
                  <h3 class="m-0 text-cuerpo font-semibold">Nivel ${level.nivel} (${level.cuantos})</h3>
                  ${level.grupos.map(
                    (group) => html`<div key=${group.relation} class="grid gap-0.5">
                      <span class="text-nota text-suave">${group.relation}</span>
                      <ul class="grid gap-0.5 p-0 m-0 list-none">
                        ${group.items.map((item) => html`<li key=${item.id}><code>${item.label}</code> <span class="text-nota text-suave">${placeOf(item)}</span></li>`)}
                      </ul>
                    </div>`,
                  )}
                </div>`,
              )}
              ${answer.recortado ? html`<p class="text-nota text-aviso" role="status">Recortado: se alcanzó el tope de nodos.</p>` : null}
              ${
                answer.entradas.length
                  ? html`<div class="grid gap-1">
                      <h3 class="m-0 text-cuerpo font-semibold">Entradas sobre esos módulos</h3>
                      <ul class="grid gap-1 p-0 m-0 list-none">
                        ${answer.entradas.map((entry) => html`<li key=${entry.id} class="flex flex-wrap items-baseline gap-2"><${ConfidenceBadge} value=${entry.confianza} /><${Link} to=${`/entradas/${entry.id}`}>${entry.titulo}<//></li>`)}
                      </ul>
                    </div>`
                  : null
              }
            </div>`
          : null
    }
  </section>`;
}
