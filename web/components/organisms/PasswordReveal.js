// @ts-check
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { CopyField } from '../molecules/CopyField.js';

/** @typedef {import('../../core/types.js').PanelUser} PanelUser */

/**
 * A temporary password the server has just given (ADR-023), shown once: the server keeps only its hash.
 * Its owner changes it at the first sign-in. When it is the administrator's own, its session already
 * closed: the next step signs in again with it.
 * @param {{ user: PanelUser, password: string, self?: boolean, onDone: () => void }} props
 */
export function PasswordReveal({ user, password, self = false, onDone }) {
  return html`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${Heading} level=${2}>${self ? 'Su contraseña temporal' : `Contraseña temporal de ${user.name}`}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Esta contraseña se muestra una sola vez</p>
      <p class="mt-0.5 text-nota">
        ${
          self
            ? 'Su sesión se cerró: ingrese de nuevo con esta contraseña y elija una propia.'
            : `Entréguela a ${user.name} por un canal privado. La cambia la primera vez que entre al panel; sus sesiones abiertas ya se cerraron.`
        }
      </p>
    </div>
    <${CopyField} id="contrasena-emitida" label=${self ? 'Su contraseña temporal' : `Contraseña temporal de ${user.user}`} value=${password} autofocus />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} onClick=${onDone}>Ya la guardé<//>
    </div>
  </div>`;
}
