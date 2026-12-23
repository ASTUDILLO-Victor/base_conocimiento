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
  return html`<section class="grid gap-3 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0" aria-labelledby="entrada-veredicto">
    <${Heading} level=${2} id="entrada-veredicto">Verificación<//>
    <p class="text-ink-muted">Esta entrada espera el veredicto de un revisor. Diga qué comprobó: la nota queda en la entrada y en su historial.</p>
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
    <div class="items-center flex flex-wrap gap-2">
      <${Button} busy=${busy} disabled=${problem !== undefined} onClick=${onSubmit}>Dar el veredicto<//>
    </div>
  </section>`;
}
