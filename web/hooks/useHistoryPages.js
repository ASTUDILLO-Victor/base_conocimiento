// @ts-check
import { api } from '../core/api.js';
import { useState } from '../core/html.js';
import { useAction } from './useAction.js';
import { useApi } from './useApi.js';

/** @typedef {import('../core/types.js').EntryHistory} EntryHistory */

/**
 * The history of an entry or a project, in pages back to its first commit (SC-2026-027): the first page as any read,
 * and «Ver más» adds the next one under it. A new first page (after a change, or reloading) starts again from it.
 * @param {string | null} path The history route, or null while the tab is not open.
 * @param {number} size Commits per page.
 */
export function useHistoryPages(path, size) {
  /** @type {import('./useApi.js').ApiState<EntryHistory>} */
  const first = useApi(path ? `${path}?limit=${size}` : null);
  const key = `${path}@${first.data?.commits[0]?.sha ?? ''}`;
  const [older, setOlder] = useState({ key: '', commits: /** @type {EntryHistory['commits']} */ ([]), next: /** @type {string | undefined} */ (undefined) });
  const pages = older.key === key ? older : { key, commits: [], next: first.data?.next_cursor };
  const more = useAction(async () => {
    if (!path || !pages.next) return;
    const page = /** @type {EntryHistory} */ (await api.get(`${path}?limit=${size}&cursor=${pages.next}`));
    setOlder({ key, commits: [...pages.commits, ...page.commits], next: page.next_cursor });
  });
  return {
    data: first.data ? { ...first.data, commits: [...first.data.commits, ...pages.commits] } : first.data,
    loading: first.loading,
    error: first.error,
    reload: first.reload,
    hasMore: Boolean(pages.next),
    busy: more.busy,
    more: more.run,
  };
}
