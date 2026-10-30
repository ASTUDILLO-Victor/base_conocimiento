// @ts-check
import { useApi } from './useApi.js';

/**
 * @typedef {import('../core/types.js').PanelConfig} PanelConfig
 * @typedef {import('../core/types.js').ProjectSummary} ProjectSummary
 */

/**
 * What the user form needs from the server: the roles and the projects to choose from. With `active`
 * false nothing is asked (the page is not showing the form).
 * @param {boolean} [active]
 */
export function useUserFormData(active = true) {
  /** @type {import('./useApi.js').ApiState<PanelConfig>} */
  const config = useApi(active ? '/config' : null);
  /** @type {import('./useApi.js').ApiState<ProjectSummary[]>} */
  const projects = useApi(active ? '/projects' : null);
  return {
    roles: config.data?.roles,
    projects: projects.data,
    error: config.error ?? projects.error,
    retry: () => {
      config.reload();
      projects.reload();
    },
  };
}
