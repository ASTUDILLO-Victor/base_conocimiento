// @ts-check
import { formatDate } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { CopyField } from '../molecules/CopyField.js';

/** @typedef {import('../../core/types.js').PanelUser} PanelUser */

/**
 * A token the server has just issued, shown once: the server keeps only its hash. The page holds it in
 * its state while this is on screen; «Ya lo guardé» discards it. The one exception is the
 * administrator's own renewed token, which also becomes the token of the panel's session, unless the
 * panel was entered with a password (`sessionFollows: false`, ADR-023).
 * @param {{ user: PanelUser, token: string, self?: boolean, sessionFollows?: boolean, onDone: () => void }} props
 */
export function TokenReveal({ user, token, self = false, sessionFollows = true, onDone }) {
  const label = `${self ? 'Su token' : `Token de ${user.user}`} (vence el ${formatDate(user.expires)})`;
  return html`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${Heading} level=${2}>${self ? 'Su token nuevo' : `Token de ${user.name}`}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Este token se muestra una sola vez</p>
      ${
        self
          ? html`<p class="mt-0.5 text-nota">
              Guárdelo ahora: el anterior ya no funciona, tampoco en Claude Code.${sessionFollows ? ' El panel sigue con el nuevo solo mientras esta pestaña esté abierta.' : ''}
            </p>`
          : html`<p class="mt-0.5 text-nota">
              Cópielo ahora y entréguelo a ${user.name} por un canal privado. El servidor no guarda el token: si se pierde, hay que renovarlo.
            </p>`
      }
    </div>
    <${CopyField} id="token-emitido" label=${label} value=${token} autofocus />
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      ${self ? 'Guárdelo' : 'La persona lo guarda'} en la variable de usuario <code>KB_TOKEN</code> de Windows, como explica la guía de instalación (Parte 2.3).
    </p>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} onClick=${onDone}>Ya lo guardé<//>
    </div>
  </div>`;
}
