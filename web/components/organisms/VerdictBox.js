// @ts-check
import { html } from '../../core/html.js';
import { VERDICT_CHOICES, verdictProblem } from '../../core/verification.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { Select } from '../atoms/Select.js';
import { Textarea } from '../atoms/Textarea.js';
import { Field } from '../molecules/Field.js';

/**
 * The verdict of a reviewer on an entry that waits for one, given from its page once it was read (SC-2026-019): verified,
 * returned to its author, or unverifiable, always with a note of what was checked. The note stays in the entry and in
 * its history; the author sees a returned entry first, with its reason.
 * @param {{
 *   choice: string,
 *   note: string,
 *   busy?: boolean,
 *   error?: string | undefined,
 *   onChoice: (choice: string) => void,
 *   onNote: (note: string) => void,
 *   onSubmit: () => void,
 * }} props
 */
export function VerdictBox({ choice, note, busy = false, error, onChoice, onNote, onSubmit }) {
  const problem = verdictProblem(choice, note);
  return html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-veredicto">
    <${Heading} level=${2} id="entrada-veredicto">Verificación<//>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Esta entrada espera el veredicto de un revisor. Diga qué comprobó: la nota queda en la entrada y en su historial.</p>
    <${Field} id="veredicto-elegido" label="Veredicto">
      <${Select} id="veredicto-elegido" value=${choice} onChange=${onChoice} options=${[{ value: '', label: 'Elija uno' }, ...VERDICT_CHOICES]} />
    <//>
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
