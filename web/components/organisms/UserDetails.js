// @ts-check
import { formatDateTime, projectsLabel, roleLabel } from '../../core/format.js';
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
    note = html`<p class="kb-muted">
      Este usuario está revocado y su token no funciona; su ficha en el vault queda archivada y sigue como autora de lo que escribió. Para darle
      acceso otra vez, <${Link} to="/usuarios/nuevo">créelo de nuevo<//> con el mismo usuario: recibe un token nuevo y la ficha vuelve a estar vigente.
    </p>`;
  } else if (self) {
    note = html`<p class="kb-muted">Es su propio usuario: no puede revocarlo ni quitarse el rol de administrador. Si renueva el token, el panel sigue con el nuevo.</p>`;
  }
  return html`<div class="kb-card">
      <${KeyValueList}
        items=${[
          { label: 'Usuario', value: html`<code>${user.user}</code>` },
          { label: 'Nombre', value: user.name },
          { label: 'Correo', value: user.email },
          { label: 'Rol', value: roleLabel(user.role) },
          { label: 'Proyectos', value: projectsLabel(user.projects) },
          { label: 'Creado', value: formatDateTime(user.created) },
          { label: 'El token vence', value: html`${formatDateTime(user.expires)} <${UserStatus} user=${user} />` },
          { label: 'Ficha en el vault', value: html`<${EntryRef} id=${`USR-${user.user}`} />` },
        ]}
      />
    </div>
    ${note}`;
}
