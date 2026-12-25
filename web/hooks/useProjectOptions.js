// @ts-check
import { useEffect, useState } from '../core/html.js';
import { missingChoices, withChosen } from '../core/project-options.js';
import { useApi } from './useApi.js';

/**
 * @typedef {import('../core/project-options.js').ProjectOption} ProjectOption
 * @typedef {{ total: number, opciones: ProjectOption[] }} ProjectOptions
 */

/** How long the typing rests before the server is asked again, in milliseconds. */
const QUIET_MS = 250;
/** How many projects a choice brings at most (SC-2026-054). */
export const PROJECT_OPTIONS_LIMIT = 20;

/**
 * The projects to choose from (SC-2026-054), asked to the server: the first 20 of those the person sees, or those whose
 * code or name has what was typed (from two letters on). The ones chosen come too, even when they are not among the
 * first, so a choice always shows its name. `total` says whether there are more than those shown.
 * @param {string} text What was typed to look for a project.
 * @param {string[]} chosen The codes already chosen.
 * @returns {{ options: ProjectOption[], total: number, loading: boolean, error: import('./useApi.js').ApiState<unknown>['error'] }}
 */
export function useProjectOptions(text, chosen) {
  const [query, setQuery] = useState(text.trim());
  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), QUIET_MS);
    return () => clearTimeout(timer);
  }, [text]);
  const search = query.length >= 2 ? `&q=${encodeURIComponent(query)}` : '';
  /** @type {import('./useApi.js').ApiState<ProjectOptions>} */
  const found = useApi(`/projects/opciones?limit=${PROJECT_OPTIONS_LIMIT}${search}`);
  const listed = found.data?.opciones ?? [];
  const missing = missingChoices(listed, chosen);
  /** @type {import('./useApi.js').ApiState<ProjectOptions>} */
  const extra = useApi(missing.length ? `/projects/opciones?codigo=${encodeURIComponent(missing.join(','))}` : null);
  return { options: withChosen(listed, extra.data?.opciones ?? []), total: found.data?.total ?? 0, loading: found.loading, error: found.error };
}
