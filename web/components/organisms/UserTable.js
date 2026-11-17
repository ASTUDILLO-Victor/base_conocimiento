// @ts-check
import { accountRoleLabel, formatDate, projectsLabel } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Link } from '../atoms/Link.js';
import { UserStatus } from '../molecules/UserStatus.js';
import { DataTable } from './DataTable.js';

/** @typedef {import('../../core/types.js').PanelUser} PanelUser */

/** @type {Array<import('./DataTable.js').Column<PanelUser>>} */
const COLUMNS = [
  { key: 'user', label: 'Usuario', nowrap: true, render: (user) => html`<${Link} to=${`/usuarios/${user.user}`}>${user.user}<//>` },
  { key: 'name', label: 'Nombre', render: (user) => user.name },
  { key: 'role', label: 'Rol', nowrap: true, render: (user) => accountRoleLabel(user) },
  { key: 'projects', label: 'Proyectos', render: (user) => projectsLabel(user.projects) },
  { key: 'expires', label: 'Vence', nowrap: true, render: (user) => formatDate(user.expires) },
  { key: 'status', label: 'Estado', nowrap: true, render: (user) => html`<${UserStatus} user=${user} />` },
];

/** @param {{ users: PanelUser[] }} props */
export function UserTable({ users }) {
  return html`<${DataTable} caption="Usuarios" columns=${COLUMNS} rows=${users} rowKey=${(/** @type {PanelUser} */ user) => user.user} empty="No hay usuarios que mostrar." />`;
}
