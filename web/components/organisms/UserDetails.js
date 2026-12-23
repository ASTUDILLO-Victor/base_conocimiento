// @ts-check
import { accountRoleLabel, formatDateTime, projectsLabel } from '../../core/format.js';
import { html } from '../../core/html.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { Link } from '../atoms/Link.js';
import { KeyValueList } from '../molecules/KeyValueList.js';
import { UserStatus } from '../molecules/UserStatus.js';

/** @typedef {import('../../core/types.js').PanelUser} PanelUser */

/**
 * The data of a user and what can be done with it: a revoked one comes back by creating it again; the
 * administrator's own user cannot be revoked nor lose its role.
 * @param {{ user: PanelUser, self: boolean }} props
 */
export function UserDetails({ user, self }) {
  let note = null;
  if (!user.active) {
    note = html`<p class="text-ink-muted">
      Este usuario está revocado y su token no funciona; su ficha en el vault queda archivada y sigue como autora de lo que escribió. Para darle
      acceso otra vez, <${Link} to="/usuarios/nuevo">créelo de nuevo<//> con el mismo usuario: recibe un token nuevo y la ficha vuelve a estar vigente.
    </p>`;
  } else if (user.service) {
    note = html`<p class="text-ink-muted">Es una cuenta de servicio: la usa un script o la integración continua, entra solo con su token y no tiene contraseña ni segundo factor.</p>`;
  } else if (self) {
    note = html`<p class="text-ink-muted">Es su propio usuario: no puede revocarlo ni quitarse el rol de administrador. Si renueva el token, el panel sigue con el nuevo.</p>`;
  }
  return html`<div class="p-6 border border-line rounded-card bg-surface">
      <${KeyValueList}
        items=${[
          { label: 'Usuario', value: html`<code>${user.user}</code>` },
          { label: 'Nombre', value: user.name },
          { label: 'Correo', value: user.email },
          { label: 'Rol', value: accountRoleLabel(user) },
          { label: 'Proyectos', value: projectsLabel(user.projects) },
          { label: 'Creado', value: formatDateTime(user.created) },
          { label: 'El token vence', value: html`${formatDateTime(user.expires)} <${UserStatus} user=${user} />` },
          { label: 'Ficha en el vault', value: html`<${EntryRef} id=${`USR-${user.user}`} />` },
        ]}
      />
    </div>
    ${note}`;
}
