// @ts-check
import { api } from '../core/api.js';
import { useState } from '../core/html.js';
import { useAction } from './useAction.js';

/**
 * @typedef {import('../core/types.js').SearchResults} SearchResults
 * @typedef {{
 *   query: string,
 *   results: SearchResults['results'] | undefined,
 *   busy: boolean,
 *   onQuery: (query: string) => void,
 *   onSearch: (filters?: Record<string, string>) => void,
 * }} EntrySearch What a form needs to let a person pick entries or users (`EntryPicker`), the search run by the page.
 */

/**
 * A search of entries for `EntryPicker` (SC-2026-027): the text, what it found, and the search itself, with the
 * filters of the moment (`tipo=usuario` for people). A new text forgets what the previous one found.
 * @param {number} [limit]
 * @returns {EntrySearch}
 */
export function useEntrySearch(limit = 8) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(/** @type {SearchResults['results'] | undefined} */ (undefined));
  const find = useAction(async (/** @type {Record<string, string>} */ filters = {}) => {
    const found = /** @type {SearchResults} */ (await api.get(`/entries/search?${new URLSearchParams({ q: query.trim(), limit: String(limit), ...filters })}`));
    setResults(found.results);
  });
  return {
    query,
    results,
    busy: find.busy,
    onQuery: (/** @type {string} */ text) => {
      setQuery(text);
      setResults(undefined);
    },
    onSearch: (filters) => {
      if (query.trim().length >= 2) find.run(filters);
    },
  };
}
