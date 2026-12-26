// @ts-check
import { hasRole } from './core/roles.js';
import { match, queryOf } from './core/router.js';
import { AccountPage } from './pages/AccountPage.js';
import { AuditPage } from './pages/AuditPage.js';
import { DashboardPage } from './pages/DashboardPage.js';
import { DocumentDetailPage } from './pages/DocumentDetailPage.js';
import { DocumentRegisterPage } from './pages/DocumentRegisterPage.js';
import { DocumentsPage } from './pages/DocumentsPage.js';
import { EntriesPage } from './pages/EntriesPage.js';
import { DeletedEntriesPage } from './pages/DeletedEntriesPage.js';
import { EntryCreatePage } from './pages/EntryCreatePage.js';
import { EntryDetailPage } from './pages/EntryDetailPage.js';
import { GraphsPage } from './pages/GraphsPage.js';
import { HealthPage } from './pages/HealthPage.js';
import { IndicatorsPage } from './pages/IndicatorsPage.js';
import { MonthReportPage } from './pages/MonthReportPage.js';
import { ModuleCreatePage } from './pages/ModuleCreatePage.js';
import { ProjectCreatePage } from './pages/ProjectCreatePage.js';
import { ProjectDetailPage } from './pages/ProjectDetailPage.js';
import { ProjectsPage } from './pages/ProjectsPage.js';
import { ProposalDetailPage } from './pages/ProposalDetailPage.js';
import { ProposalsPage } from './pages/ProposalsPage.js';
import { ServerPage } from './pages/ServerPage.js';
import { UserCreatePage } from './pages/UserCreatePage.js';
import { UserDetailPage } from './pages/UserDetailPage.js';
import { UsersPage } from './pages/UsersPage.js';
import { AskPage } from './pages/AskPage.js';
import { ExpiriesPage } from './pages/ExpiriesPage.js';
import { IntegrationsPage } from './pages/IntegrationsPage.js';
import { RequestsPage } from './pages/RequestsPage.js';
import { TrackingPage } from './pages/TrackingPage.js';
import { VerificationPage } from './pages/VerificationPage.js';
import { NoticesPage } from './pages/NoticesPage.js';
import { MyDayPage } from './pages/MyDayPage.js';
import { ConsultEntryPage } from './pages/ConsultEntryPage.js';
import { ConsultPage } from './pages/ConsultPage.js';

/**
 * @typedef {(props: { params: Record<string, string> }) => any} Page
 * @typedef {import('./core/roles.js').Role} Role
 * @typedef {import('./components/atoms/Icon.js').IconName} IconName
 * @typedef {{ pattern: string, label?: string, group?: string, icon?: IconName, crumb?: string, page: Page, role: Role, server?: boolean }} Route
 * @typedef {{ path: string, label: string, group?: string, icon?: IconName }} NavItem
 */

/**
 * The pages behind the session, each with the role it takes: a reviewer sees Entradas, Propuestas
 * and Verificación (ADR-018), and Grafos to read (SC-2026-006); the rest is the administrator's. Those with a label appear in the side
 * navigation, in this order, under their group (Inicio goes alone, on top). The first pattern that
 * matches wins: `/usuarios/nuevo` goes before `/usuarios/:user`, and the form does not accept «nuevo» as
 * a user name; `/entradas/nueva` goes before `/entradas/:id` (no entry ID is «nueva»). `crumb` names a page
 * without a label in the trail of the page header: a text, or `:param` for the value of that parameter.
 * @type {Route[]}
 */
