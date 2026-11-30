// @ts-check
import { plural } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Spinner } from '../atoms/Spinner.js';
import { Pagination } from '../molecules/Pagination.js';
import { EntryTable } from './EntryTable.js';

/** What the count says while the rows of another filter or page are on their way. */
export const LOADING_ENTRIES = 'Cargando las entradas…';

/**
 * The results of Entradas: how many there are, the table and its pages. While another filter or page
 * loads, the rows on screen still belong to the previous one: the block is marked as busy, which dims the
 * table, and the count says «Cargando» until the answer arrives, so nobody reads them as the rows of the
 * new filter. The count is a live region: a screen reader hears the wait and then the new total.
 * @param {{
 *   data: (import('../../core/types.js').EntryList & import('../../core/types.js').SearchResults) | undefined,
 *   loading: boolean,
 *   searching: boolean,
 *   offset: number,
 *   limit: number,
 *   onPage: (offset: number) => void,
 * }} props
 */
export function EntryResults({ data, loading, searching, offset, limit, onPage }) {
  if (!data) return loading ? html`<${Spinner} label="Cargando las entradas" />` : null;
  const rows = data.results ?? data.entries ?? [];
  const count = plural(data.total, searching ? 'resultado' : 'entrada', searching ? 'resultados' : 'entradas');
  return html`<div class="kb-results kb-stack" aria-busy=${loading ? 'true' : undefined}>
    <p class="kb-muted" aria-live="polite">${loading ? LOADING_ENTRIES : count}</p>
    <${EntryTable} entries=${rows} />
    ${data.total > limit ? html`<${Pagination} offset=${offset} limit=${limit} total=${data.total} busy=${loading} onChange=${onPage} />` : null}
  </div>`;
}
