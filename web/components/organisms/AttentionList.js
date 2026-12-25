// @ts-check
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { Icon } from '../atoms/Icon.js';
import { Link } from '../atoms/Link.js';
import { ExpiringTokens } from './ExpiringTokens.js';
import { UncommittedFiles } from './UncommittedFiles.js';
import { plural } from '../../core/format.js';
import { html } from '../../core/html.js';
import { orderClass } from '../../core/style-steps.js';

/**
 * How many a task counts, apart from the rest of its text, to lead its row (SC-2026-039); a text that does not
 * start with its number stays whole.
 * @param {import('../../core/dashboard.js').AttentionTask} task
 * @returns {{ count?: string, rest: string }}
 */
export function countFirst(task) {
  const lead = `${task.count} `;
  return task.text.startsWith(lead) ? { count: String(task.count), rest: task.text.slice(lead.length) } : { rest: task.text };
}

/**
 * The icon of each kind of task and the section whose color it takes (SC-2026-042); an unknown one looks like Salud.
 * @type {Record<string, [import('../atoms/Icon.js').IconName, import('../../core/types.js').Section]>}
 */
const LOOK = {
  vault: ['salud', 'salud'],
  conocimiento: ['verificacion', 'verificacion'],
  revision: ['reloj', 'verificacion'],
  catalogo: ['caja', 'proyectos'],
  propuestas: ['propuestas', 'propuestas'],
  fuera_de_rama: ['grafos', 'grafos'],
  sin_evidencia: ['ojo', 'salud'],
  sin_verificar: ['reloj', 'verificacion'],
  estancados: ['reloj', 'documentos'],
  documentos: ['documentos', 'documentos'],
  parecidas: ['gemelas', 'entradas'],
  tokens: ['llave', 'usuarios'],
  archivos: ['servidor', 'servidor'],
  kit: ['usuarios', 'usuarios'],
  grafos: ['grafos', 'grafos'],
};
/** The text of a task with its number set apart. @param {import('../../core/dashboard.js').AttentionTask} task */
function leadingCount(task) {
  const { count, rest } = countFirst(task);
  return count
    ? html`<span class="flex-none text-destacado font-bold tabular-nums text-end [min-width:2ch] group-[:first-child]/attention-task:text-grande">${count}</span> <span>${rest}</span>`
    : rest;
}
/**
 * «Requiere su atención» of Inicio (SC-2026-036): the work that waits for a person, in the order to take it, each
 * with its button to where it is solved; its number leads the row (SC-2026-039). The tokens about to expire and the files edited on the server open in place;
 * the files are confirmed from here, with «Sincronizar».
 * @param {{
 *   tasks: import('../../core/dashboard.js').AttentionTask[],
 *   tokens: Array<{ user: string, name: string, expires: string }>,
 *   files: string[],
 *   syncing: boolean,
 *   onSync?: (() => void) | undefined,
 * }} props `onSync` only for whoever administers the whole server (SC-2026-041): without it, the task has no button.
 */
export function AttentionList({ tasks, tokens, files, syncing, onSync }) {
  return html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="inicio-atencion">
    <${Heading} level=${2} id="inicio-atencion">Requiere su atención<//>
    ${
      tasks.length
        ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${plural(tasks.length, 'tarea espera', 'tareas esperan')}: empiece por la de arriba.</p>
            <ol class="grid p-0 list-none">
              ${tasks.map(
                (
                  task,
                  index,
                ) => html`<li key=${task.key} class=${`group/attention-task py-1.5 border-t border-linea animate-[llega_0.35s_calc(var(--orden,_0)_*_40ms)_var(--ease-suave)_both] first:mb-1 first:px-3 first:py-3 [&:not(:first-child)]:px-3 first:border-0 first:rounded-lg [&:nth-child(2)]:border-0 first:[background:linear-gradient(100deg,_var(--accion-tenue),_var(--superficie)_60%,_var(--compa))] ${orderClass(index)}`} data-seccion=${LOOK[task.key]?.[1] ?? 'salud'}>
                  <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                    <span class="grid place-items-center self-start w-9 h-9 rounded-lg bg-accion-tenue text-accion shrink-0 group-[:first-child]/attention-task:bg-s1 group-[:first-child]/attention-task:text-marfil group-[&]/tiles-vivas:[grid-row:span_3_/_span_3]" aria-hidden="true"><${Icon} name=${LOOK[task.key]?.[0] ?? 'salud'} size=${17} /></span>
                    <span class="flex [flex:1_1_14rem] items-baseline gap-3 min-w-0 group-[:first-child]/attention-task:font-semibold">${leadingCount(task)}</span>
                    ${task.to ? html`<${Link} to=${task.to} variant=${index ? 'secondary' : 'primary'}>${task.action}<//>` : onSync ? html`<${Button} variant="secondary" busy=${syncing} onClick=${onSync}>${task.action}<//>` : null}
                  </div>
                  ${task.key === 'tokens' && tokens.length ? html`<details class="mt-1.5 text-nota [&>summary]:w-fit [&>summary]:text-accion"><summary>Ver cuáles</summary><${ExpiringTokens} tokens=${tokens} /></details>` : null}
                  ${task.key === 'archivos' && files.length ? html`<details class="mt-1.5 text-nota [&>summary]:w-fit [&>summary]:text-accion"><summary>Ver cuáles</summary><${UncommittedFiles} files=${files} /></details>` : null}
                </li>`,
              )}
            </ol>`
        : html`<p class="px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok">Nada espera a una persona.</p>`
    }
  </section>`;
}
/**
 * «Todo en orden» (SC-2026-036): the checks at zero, together, so they do not take the place of the work. Inicio's,
 * and Salud's under its own id (SC-2026-042, D5).
 * @param {{ checks: import('../../core/dashboard.js').QuietCheck[], id?: string, lead?: string }} props
 */
export function QuietChecks({ checks, id = 'inicio-en-orden', lead = 'Estas comprobaciones no necesitan nada.' }) {
  if (!checks.length) return null;
  return html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby=${id}>
    <${Heading} level=${2} id=${id}>Todo en orden<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${lead}</p>
    <ul class="grid gap-1 p-0 list-none [grid-template-columns:repeat(auto-fill,_minmax(min(14rem,_100%),_1fr))] group-[&]/dashboard-side:grid-cols-1 group-[&]/dashboard-side:text-nota">
      ${checks.map((check) => html`<li key=${check.key} class="relative pl-5 text-suave [&::before]:absolute [&::before]:left-0.5 [&::before]:[content:var(--texto-visto)] [&::before]:font-bold [&::before]:text-ok">${check.text}</li>`)}
    </ul>
  </section>`;
}
