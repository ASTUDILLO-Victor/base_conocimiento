// @ts-check
import { formatDateTime } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { CopyField } from '../molecules/CopyField.js';

/** @typedef {import('../../core/types.js').IssuedReset} IssuedReset */

/**
 * A link the server has just issued for a user to choose a new password (ADR-023), shown once: the
 * server keeps only its hash. Whoever has it sets the password, so it goes by a private channel, after
 * making sure who asks for it.
 * @param {{ reset: IssuedReset, name: string, onDone: () => void }} props
 */
export function ResetReveal({ reset, name, onDone }) {
  const factor = reset.reinicia_segundo_factor ? '. También le quita el segundo factor: si su rol lo exige, configura uno nuevo al entrar' : '';
  const detail = `Entrégueselo a ${name} por un canal privado, después de confirmar que es quien lo pide. Sirve una vez, hasta el ${formatDateTime(
    reset.vence,
  )}; con él elige su contraseña y sus sesiones abiertas se cierran${factor}.`;
  return html`<div class="grid gap-6 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0">
    <${Heading} level=${2}>Enlace para ${name}<//>
    <div class="py-3 px-4 rounded-control border border-warn bg-warn-tint [&_p]:m-0" role="alert">
      <p class="font-semibold">Este enlace se muestra una sola vez</p>
      <p class="mt-1 text-(length:--kb-size-sm)">${detail}</p>
    </div>
    <${CopyField} id="enlace-restablecer" label=${`Enlace de ${reset.usuario}`} value=${reset.enlace} autofocus />
    <div class="items-center flex flex-wrap gap-2">
      <${Button} onClick=${onDone}>Ya lo guardé<//>
    </div>
  </div>`;
}