export const ROUTES = [
  { pattern: '/', label: 'Inicio', icon: 'inicio', page: DashboardPage, role: 'admin' },
  // What is assigned to each person, what came back and what it proposed (SC-2026-052): every role.
  { pattern: '/mi-dia', label: 'Mi día', icon: 'reloj', page: MyDayPage, role: 'lector' },
  // Reading the base in the panel (SC-2026-053): every role, nothing that edits.
  { pattern: '/consulta', label: 'Consulta', icon: 'buscar', page: ConsultPage, role: 'lector' },
  { pattern: '/consulta/:id', crumb: ':id', page: ConsultEntryPage, role: 'lector' },
  // «Preguntar a la base» and the requests of knowledge (SC-2026-058): every role asks and asks for a topic.
  { pattern: '/preguntar', label: 'Preguntar', icon: 'idea', page: AskPage, role: 'lector' },
  { pattern: '/solicitudes', label: 'Solicitudes', icon: 'campana', page: RequestsPage, role: 'lector' },
  { pattern: '/proyectos', label: 'Proyectos', group: 'Gestión', icon: 'proyectos', page: ProjectsPage, role: 'admin' },
  { pattern: '/proyectos/nuevo', crumb: 'Nuevo proyecto', page: ProjectCreatePage, role: 'admin' },
  // A reviewer reads a project, to describe the tables of its map (SC-2026-030); the list and the rest stay the administrator's.
  { pattern: '/proyectos/:codigo', crumb: ':codigo', page: ProjectDetailPage, role: 'revisor' },
  { pattern: '/proyectos/:codigo/modulos/nuevo', crumb: 'Nuevo módulo', page: ModuleCreatePage, role: 'admin' },
  { pattern: '/documentos', label: 'Documentos', group: 'Gestión', icon: 'documentos', page: DocumentsPage, role: 'admin' },
  { pattern: '/documentos/nuevo', crumb: 'Registrar documento', page: DocumentRegisterPage, role: 'admin' },
  // A reviewer downloads the documents of its projects, the versions too (SC-2026-029); the list and the rest stay the administrator's.
  { pattern: '/documentos/:id', crumb: ':id', page: DocumentDetailPage, role: 'revisor' },
  { pattern: '/entradas', label: 'Entradas', group: 'Gestión', icon: 'entradas', page: EntriesPage, role: 'revisor' },
  { pattern: '/entradas/nueva', crumb: 'Nueva entrada', page: EntryCreatePage, role: 'revisor' },
  { pattern: '/entradas/eliminadas', crumb: 'Eliminadas', page: DeletedEntriesPage, role: 'revisor' },
  { pattern: '/entradas/:id', crumb: ':id', page: EntryDetailPage, role: 'revisor' },
  { pattern: '/propuestas', label: 'Propuestas', group: 'Revisión', icon: 'propuestas', page: ProposalsPage, role: 'revisor' },
  { pattern: '/propuestas/:id', crumb: ':id', page: ProposalDetailPage, role: 'revisor' },
  { pattern: '/verificacion', label: 'Verificación', group: 'Revisión', icon: 'verificacion', page: VerificationPage, role: 'revisor' },
  // What each person has open in the cycle (SC-2026-045).
  { pattern: '/seguimiento', label: 'Seguimiento', group: 'Revisión', icon: 'usuarios', page: TrackingPage, role: 'revisor' },
  { pattern: '/usuarios', label: 'Usuarios', group: 'Sistema', icon: 'usuarios', page: UsersPage, role: 'admin' },
  { pattern: '/usuarios/nuevo', crumb: 'Nuevo usuario', page: UserCreatePage, role: 'admin' },
  { pattern: '/usuarios/:user', crumb: ':user', page: UserDetailPage, role: 'admin' },
  { pattern: '/auditoria', label: 'Auditoría', group: 'Sistema', icon: 'auditoria', page: AuditPage, role: 'admin', server: true },
  { pattern: '/salud', label: 'Salud', group: 'Sistema', icon: 'salud', page: HealthPage, role: 'admin', server: true },
  { pattern: '/grafos', label: 'Grafos', group: 'Sistema', icon: 'grafos', page: GraphsPage, role: 'revisor' },
  // Whether the base is used and whether what it gives serves (SC-2026-034); the month's report, the administrator's.
  { pattern: '/indicadores', label: 'Indicadores', group: 'Sistema', icon: 'indicadores', page: IndicatorsPage, role: 'revisor' },
  { pattern: '/indicadores/informe', crumb: 'Informe del mes', page: MonthReportPage, role: 'admin' },
  // How the server runs, «Reiniciar» and the secrets it starts with (SC-2026-023): the administrator's.
  { pattern: '/servidor', label: 'Servidor', group: 'Sistema', icon: 'servidor', page: ServerPage, role: 'admin', server: true },
  // What expires, in one list (SC-2026-057).
  { pattern: '/vencimientos', label: 'Vencimientos', group: 'Sistema', icon: 'reloj', page: ExpiriesPage, role: 'admin', server: true },
  // The merges without an owner (SC-2026-060), from Salud.
  { pattern: '/integraciones', crumb: 'Integraciones sin entrada', page: IntegrationsPage, role: 'admin', server: true },
  // Every role: a contributor or a reader reaches only their account, to download the kit (SC-2026-033).
  { pattern: '/cuenta', crumb: 'Mi cuenta', page: AccountPage, role: 'lector' },
  // Each person's notices (SC-2026-051), every role, from the bell of the top bar.
  { pattern: '/avisos', crumb: 'Avisos', page: NoticesPage, role: 'lector' },
];

/**
 * Whether the role reaches the route. The pages of the whole server (`server`: Auditoría, Salud, Servidor) are for an
 * administrator of every project (SC-2026-041); `wholeServer` is false for one of some projects.
 * @param {Route} route
 * @param {string} role
 * @param {boolean} wholeServer
 */
function reaches(route, role, wholeServer) {
  return hasRole(role, route.role) && (wholeServer || !route.server);
}

/**
 * The side navigation of a role: the labelled routes it reaches, in the order of the table.
 * @param {string} role
 * @param {boolean} [wholeServer] False for an administrator of some projects: the pages of the server are left out.
 * @returns {NavItem[]}
 */
