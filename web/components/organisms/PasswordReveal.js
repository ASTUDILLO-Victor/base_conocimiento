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
  return html`<div class="kb-card kb-stack">
    <${Heading} level=${2}>${self ? 'Su contraseña temporal' : `Contraseña temporal de ${user.name}`}<//>
    <div class="kb-banner kb-banner--warn" role="alert">
      <p class="kb-banner__title">Esta contraseña se muestra una sola vez</p>
      <p class="kb-banner__detail">
        ${
          self
            ? 'Su sesión se cerró: ingrese de nuevo con esta contraseña y elija una propia.'
            : `Entréguela a ${user.name} por un canal privado. La cambia la primera vez que entre al panel; sus sesiones abiertas ya se cerraron.`
        }
      </p>
    </div>
    <${CopyField} id="contrasena-emitida" label=${self ? 'Su contraseña temporal' : `Contraseña temporal de ${user.user}`} value=${password} autofocus />
    <div class="kb-actions">
      <${Button} onClick=${onDone}>Ya la guardé<//>
    </div>
  </div>`;
}
