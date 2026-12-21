import type { Actor } from '../access/roles.ts';
import type { PublicUser } from '../access/users.ts';
import { now, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';

/**
 * The operations of high risk (SC-2026-016): a temporary password, a link to set one and removing another's second
 * factor; creating or promoting a reviewer or an administrator and renewing another's token; the GitLab credentials of
 * the graphs. They ask for a recent confirmation of the session, and an administrator limited to some projects does
 * them only on users within its own.
 */

/** How long a confirmation with the second factor lets a session do what is of high risk. */
export const CONFIRMATION_MINUTES = 5;

/**
 * An operation of high risk needs a panel session confirmed with the second factor within the last
 * `CONFIRMATION_MINUTES`; true when it had one, so its audit line says so. Only in the panel and with the accounts in
 * the database: without them nobody has a second factor, and whoever runs the CLI on the server already holds the machine.
 */
export function requireConfirmation(ctx: ServiceContext, actor: Actor): boolean {
  if (!ctx.deps.accounts || actor.client !== 'panel') return false;
  const until = actor.session === undefined ? undefined : ctx.confirmations.get(actor.session);
  if (until !== undefined && until > now(ctx).getTime()) return true;
  throw new KbError(
    'CONFIRMATION_REQUIRED',
    `Esta operación es de alto riesgo: confirme su sesión con el código de su segundo factor (vale ${CONFIRMATION_MINUTES} minutos)`,
    undefined,
    'confirmar',
  );
}

/**
 * An administrator limited to some projects manages only users within them, and never gives every project:
 * otherwise it could hand itself, or anyone, what it does not have.
 */
export function requireWithinScope(actor: Actor, projects: readonly string[]): void {
  if (actor.projects === 'all') return;
  if (projects.includes('*')) throw new KbError('FORBIDDEN', 'Un administrador de algunos proyectos no da acceso a todos');
  const own = actor.projects;
  const outside = projects.filter((code) => !own.has(code));
  if (outside.length) throw new KbError('FORBIDDEN', `Un administrador de algunos proyectos da solo los suyos: ${outside.join(', ')} no es de los suyos`);
}

/** The user whose account an administrator acts on is within its projects. */
export function requireManageable(actor: Actor, usuario: PublicUser): void {
  requireWithinScope(actor, usuario.projects);
}

/** Whether the administrator manages the user: what the list of users shows to one limited to some projects (SC-2026-041). */
export function isManageable(actor: Actor, usuario: Pick<PublicUser, 'projects'>): boolean {
  if (actor.projects === 'all') return true;
  const own = actor.projects;
  return usuario.projects.every((code) => code !== '*' && own.has(code));
}
