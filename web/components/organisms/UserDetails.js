// @ts-check
import { accountRoleLabel, formatDateTime, projectsLabel } from '../../core/format.js';
import { html } from '../../core/html.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { Heading } from '../atoms/Heading.js';
import { NewMark } from '../atoms/NewMark.js';
import { Link } from '../atoms/Link.js';
import { KeyValueList } from '../molecules/KeyValueList.js';
import { UserStatus } from '../molecules/UserStatus.js';

/** @typedef {import('../../core/types.js').PanelUser} PanelUser */

/**
 * The data of a user and what can be done with it: a revoked one comes back by creating it again; the
 * administrator's own user cannot be revoked nor lose its role. Beside its access, a person (not a service
 * account) has «La persona»: what SC-2026-049 adds, which the server does not keep yet.
 * @param {{ user: PanelUser, self: boolean }} props
 */
export function UserDetails({ user, self }) {
  let note = null;
  if (!user.active) {
    note = html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Este usuario está revocado y su token no funciona; su ficha en el vault queda archivada y sigue como autora de lo que escribió. Para darle
      acceso otra vez, <${Link} to="/usuarios/nuevo">créelo de nuevo<//> con el mismo usuario: recibe un token nuevo y la ficha vuelve a estar vigente.
    </p>`;
  } else if (user.service) {
    note = html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Es una cuenta de servicio: la usa un script o la integración continua, entra solo con su token y no tiene contraseña ni segundo factor.</p>`;
  } else if (self) {
    note = html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Es su propio usuario: no puede revocarlo ni quitarse el rol de administrador. Si renueva el token, el panel sigue con el nuevo.</p>`;
  }
  const person = user.service
    ? null
    : html`<div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${Heading} level=${2}>La persona<${NewMark} /><//>
        <${KeyValueList}
          items=${[
            { label: 'Cargo', value: '—' },
            { label: 'Área', value: '—' },
            { label: 'Teléfono', value: '—' },
            { label: 'Responde por su acceso', value: '—' },
            { label: 'Vínculo', value: '—' },
            { label: 'Solicitud', value: '—' },
          ]}
        />
      </div>`;
  return html`<div class="group/grid grid items-start gap-4 [grid-template-columns:repeat(auto-fit,_minmax(min(19rem,_100%),_1fr))]">
      <div class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${Heading} level=${2}>Su acceso<//>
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
      ${person}
    </div>
    ${note}`;
}
