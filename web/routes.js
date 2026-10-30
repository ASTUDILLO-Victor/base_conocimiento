// @ts-check
import { match, queryOf } from './core/router.js';
import { AuditPage } from './pages/AuditPage.js';
import { DashboardPage } from './pages/DashboardPage.js';
import { DocumentDetailPage } from './pages/DocumentDetailPage.js';
import { DocumentRegisterPage } from './pages/DocumentRegisterPage.js';
import { DocumentsPage } from './pages/DocumentsPage.js';
import { EntriesPage } from './pages/EntriesPage.js';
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
  { pattern: '/proyectos', label: 'Proyectos', page: ProjectsPage },
  { pattern: '/proyectos/nuevo', page: ProjectCreatePage },
  { pattern: '/proyectos/:codigo', page: ProjectDetailPage },
  { pattern: '/proyectos/:codigo/modulos/nuevo', page: ModuleCreatePage },
  { pattern: '/documentos', label: 'Documentos', page: DocumentsPage },
  { pattern: '/documentos/nuevo', page: DocumentRegisterPage },
  { pattern: '/documentos/:id', page: DocumentDetailPage },
  { pattern: '/entradas', label: 'Entradas', page: EntriesPage },
  { pattern: '/entradas/:id', page: EntryDetailPage },
  { pattern: '/propuestas', label: 'Propuestas', page: ProposalsPage },
  { pattern: '/propuestas/:id', page: ProposalDetailPage },
  { pattern: '/verificacion', label: 'Verificación', page: VerificationPage },
  { pattern: '/usuarios', label: 'Usuarios', page: UsersPage },
  { pattern: '/usuarios/nuevo', page: UserCreatePage },
  { pattern: '/usuarios/:user', page: UserDetailPage },
  { pattern: '/auditoria', label: 'Auditoría', page: AuditPage },
  { pattern: '/salud', label: 'Salud', page: HealthPage },
];

/**
 * The page of `path` and its parameters, or undefined if no route matches. The values of the query
 * (`?proyecto=ERP`) come in the parameters too; those of the path win.
 * @param {string} path
 * @returns {{ page: Page, params: Record<string, string> } | undefined}
 */
export function resolveRoute(path) {
  for (const route of ROUTES) {
    const params = match(route.pattern, path);
    if (params) return { page: route.page, params: { ...queryOf(path), ...params } };
  }
  return undefined;
}
