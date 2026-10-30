// @ts-check
import { match } from './core/router.js';
import { AuditPage } from './pages/AuditPage.js';
import { DashboardPage } from './pages/DashboardPage.js';
import { HealthPage } from './pages/HealthPage.js';
import { UserCreatePage } from './pages/UserCreatePage.js';
import { UserDetailPage } from './pages/UserDetailPage.js';
import { UsersPage } from './pages/UsersPage.js';

/**
 * @typedef {(props: { params: Record<string, string> }) => any} Page
 * @typedef {{ pattern: string, label?: string, page: Page }} Route
 */

/**
 * The pages behind the session. Those with a label appear in the side navigation, in this order. The
 * first pattern that matches wins: `/usuarios/nuevo` goes before `/usuarios/:user`, and the form does
 * not accept «nuevo» as a user name.
 * @type {Route[]}
 */
export const ROUTES = [
  { pattern: '/', label: 'Inicio', page: DashboardPage },
  { pattern: '/usuarios', label: 'Usuarios', page: UsersPage },
  { pattern: '/usuarios/nuevo', page: UserCreatePage },
  { pattern: '/usuarios/:user', page: UserDetailPage },
  { pattern: '/auditoria', label: 'Auditoría', page: AuditPage },
  { pattern: '/salud', label: 'Salud', page: HealthPage },
];

/**
 * The page of `path` and its parameters, or undefined if no route matches.
 * @param {string} path
 * @returns {{ page: Page, params: Record<string, string> } | undefined}
 */
export function resolveRoute(path) {
  for (const route of ROUTES) {
    const params = match(route.pattern, path);
    if (params) return { page: route.page, params };
  }
  return undefined;
}
