// @ts-check
import { backupCodesLeft, formatDateTime, plural } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';

/** @typedef {import('../../core/types.js').AccountStatus} AccountStatus */

const FACTOR = {
  ninguno: 'Sin segundo factor.',
  pendiente: 'Segundo factor sin confirmar: todavía no cuenta.',
  activo: 'Segundo factor activo.',
};

const PASSWORD = {
  ninguna: 'Sin contraseña: no entra hasta recibir una temporal o un enlace para elegirla.',
  temporal: 'Temporal: la cambia la próxima vez que entre.',
  propia: 'Propia.',
};

/**
 * The panel password of a user (ADR-023), for the administrator: whether it has one, the failed sign-ins
 * since the last good one, whether the account waits, its second factor, and what can be done about it.
 * @param {{ status: AccountStatus, busy?: boolean, onTemporary: () => void, onReset: () => void, onUnlock: () => void, onRemoveFactor: () => void }} props
 */
export function AccountCard({ status, busy = false, onTemporary, onReset, onUnlock, onRemoveFactor }) {
  const lock = status.bloqueo;
  return html`<section class="kb-card kb-stack" aria-labelledby="cuenta-titulo">
    <${Heading} level=${2} id="cuenta-titulo">Contraseña del panel<//>
    <p>${PASSWORD[status.contrasena]}</p>
    <p>${FACTOR[status.segundo_factor]}${status.segundo_factor === 'activo' ? ` ${backupCodesLeft(status.codigos_respaldo ?? 0)}.` : ''}${
      status.segundo_factor !== 'activo' && status.segundo_factor_obligatorio ? ' Su rol lo exige: lo configura al entrar.' : ''
    }</p>
    ${status.fallos ? html`<p class="kb-muted">${plural(status.fallos, 'intento fallido', 'intentos fallidos')} desde el último ingreso.</p>` : null}
    ${
      lock
        ? html`<div class="kb-banner kb-banner--warn" role="status">
            <p class="kb-banner__title">Cuenta bloqueada desde ${lock.direccion} por intentos fallidos</p>
            <p class="kb-banner__detail">
              ${lock.hasta ? `Desde esa dirección puede volver a intentar a partir de ${formatDateTime(lock.hasta)}.` : 'Desde esa dirección, solo un administrador puede desbloquearla.'}
              Desde otra entra igual.
            </p>
          </div>`
        : null
    }
    <div class="kb-actions">
      <${Button} variant="secondary" busy=${busy} onClick=${onReset}>Enlace para elegir contraseña<//>
      <${Button} variant="secondary" busy=${busy} onClick=${onTemporary}>Dar contraseña temporal<//>
      ${lock ? html`<${Button} variant="secondary" busy=${busy} onClick=${onUnlock}>Desbloquear<//>` : null}
      ${status.segundo_factor !== 'ninguno' ? html`<${Button} variant="danger" busy=${busy} onClick=${onRemoveFactor}>Quitar segundo factor<//>` : null}
    </div>
  </section>`;
}
