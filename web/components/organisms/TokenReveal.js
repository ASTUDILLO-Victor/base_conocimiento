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
  return html`<div class="kb-card kb-stack">
    <${Heading} level=${2}>${self ? 'Su token nuevo' : `Token de ${user.name}`}<//>
    <div class="kb-banner kb-banner--warn" role="alert">
      <p class="kb-banner__title">Este token se muestra una sola vez</p>
      ${
        self
          ? html`<p class="kb-banner__detail">
              Guárdelo ahora: el anterior ya no funciona, tampoco en Claude Code.${sessionFollows ? ' El panel sigue con el nuevo solo mientras esta pestaña esté abierta.' : ''}
            </p>`
          : html`<p class="kb-banner__detail">
              Cópielo ahora y entréguelo a ${user.name} por un canal privado. El servidor no guarda el token: si se pierde, hay que renovarlo.
            </p>`
      }
    </div>
    <${CopyField} id="token-emitido" label=${label} value=${token} autofocus />
    <p class="kb-muted">
      ${self ? 'Guárdelo' : 'La persona lo guarda'} en la variable de usuario <code>KB_TOKEN</code> de Windows, como explica la guía de instalación (Parte 2.3).
    </p>
    <div class="kb-actions">
      <${Button} onClick=${onDone}>Ya lo guardé<//>
    </div>
  </div>`;
}
