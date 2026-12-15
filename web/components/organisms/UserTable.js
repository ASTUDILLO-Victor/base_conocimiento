// @ts-check
import { accountRoleLabel, formatDate, projectsLabel } from '../../core/format.js';
import { html } from '../../core/html.js';
import { kitLabel } from '../../core/kit.js';
import { Link } from '../atoms/Link.js';
import { UserStatus } from '../molecules/UserStatus.js';
import { DataTable } from './DataTable.js';

/** @typedef {import('../../core/types.js').PanelUser & { kitUsage?: import('../../core/kit.js').KitUser }} UserRow */

/** @type {Array<import('./DataTable.js').Column<UserRow>>} */
const COLUMNS = [
  { key: 'user', label: 'Usuario', nowrap: true, render: (user) => html`<${Link} to=${`/usuarios/${user.user}`}>${user.user}<//>` },
  { key: 'name', label: 'Nombre', render: (user) => user.name },
  { key: 'role', label: 'Rol', nowrap: true, render: (user) => accountRoleLabel(user) },
  { key: 'projects', label: 'Proyectos', render: (user) => projectsLabel(user.projects) },
  { key: 'expires', label: 'Vence', nowrap: true, render: (user) => formatDate(user.expires) },
  { key: 'status', label: 'Estado', nowrap: true, render: (user) => html`<${UserStatus} user=${user} />` },
];

/**
 * The kit of Claude Code of each person (SC-2026-033): which version, when they last used the base by MCP
 * and how much knowledge they wrote in the last 30 days.
 * @param {string} current the server's kit
 * @returns {Array<import('./DataTable.js').Column<UserRow>>}
 */
function kitColumns(current) {
  return [
    { key: 'kit', label: 'Kit', nowrap: true, render: (user) => kitLabel(user.kitUsage, current) },
    {
      key: 'actividad',
      label: 'Última actividad',
      nowrap: true,
      render: (user) => (user.kitUsage?.ultima_actividad ? formatDate(user.kitUsage.ultima_actividad) : '—'),
    },
    { key: 'entradas', label: 'Entradas (30 días)', numeric: true, render: (user) => String(user.kitUsage?.entradas_30d ?? 0) },
  ];
}

/** @param {{ users: UserRow[], kitVersion?: string }} props */
export function UserTable({ users, kitVersion }) {
  const columns = kitVersion ? [...COLUMNS.slice(0, -1), ...kitColumns(kitVersion), ...COLUMNS.slice(-1)] : COLUMNS;
  return html`<${DataTable} caption="Usuarios" columns=${columns} rows=${users} rowKey=${(/** @type {UserRow} */ user) => user.user} empty="No hay usuarios que mostrar." />`;
}
