// @ts-check
import { html } from '../../core/html.js';
import { CONTROL_CHOICES, VERDICT_CHOICES, verdictProblem } from '../../core/verification.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { Select } from '../atoms/Select.js';
import { Textarea } from '../atoms/Textarea.js';
import { Field } from '../molecules/Field.js';

/**
 * The verdict of a reviewer on an entry that waits for one, given from its page once it was read (SC-2026-019): verified,
 * returned to its author, or unverifiable, always with a note of what was checked. The note stays in the entry and in
 * its history; the author sees a returned entry first, with its reason. To verify, the reviewer answers each point of the
 * checklist of its type (SC-2026-062); a «No» offers to return it instead.
 * @param {{
 *   choice: string,
 *   note: string,
 *   checklist?: string[],
 *   answers?: Record<string, string>,
 *   onAnswer?: (point: string, answer: string) => void,
 *   busy?: boolean,
 *   error?: string | undefined,
 *   onChoice: (choice: string) => void,
 *   onNote: (note: string) => void,
 *   onSubmit: () => void,
 * }} props
 */
export function VerdictBox({ choice, note, checklist = [], answers = {}, onAnswer = () => {}, busy = false, error, onChoice, onNote, onSubmit }) {
  const problem = verdictProblem(choice, note, checklist, answers);
  const asked = choice === 'verificado' && checklist.length > 0;
  const saidNo = asked && checklist.some((point) => answers[point] === 'no');
  return html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-veredicto">
    <${Heading} level=${2} id="entrada-veredicto">Verificación<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Esta entrada espera el veredicto de un revisor. Diga qué comprobó: la nota queda en la entrada y en su historial.</p>
    <${Field} id="veredicto-elegido" label="Veredicto">
      <${Select} id="veredicto-elegido" value=${choice} onChange=${onChoice} options=${[{ value: '', label: 'Elija uno' }, ...VERDICT_CHOICES]} />
    <//>
    ${
      asked
        ? html`<fieldset class="grid gap-2.5 border rounded-lg border-linea/70 p-3">
            <legend class="px-1 text-nota font-medium">Lista de control</legend>
            ${checklist.map(
              (point, index) => html`<${Field} id=${`veredicto-control-${index}`} label=${point}>
                <${Select}
                  id=${`veredicto-control-${index}`}
                  value=${answers[point] ?? ''}
                  onChange=${(/** @type {string} */ answer) => onAnswer(point, answer)}
                  options=${[{ value: '', label: 'Elija' }, ...CONTROL_CHOICES]}
                />
              <//>`,
            )}
            ${
              saidNo
                ? html`<p class="text-nota text-error">Un punto tiene «No»: así no se verifica.</p>
                    <div><${Button} variant="secondary" onClick=${() => onChoice('devuelta')}>Devolverla al autor<//></div>`
                : null
            }
          </fieldset>`
        : null
    }
    <${Field} id="veredicto-nota" label="Nota" hint="Qué comprobó, qué está mal o falta, o por qué no se puede comprobar: 20 caracteres o más." error=${error}>
      <${Textarea}
        id="veredicto-nota"
        value=${note}
        onInput=${onNote}
        rows=${3}
        maxLength=${2000}
        invalid=${Boolean(error)}
        describedBy=${error ? 'veredicto-nota-hint veredicto-nota-error' : 'veredicto-nota-hint'}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} busy=${busy} disabled=${problem !== undefined} onClick=${onSubmit}>Dar el veredicto<//>
    </div>
  </section>`;
}
