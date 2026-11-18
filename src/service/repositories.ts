import { canAccessProject, type Actor } from '../access/roles.ts';
import type { Entry } from '../knowledge/types.ts';
import type { ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { repositoriesOf } from './summaries.ts';

/** The repository a writer works in, matched against a project's card (ADR-016). */

export function normalizeRepoUrl(url: string): string {
  return url
    .trim()
    .toLowerCase()
    .replace(/^[a-z+]+:\/\//, '')
    .replace(/^[^@/]+@/, '')
    .replace(/\/+$/, '')
    .replace(/\.git$/, '')
    .replace(/^([^/:]+):\d+\//, '$1/')
    .replace(':', '/');
}

/** The repository's own name, the last part of its URL in lower case: `…/backend/gateway.git` → `gateway`. */
export function repositoryName(url: string): string {
  return normalizeRepoUrl(url).split('/').pop() ?? '';
}

/** The URL as it can be shown back: without the user or token an https clone may carry. */
export function shownRepoUrl(url: string): string {
  return url.trim().replace(/^([a-z+]+:\/\/)[^@/]+@/i, '$1');
}

/**
 * The projects the actor can see whose card lists the repository, written in any of the forms git
 * prints it (https or ssh, with or without .git or a port). A repository no card lists is an error:
 * an administrator has to add it to its project's card.
 */
export function visibleOwnersOf(ctx: ServiceContext, actor: Actor, repository: string): Entry[] {
  const wanted = normalizeRepoUrl(repository);
  const owners = ctx.deps.index.list({ types: ['proyecto'] }).filter((project) => repositoriesOf(project).some((repo) => normalizeRepoUrl(repo) === wanted));
  if (owners.length === 0) {
    throw new KbError('NOT_FOUND', `Ningún proyecto declara el repositorio ${shownRepoUrl(repository)}`, undefined, 'registrar_repositorio');
  }
  return owners.filter((project) => canAccessProject(actor, project.projectCode!));
}

/**
 * Knowledge written from a repository goes to that repository's project. A project code is easy to get
 * wrong when repositories have similar names; the repository the writer works in is not. The error
 * names only the projects the actor can see.
 */
export function assertRepositoryOf(ctx: ServiceContext, actor: Actor, project: Entry, repository: string): void {
  const owners = visibleOwnersOf(ctx, actor, repository);
  if (owners.some((owner) => owner.id === project.id)) return;
  const shown = shownRepoUrl(repository);
  if (owners.length === 0) {
    throw new KbError('WRONG_PROJECT', `El repositorio ${shown} no es del proyecto ${project.projectCode}`, { proyectos: [] }, 'pedir_acceso');
  }
  const codes = owners.map((owner) => owner.projectCode!);
  throw new KbError(
    'WRONG_PROJECT',
    `El repositorio ${shown} es del proyecto ${codes.join(' o ')}, no de ${project.projectCode}`,
    { proyectos: codes },
    'usar_proyecto_del_repositorio',
  );
}
