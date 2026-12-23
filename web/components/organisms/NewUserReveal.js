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
  return html`<div class="grid gap-6 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0">
    <${Heading} level=${2}>${usuario.service ? `Token de la cuenta de servicio ${usuario.user}` : `Acceso de ${usuario.name}`}<//>
    <div class="py-3 px-4 rounded-control border border-warn bg-warn-tint [&_p]:m-0" role="alert">
      <p class="font-semibold">${both ? 'El enlace y el token se muestran una sola vez' : enlace ? 'Este enlace se muestra una sola vez' : 'Este token se muestra una sola vez'}</p>
      <p class="mt-1 text-(length:--kb-size-sm)">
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
            <p class="text-ink-muted">
              Sirve una vez, hasta el ${formatDateTime(vence)}: con él elige su contraseña. Si su rol lo exige, configura el segundo factor al entrar.
            </p>`
        : null
    }
    ${
      token
        ? html`<${CopyField} id="token-emitido" label=${`Token de ${usuario.user} (vence el ${formatDate(usuario.expires)})`} value=${token} autofocus=${!enlace} />`
        : null
    }
    <div class="items-center flex flex-wrap gap-2">
      <${Button} onClick=${onDone}>Ya lo guardé<//>
    </div>
  </div>`;
}
