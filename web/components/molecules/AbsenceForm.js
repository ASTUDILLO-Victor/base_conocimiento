// @ts-check
import { api } from '../../core/api.js';
import { formatDay } from '../../core/format.js';
import { html, useState } from '../../core/html.js';
import { useAction } from '../../hooks/useAction.js';
import { showToast } from '../../hooks/useToast.js';
import { Button } from '../atoms/Button.js';
import { Input } from '../atoms/Input.js';
import { Field } from './Field.js';

/**
 * A reviewer away (SC-2026-052): until which day, included, what is new of its projects goes to the substitute. The
 * administrator marks it for anyone; a reviewer, for itself. `onSaved` lets the page read the user again.
 * @param {{ user: string, until?: string, onSaved: () => void }} props
 */
export function AbsenceForm({ user, until, onSaved }) {
  const [day, setDay] = useState(until ?? '');
  const save = useAction(async (/** @type {string | undefined} */ hasta) => {
    await api.put(`/users/${encodeURIComponent(user)}/ausencia`, hasta ? { hasta } : {});
    showToast({
      kind: 'ok',
      title: hasta ? `Ausente hasta el ${formatDay(hasta)}` : 'De vuelta',
      detail: hasta ? 'Lo nuevo de sus proyectos va al suplente.' : 'Lo nuevo vuelve a llegarle.',
    });
    onSaved();
  });
  return html`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${Field} id="ausencia-hasta" label="Ausente hasta (incluido)" hint="Mientras tanto, lo nuevo de sus proyectos lo recibe el revisor suplente.">
      <${Input} id="ausencia-hasta" type="date" value=${day} onInput=${setDay} describedBy="ausencia-hasta-hint" />
    <//>
    <span class="group/actions flex flex-wrap items-center gap-2">
      <${Button} variant="secondary" size="sm" busy=${save.busy} disabled=${!day} onClick=${() => save.run(day)}>Marcar la ausencia<//>
      ${until ? html`<${Button} variant="ghost" size="sm" disabled=${save.busy} onClick=${() => save.run(undefined)}>Terminar la ausencia<//>` : null}
    </span>
  </div>`;
}
