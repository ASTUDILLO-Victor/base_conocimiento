// @ts-check
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { Icon } from '../atoms/Icon.js';
import { Link } from '../atoms/Link.js';
import { ExpiringTokens } from './ExpiringTokens.js';
import { UncommittedFiles } from './UncommittedFiles.js';
import { plural } from '../../core/format.js';
import { html } from '../../core/html.js';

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
  parecidas: ['gemelas', 'entradas'],
  tokens: ['llave', 'usuarios'],
  archivos: ['servidor', 'servidor'],
  kit: ['usuarios', 'usuarios'],
  grafos: ['grafos', 'grafos'],
};
/** The text of a task with its number set apart. @param {import('../../core/dashboard.js').AttentionTask} task */
function leadingCount(task) {
  const { count, rest } = countFirst(task);
  return count ? html`<span class="kb-attention__count">${count}</span> <span>${rest}</span>` : rest;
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
  return html`<section class="kb-card kb-stack kb-stack--tight" aria-labelledby="inicio-atencion">
    <${Heading} level=${2} id="inicio-atencion">Requiere su atención<//>
    ${
      tasks.length
        ? html`<p class="kb-muted">${plural(tasks.length, 'tarea espera', 'tareas esperan')}: empiece por la de arriba.</p>
            <ol class="kb-attention">
              ${tasks.map(
                (
                  task,
                  index,
                ) => html`<li key=${task.key} class="kb-attention__task" data-seccion=${LOOK[task.key]?.[1] ?? 'salud'} style=${{ '--orden': index }}>
                  <div class="kb-attention__row">
                    <span class="kb-tile__icono" aria-hidden="true"><${Icon} name=${LOOK[task.key]?.[0] ?? 'salud'} size=${17} /></span>
                    <span class="kb-attention__text">${leadingCount(task)}</span>
                    ${task.to ? html`<${Link} to=${task.to} variant=${index ? 'secondary' : 'primary'}>${task.action}<//>` : onSync ? html`<${Button} variant="secondary" busy=${syncing} onClick=${onSync}>${task.action}<//>` : null}
                  </div>
                  ${task.key === 'tokens' && tokens.length ? html`<details class="kb-attention__more"><summary>Ver cuáles</summary><${ExpiringTokens} tokens=${tokens} /></details>` : null}
                  ${task.key === 'archivos' && files.length ? html`<details class="kb-attention__more"><summary>Ver cuáles</summary><${UncommittedFiles} files=${files} /></details>` : null}
                </li>`,
              )}
            </ol>`
        : html`<p class="kb-summary kb-summary--ok">Nada espera a una persona.</p>`
    }
  </section>`;
}
/**
 * «Todo en orden» of Inicio (SC-2026-036): the checks at zero, together, so they do not take the place of the work.
 * @param {{ checks: import('../../core/dashboard.js').QuietCheck[] }} props
 */
export function QuietChecks({ checks }) {
  if (!checks.length) return null;
  return html`<section class="kb-card kb-stack kb-stack--tight" aria-labelledby="inicio-en-orden">
    <${Heading} level=${2} id="inicio-en-orden">Todo en orden<//>
    <p class="kb-muted">Estas comprobaciones no necesitan nada.</p>
    <ul class="kb-quiet">
      ${checks.map((check) => html`<li key=${check.key} class="kb-quiet__item">${check.text}</li>`)}
    </ul>
  </section>`;
}
