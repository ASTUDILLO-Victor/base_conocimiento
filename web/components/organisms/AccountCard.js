// @ts-check
import { backupCodesLeft, formatDateTime, plural } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { Link } from '../atoms/Link.js';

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
 * since the last good one, whether the account waits, its second factor, and what can be done about it. On the
 * administrator's own user (`self`), the second factor is removed from «Mi cuenta», with its password and a code
 * (SC-2026-026): the button there, not here, where the server would refuse it.
 * @param {{ status: AccountStatus, self?: boolean, busy?: boolean, onTemporary: () => void, onReset: () => void, onUnlock: () => void, onRemoveFactor: () => void }} props
 */
export function AccountCard({ status, self = false, busy = false, onTemporary, onReset, onUnlock, onRemoveFactor }) {
  const lock = status.bloqueo;
  return html`<section class="grid gap-6 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0" aria-labelledby="cuenta-titulo">
    <${Heading} level=${2} id="cuenta-titulo">Contraseña del panel<//>
    <p>${PASSWORD[status.contrasena]}</p>
    <p>${FACTOR[status.segundo_factor]}${status.segundo_factor === 'activo' ? ` ${backupCodesLeft(status.codigos_respaldo ?? 0)}.` : ''}${
      status.segundo_factor !== 'activo' && status.segundo_factor_obligatorio ? ' Su rol lo exige: lo configura al entrar.' : ''
    }</p>
    ${status.fallos ? html`<p class="text-ink-muted">${plural(status.fallos, 'intento fallido', 'intentos fallidos')} desde el último ingreso.</p>` : null}
    ${
      lock
        ? html`<div class="py-3 px-4 rounded-control border border-warn bg-warn-tint [&_p]:m-0" role="status">
            <p class="font-semibold">Cuenta bloqueada desde ${lock.direccion} por intentos fallidos</p>
            <p class="mt-1 text-(length:--kb-size-sm)">
              ${lock.hasta ? `Desde esa dirección puede volver a intentar a partir de ${formatDateTime(lock.hasta)}.` : 'Desde esa dirección, solo un administrador puede desbloquearla.'}
              Desde otra entra igual.
            </p>
          </div>`
        : null
    }
    <div class="items-center flex flex-wrap gap-2">
      <${Button} variant="secondary" busy=${busy} onClick=${onReset}>Enlace para elegir contraseña<//>
      <${Button} variant="secondary" busy=${busy} onClick=${onTemporary}>Dar contraseña temporal<//>
      ${lock ? html`<${Button} variant="secondary" busy=${busy} onClick=${onUnlock}>Desbloquear<//>` : null}
      ${
        status.segundo_factor === 'ninguno'
          ? null
          : self
            ? html`<${Link} to="/cuenta">Su segundo factor, en Mi cuenta<//>`
            : html`<${Button} variant="danger" busy=${busy} onClick=${onRemoveFactor}>Quitar segundo factor<//>`
      }
    </div>
  </section>`;
}
