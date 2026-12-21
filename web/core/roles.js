// @ts-check

/**
 * The roles as the server orders them (`src/access/roles.ts`): each one includes the ones before it,
 * so an administrator is also a reviewer. The server has the last word on every request; the panel
 * only chooses what to show (ADR-018).
 */
export const ROLE_LEVEL = /** @type {const} */ ({ lector: 0, contribuidor: 1, revisor: 2, admin: 3 });

/** @typedef {keyof typeof ROLE_LEVEL} Role */

/**
 * Whether `role` reaches `minimum`. A role the panel does not know reaches nothing.
 * @param {string} role
 * @param {Role} minimum
 */
export function hasRole(role, minimum) {
  const level = ROLE_LEVEL[/** @type {Role} */ (role)];
  return level !== undefined && level >= ROLE_LEVEL[minimum];
}

/**
 * Whether the user administers the whole server: an administrator of every project (SC-2026-041). One of some projects
 * administers those, not the audit, Salud nor the server.
 * @param {{ role: string, projects?: readonly string[] } | null | undefined} user
 */
export function administersServer(user) {
  return Boolean(user && hasRole(user.role, 'admin') && user.projects?.includes('*'));
}
