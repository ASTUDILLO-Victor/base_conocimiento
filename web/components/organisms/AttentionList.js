// @ts-check
import { plural } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { Link } from '../atoms/Link.js';
import { ExpiringTokens } from './ExpiringTokens.js';
import { UncommittedFiles } from './UncommittedFiles.js';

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
                (task) => html`<li key=${task.key} class="kb-attention__task">
                  <div class="kb-attention__row">
                    <span class="kb-attention__text">${leadingCount(task)}</span>
                    ${
                      task.to
                        ? html`<${Link} to=${task.to} variant="secondary">${task.action}<//>`
                        : onSync
                          ? html`<${Button} variant="secondary" busy=${syncing} onClick=${onSync}>${task.action}<//>`
                          : null
                    }
                  </div>
                  ${
                    task.key === 'tokens' && tokens.length
                      ? html`<details class="kb-attention__more"><summary>Ver cuáles</summary><${ExpiringTokens} tokens=${tokens} /></details>`
                      : null
                  }
                  ${
                    task.key === 'archivos' && files.length
                      ? html`<details class="kb-attention__more"><summary>Ver cuáles</summary><${UncommittedFiles} files=${files} /></details>`
                      : null
                  }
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
