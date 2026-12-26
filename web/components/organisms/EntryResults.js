// @ts-check
import { plural } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Spinner } from '../atoms/Spinner.js';
import { Pagination } from '../molecules/Pagination.js';
import { EntryTable } from './EntryTable.js';

/** What the count says while the rows of another filter or page are on their way. */
export const LOADING_ENTRIES = 'Cargando las entradas…';

/**
 * What the count of Entradas says. A search counts the entries with every word (SC-2026-021); when they do not
 * fill the page, the rest of it has those with most of the words, and the count says how many.
 * @param {number} total
 * @param {number} shown The rows of the page.
 * @param {boolean} searching
 */
export function resultsCount(total, shown, searching) {
  if (!searching) return plural(total, 'entrada', 'entradas');
  if (shown <= total) return plural(total, 'resultado', 'resultados');
  const complete = total ? `${plural(total, 'resultado', 'resultados')} con todas las palabras y` : 'Ningún resultado con todas las palabras;';
  return `${complete} ${shown - total} con la mayoría de ellas`;
}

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
 *   chosen?: string[],
 *   onChoose?: (id: string, on: boolean) => void,
 * }} props
 */
export function EntryResults({ data, loading, searching, offset, limit, onPage, chosen, onChoose }) {
  if (!data) return loading ? html`<${Spinner} label="Cargando las entradas" />` : null;
  const rows = data.results ?? data.entries ?? [];
  const count = resultsCount(data.total, rows.length, searching);
  return html`<div class="group/results group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-busy=${loading ? 'true' : undefined}>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-live="polite">${loading ? LOADING_ENTRIES : count}</p>
    <${EntryTable} entries=${rows} confidence=${searching} chosen=${chosen} onChoose=${onChoose} />
    ${data.total > limit ? html`<${Pagination} offset=${offset} limit=${limit} total=${data.total} busy=${loading} onChange=${onPage} />` : null}
  </div>`;
}
