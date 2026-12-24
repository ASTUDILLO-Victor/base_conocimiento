// @ts-check
import { formatDate, formatDateTime } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { CopyField } from '../molecules/CopyField.js';

/** @typedef {import('../../core/types.js').CreatedUser} CreatedUser */

/**
 * What the administrator hands over once to a new user (SC-2026-026): the link of its first sign-in, with which the
 * person chooses its password, and the token only if it was asked for, or the only token of a service account. The
 * server keeps only their hashes; both go by a private channel.
 * @param {{ created: CreatedUser, onDone: () => void }} props
 */
export function NewUserReveal({ created, onDone }) {
  const { usuario, enlace, vence, token } = created;
  const both = Boolean(enlace && token);
  return html`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${Heading} level=${2}>${usuario.service ? `Token de la cuenta de servicio ${usuario.user}` : `Acceso de ${usuario.name}`}<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${both ? 'El enlace y el token se muestran una sola vez' : enlace ? 'Este enlace se muestra una sola vez' : 'Este token se muestra una sola vez'}</p>
      <p class="mt-0.5 text-nota">
        ${
          usuario.service
            ? 'Guárdelo en los secretos del script o de la integración continua, nunca en un repositorio. El servidor no lo guarda: si se pierde, hay que renovarlo.'
            : `Entrégueselo a ${usuario.name} por un canal privado. El servidor no lo guarda: si se pierde, hay que emitir otro.`
        }
      </p>
    </div>
    ${
      enlace
        ? html`<${CopyField} id="enlace-primer-ingreso" label=${`Enlace de primer ingreso de ${usuario.user}`} value=${enlace} autofocus />
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              Sirve una vez, hasta el ${formatDateTime(vence)}: con él elige su contraseña. Si su rol lo exige, configura el segundo factor al entrar.
            </p>`
        : null
    }
    ${
      token
        ? html`<${CopyField} id="token-emitido" label=${`Token de ${usuario.user} (vence el ${formatDate(usuario.expires)})`} value=${token} autofocus=${!enlace} />`
        : null
    }
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} onClick=${onDone}>Ya lo guardé<//>
    </div>
  </div>`;
}
