import type { Actor } from '../access/roles.ts';
import type { GraphConfig } from '../graph/config.ts';

/**
 * Who the server acts as for the builder it runs itself (SC-2026-010): `constructor-grafos`, a service account of
 * contributor role, over the projects with an active repository in the graphs' configuration, which only the
 * administrator chooses. It has no token: only this module makes it, and only for requests that came through the
 * channel of the builder's process; an actor made anywhere else is never taken for it.
 */

export const BUILDER_USER = 'constructor-grafos';
export const BUILDER_CLIENT = 'constructor';

const managed = new WeakSet<Actor>();

export function managedBuilderActor(config: GraphConfig): Actor {
  const projects = new Set(
    Object.entries(config.proyectos)
      .filter(([, project]) => Object.values(project.repos).some((repo) => repo.activo))
      .map(([code]) => code),
  );
  const actor: Actor = {
    user: BUILDER_USER,
    name: 'Constructor de grafos',
    email: 'constructor@localhost',
    role: 'contribuidor',
    projects,
    authenticated: true,
    client: BUILDER_CLIENT,
    agent: false,
    service: true,
  };
  managed.add(actor);
  return actor;
}

/** True only for the actor of the builder the server runs. */
export function isManagedBuilder(actor: Actor): boolean {
  return managed.has(actor);
}
