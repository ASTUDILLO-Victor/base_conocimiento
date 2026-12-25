// @ts-check
import { useApi } from './useApi.js';

/**
 * @typedef {import('../core/types.js').PanelConfig} PanelConfig
 * @typedef {import('../core/types.js').ProjectSummary} ProjectSummary
 * @typedef {import('../core/types.js').PanelUser} PanelUser
 */

/**
 * What the user form needs from the server: the roles and the projects to choose from. With `active`
 * false nothing is asked (the page is not showing the form). With `people`, also the users, whose access a new
 * person may copy (SC-2026-042); without them the form only lacks that shortcut, so their failure stops nothing.
 * @param {boolean} [active]
 * @param {{ people?: boolean }} [options]
 */
export function useUserFormData(active = true, { people = false } = {}) {
  /** @type {import('./useApi.js').ApiState<PanelConfig>} */
  const config = useApi(active ? '/config' : null);
  /** @type {import('./useApi.js').ApiState<ProjectSummary[]>} */
  const projects = useApi(active ? '/projects' : null);
  /** @type {import('./useApi.js').ApiState<PanelUser[]>} */
  const users = useApi(active && people ? '/users' : null);
  return {
    roles: config.data?.roles,
    // The areas of the company (SC-2026-049), from the server's configuration.
    areas: config.data?.areas,
    projects: projects.data,
    users: users.data,
    error: config.error ?? projects.error,
    retry: () => {
      config.reload();
      projects.reload();
    },
  };
}
