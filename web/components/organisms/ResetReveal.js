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
  return html`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${Heading} level=${2}>Enlace para ${name}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este enlace se muestra una sola vez</p>
      <p class="mt-0.5 text-nota">${detail}</p>
    </div>
    <${CopyField} id="enlace-restablecer" label=${`Enlace de ${reset.usuario}`} value=${reset.enlace} autofocus />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} onClick=${onDone}>Ya lo guardé<//>
    </div>
  </div>`;
}
