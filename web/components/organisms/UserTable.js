// @ts-check
import { Avatar } from '../atoms/Avatar.js';
import { RowTitle } from '../molecules/RowTitle.js';
import { UserStatus } from '../molecules/UserStatus.js';
import { DataTable } from './DataTable.js';
import { accountRoleLabel, formatDate, projectsLabel } from '../../core/format.js';
import { html } from '../../core/html.js';
import { kitLabel } from '../../core/kit.js';

/** @typedef {import('../../core/types.js').PanelUser & { kitUsage?: import('../../core/kit.js').KitUser }} UserRow */

/** @type {Array<import('./DataTable.js').Column<UserRow>>} */
const COLUMNS = [
  {
    key: 'user',
    label: 'Usuario',
    sort: (user) => user.name,
    render: (user) =>
      html`<${RowTitle} to=${`/usuarios/${user.user}`} title=${user.name} id=${user.user} mark=${html`<${Avatar} name=${user.name} user=${user.user} />`} />`,
  },
  // The area and the position of a person (SC-2026-049).
  {
    key: 'area',
    label: 'Área',
    sort: (user) => user.datos?.area ?? '',
    render: (user) => html`${user.datos?.area || '—'}${user.datos?.cargo ? html`<span class="block text-nota text-tenue">${user.datos.cargo}</span>` : null}`,
  },
  { key: 'role', label: 'Rol', sort: (user) => accountRoleLabel(user), render: (user) => accountRoleLabel(user) },
  { key: 'status', label: 'Estado', nowrap: true, render: (user) => html`<${UserStatus} user=${user} />` },
  {
    key: 'projects',
    label: 'Proyectos',
    nowrap: true,
    render: (user) =>
      user.projects.length > 2
        ? html`${user.projects.slice(0, 2).join(', ')}<span class="block text-nota text-tenue">y ${user.projects.length - 2} más</span>`
        : projectsLabel(user.projects),
  },
  { key: 'expires', label: 'Vence', nowrap: true, sort: (user) => user.expires, render: (user) => formatDate(user.expires) },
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
      sort: (user) => user.kitUsage?.ultima_actividad ?? '',
      render: (user) => (user.kitUsage?.ultima_actividad ? formatDate(user.kitUsage.ultima_actividad) : '—'),
    },
    {
      key: 'entradas',
      label: 'Entradas, 30 días',
      numeric: true,
      sort: (user) => user.kitUsage?.entradas_30d ?? 0,
      render: (user) => String(user.kitUsage?.entradas_30d ?? 0),
    },
  ];
}

/**
 * The people with access, 25 a page, by name: with their kit when the server has one to compare with.
 * @param {{ users: UserRow[], kitVersion?: string }} props
 */
export function UserTable({ users, kitVersion }) {
  const columns = kitVersion ? [...COLUMNS, ...kitColumns(kitVersion)] : COLUMNS;
  return html`<${DataTable} caption="Usuarios" columns=${columns} rows=${users} rowKey=${(/** @type {UserRow} */ user) => user.user} pageSize=${25} start=${{ key: 'user' }} empty="Ningún usuario coincide con esos filtros." />`;
}