export function navFor(role, wholeServer = true) {
  return ROUTES.flatMap((route) =>
    route.label && reaches(route, role, wholeServer) ? [{ path: route.pattern, label: route.label, group: route.group, icon: route.icon }] : [],
  );
}

/**
 * The side navigation of a role in its groups, in the order of the table: a group the role reaches
 * nothing of does not appear. The items without a group (Inicio) go in one of their own, unnamed.
 * @param {string} role
 * @param {boolean} [wholeServer]
 * @returns {Array<{ group?: string, items: NavItem[] }>}
 */
export function navGroups(role, wholeServer = true) {
  /** @type {Array<{ group?: string, items: NavItem[] }>} */
  const groups = [];
  for (const item of navFor(role, wholeServer)) {
    const last = groups.at(-1);
    if (last && last.group === item.group) last.items.push(item);
    else groups.push({ group: item.group, items: [item] });
  }
  return groups;
}

/** The forms the «+ Crear» button of the shell opens, by their address. */
const CREATES = {
  '/entradas/nueva': 'Nueva entrada',
  '/documentos/nuevo': 'Registrar documento',
  '/proyectos/nuevo': 'Nuevo proyecto',
  '/usuarios/nuevo': 'Nuevo usuario',
};

/**
 * What a role can create from the «+ Crear» button: the forms of `CREATES` it reaches.
 * @param {string} role
 * @param {boolean} [wholeServer]
 * @returns {Array<{ path: string, label: string }>}
 */
export function createsFor(role, wholeServer = true) {
  return Object.entries(CREATES).flatMap(([path, label]) => (resolveRoute(path, role, wholeServer) ? [{ path, label }] : []));
}

/**
 * The trail of the page at `path` for a role: Inicio (when the role reaches it), the group, the section
 * and each page under it down to this one, which goes last and without a link. Each part of the address
 * adds its route: a section its label, a page of one item its parameter (the code, the ID, the user), a
 * form its name. Inicio has no trail, nor has an address the role does not reach.
 * @param {string} path
 * @param {string} role
 * @param {boolean} [wholeServer]
 * @returns {Array<{ label: string, to?: string }>}
 */
export function breadcrumbsFor(path, role, wholeServer = true) {
  const page = path.split('?')[0] ?? path;
  if (page === '/' || !resolveRoute(page, role, wholeServer)) return [];
  const segments = page.split('/').filter(Boolean);
  /** @type {Array<{ label: string, to?: string }>} */
  const trail = resolveRoute('/', role) ? [{ label: 'Inicio', to: '/' }] : [];
  segments.forEach((_, index) => {
    const prefix = `/${segments.slice(0, index + 1).join('/')}`;
    const route = ROUTES.find((candidate) => match(candidate.pattern, prefix));
    const name = route?.label ?? route?.crumb;
    if (!route || !name) return;
    if (index === 0 && route.group) trail.push({ label: route.group });
    const label = name.startsWith(':') ? (match(route.pattern, prefix)?.[name.slice(1)] ?? name) : name;
    trail.push({ label, to: prefix });
  });
  const current = trail.at(-1);
  return current ? [...trail.slice(0, -1), { label: current.label }] : trail;
}

/**
 * Where a session starts: the administrator at Inicio, a reviewer at the proposals, a contributor or a
 * reader at their account, the only page they reach (SC-2026-033).
 * @param {string} role
 */
export function homeFor(role) {
  if (hasRole(role, 'admin')) return '/';
  return hasRole(role, 'revisor') ? '/propuestas' : '/cuenta';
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

/** A part of an address, decoded; as it came when its escape is broken. @param {string} part */
function safeDecode(part) {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
}

/**
 * The page of `path` and its parameters, or undefined if no route matches or the role does not reach
 * it. The values of the query (`?proyecto=ERP`) come in the parameters too; those of the path win.
 * @param {string} path
 * @param {string} role
 * @param {boolean} [wholeServer] False for an administrator of some projects: a page of the server is not found.
 * @returns {{ page: Page, params: Record<string, string> } | undefined}
 */
export function resolveRoute(path, role, wholeServer = true) {
  // A link to an entry, for whoever does not reach Entradas, opens it in «Consulta» (SC-2026-053).
  const entry = /^\/entradas\/(?!nueva$|eliminadas$)([^/?]+)$/.exec(path.split('?')[0] ?? path);
  if (entry && !hasRole(role, 'revisor')) return { page: ConsultEntryPage, params: { id: safeDecode(entry[1] ?? '') } };
  for (const route of ROUTES) {
    const params = match(route.pattern, path);
    if (params) return reaches(route, role, wholeServer) ? { page: route.page, params: { ...queryOf(path), ...params } } : undefined;
  }
  return undefined;
}
