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
  return count ? html`<span class="flex-none min-w-[2ch] text-lg tabular-nums font-bold text-end">${count}</span> <span>${rest}</span>` : rest;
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
  return html`<section class="grid gap-3 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0" aria-labelledby="inicio-atencion">
    <${Heading} level=${2} id="inicio-atencion">Requiere su atención<//>
    ${
      tasks.length
        ? html`<p class="text-ink-muted">${plural(tasks.length, 'tarea espera', 'tareas esperan')}: empiece por la de arriba.</p>
            <ol class="grid gap-0 m-0 p-0 list-none">
              ${tasks.map(
                (task) => html`<li key=${task.key} class="py-3 px-0 border-t border-t-line first:pt-0 first:border-t-0">
                  <div class="items-center flex flex-wrap gap-y-2 gap-x-4 justify-between">
                    <span class="items-baseline flex [flex:1_1_16rem] gap-3 min-w-0">${leadingCount(task)}</span>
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
                      ? html`<details class="mt-2 [&>summary]:w-fit [&>summary]:text-action [&>summary]:text-(length:--kb-size-sm) [&>summary]:cursor-pointer"><summary>Ver cuáles</summary><${ExpiringTokens} tokens=${tokens} /></details>`
                      : null
                  }
                  ${
                    task.key === 'archivos' && files.length
                      ? html`<details class="mt-2 [&>summary]:w-fit [&>summary]:text-action [&>summary]:text-(length:--kb-size-sm) [&>summary]:cursor-pointer"><summary>Ver cuáles</summary><${UncommittedFiles} files=${files} /></details>`
                      : null
                  }
                </li>`,
              )}
            </ol>`
        : html`<p class="py-3 px-4 rounded-control bg-ok-tint font-semibold text-ok">Nada espera a una persona.</p>`
    }
  </section>`;
}

/**
 * «Todo en orden» of Inicio (SC-2026-036): the checks at zero, together, so they do not take the place of the work.
 * @param {{ checks: import('../../core/dashboard.js').QuietCheck[] }} props
 */
export function QuietChecks({ checks }) {
  if (!checks.length) return null;
  return html`<section class="grid gap-3 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0" aria-labelledby="inicio-en-orden">
    <${Heading} level=${2} id="inicio-en-orden">Todo en orden<//>
    <p class="text-ink-muted">Estas comprobaciones no necesitan nada.</p>
    <ul class="m-0 grid list-none grid-cols-1 gap-x-4 gap-y-1 p-0 text-sm">
      ${checks.map((check) => html`<li key=${check.key} class="relative text-ink-muted [padding-inline-start:var(--kb-space-6)] before:[inset-inline-start:var(--kb-space-1)] before:absolute before:[content:'✓'_/_''] before:text-ok before:font-bold">${check.text}</li>`)}
    </ul>
  </section>`;
}
