// @ts-check
import { hasRole } from './core/roles.js';
import { match, queryOf } from './core/router.js';
import { AuditPage } from './pages/AuditPage.js';
import { DashboardPage } from './pages/DashboardPage.js';
import { DocumentDetailPage } from './pages/DocumentDetailPage.js';
import { DocumentRegisterPage } from './pages/DocumentRegisterPage.js';
import { DocumentsPage } from './pages/DocumentsPage.js';
import { EntriesPage } from './pages/EntriesPage.js';
import { EntryCreatePage } from './pages/EntryCreatePage.js';
import { EntryDetailPage } from './pages/EntryDetailPage.js';
import { HealthPage } from './pages/HealthPage.js';
import { ModuleCreatePage } from './pages/ModuleCreatePage.js';
import { ProjectCreatePage } from './pages/ProjectCreatePage.js';
import { ProjectDetailPage } from './pages/ProjectDetailPage.js';
import { ProjectsPage } from './pages/ProjectsPage.js';
import { ProposalDetailPage } from './pages/ProposalDetailPage.js';
import { ProposalsPage } from './pages/ProposalsPage.js';
import { UserCreatePage } from './pages/UserCreatePage.js';
import { UserDetailPage } from './pages/UserDetailPage.js';
import { UsersPage } from './pages/UsersPage.js';
import { VerificationPage } from './pages/VerificationPage.js';

/**
 * @typedef {(props: { params: Record<string, string> }) => any} Page
 * @typedef {import('./core/roles.js').Role} Role
 * @typedef {import('./components/atoms/Icon.js').IconName} IconName
 * @typedef {{ pattern: string, label?: string, group?: string, icon?: IconName, page: Page, role: Role }} Route
 * @typedef {{ path: string, label: string, group?: string, icon?: IconName }} NavItem
 */

/**
 * The pages behind the session, each with the role it takes: a reviewer sees Entradas, Propuestas
 * and Verificación (ADR-018); the rest is the administrator's. Those with a label appear in the side
 * navigation, in this order, under their group (Inicio goes alone, on top). The first pattern that
 * matches wins: `/usuarios/nuevo` goes before `/usuarios/:user`, and the form does not accept «nuevo» as
 * a user name; `/entradas/nueva` goes before `/entradas/:id` (no entry ID is «nueva»).
 * @type {Route[]}
 */
export const ROUTES = [
  { pattern: '/', label: 'Inicio', icon: 'inicio', page: DashboardPage, role: 'admin' },
  { pattern: '/proyectos', label: 'Proyectos', group: 'Gestión', icon: 'proyectos', page: ProjectsPage, role: 'admin' },
  { pattern: '/proyectos/nuevo', page: ProjectCreatePage, role: 'admin' },
  { pattern: '/proyectos/:codigo', page: ProjectDetailPage, role: 'admin' },
  { pattern: '/proyectos/:codigo/modulos/nuevo', page: ModuleCreatePage, role: 'admin' },
  { pattern: '/documentos', label: 'Documentos', group: 'Gestión', icon: 'documentos', page: DocumentsPage, role: 'admin' },
  { pattern: '/documentos/nuevo', page: DocumentRegisterPage, role: 'admin' },
  { pattern: '/documentos/:id', page: DocumentDetailPage, role: 'admin' },
  { pattern: '/entradas', label: 'Entradas', group: 'Gestión', icon: 'entradas', page: EntriesPage, role: 'revisor' },
  { pattern: '/entradas/nueva', page: EntryCreatePage, role: 'revisor' },
  { pattern: '/entradas/:id', page: EntryDetailPage, role: 'revisor' },
  { pattern: '/propuestas', label: 'Propuestas', group: 'Revisión', icon: 'propuestas', page: ProposalsPage, role: 'revisor' },
  { pattern: '/propuestas/:id', page: ProposalDetailPage, role: 'revisor' },
  { pattern: '/verificacion', label: 'Verificación', group: 'Revisión', icon: 'verificacion', page: VerificationPage, role: 'revisor' },
  { pattern: '/usuarios', label: 'Usuarios', group: 'Sistema', icon: 'usuarios', page: UsersPage, role: 'admin' },
  { pattern: '/usuarios/nuevo', page: UserCreatePage, role: 'admin' },
  { pattern: '/usuarios/:user', page: UserDetailPage, role: 'admin' },
  { pattern: '/auditoria', label: 'Auditoría', group: 'Sistema', icon: 'auditoria', page: AuditPage, role: 'admin' },
  { pattern: '/salud', label: 'Salud', group: 'Sistema', icon: 'salud', page: HealthPage, role: 'admin' },
];

/**
 * The side navigation of a role: the labelled routes it reaches, in the order of the table.
 * @param {string} role
 * @returns {NavItem[]}
 */
export function navFor(role) {
  return ROUTES.flatMap((route) =>
    route.label && hasRole(role, route.role) ? [{ path: route.pattern, label: route.label, group: route.group, icon: route.icon }] : [],
  );
}

/**
 * The side navigation of a role in its groups, in the order of the table: a group the role reaches
 * nothing of does not appear. The items without a group (Inicio) go in one of their own, unnamed.
 * @param {string} role
 * @returns {Array<{ group?: string, items: NavItem[] }>}
 */
export function navGroups(role) {
  /** @type {Array<{ group?: string, items: NavItem[] }>} */
  const groups = [];
  for (const item of navFor(role)) {
    const last = groups.at(-1);
    if (last && last.group === item.group) last.items.push(item);
    else groups.push({ group: item.group, items: [item] });
  }
  return groups;
}

/**
 * Where a session starts: the administrator at Inicio, a reviewer at the proposals.
 * @param {string} role
 */
export function homeFor(role) {
  return hasRole(role, 'admin') ? '/' : '/propuestas';
}

/**
 * The page to go back to after signing in, when the previous session ended on its own (a 401) on it:
 * only for the same person (unknown when the saved token failed on reloading the tab) and while
 * their role still reaches it. Undefined otherwise: then the session starts at the home of the role.
 * @param {{ user: string, role: string }} user
 * @param {import('./core/state.js').SignIn | null} signIn
 * @returns {string | undefined}
 */
export function returnFor(user, signIn) {
  if (!signIn || (signIn.user !== undefined && signIn.user !== user.user)) return undefined;
  return resolveRoute(signIn.returnTo, user.role) ? signIn.returnTo : undefined;
}

/**
 * The page of `path` and its parameters, or undefined if no route matches or the role does not reach
 * it. The values of the query (`?proyecto=ERP`) come in the parameters too; those of the path win.
 * @param {string} path
 * @param {string} role
 * @returns {{ page: Page, params: Record<string, string> } | undefined}
 */
export function resolveRoute(path, role) {
  for (const route of ROUTES) {
    const params = match(route.pattern, path);
    if (params) return hasRole(role, route.role) ? { page: route.page, params: { ...queryOf(path), ...params } } : undefined;
  }
  return undefined;
}
