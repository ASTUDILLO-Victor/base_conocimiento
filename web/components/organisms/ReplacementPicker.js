// @ts-check
import { Button } from '../atoms/Button.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { EntryPicker } from '../molecules/EntryPicker.js';
import { html } from '../../core/html.js';

/** @typedef {import('../../core/types.js').SearchHit} SearchHit */

/**
 * The search for the entry that replaces a retired one (SC-2026-022): a text, the entries it finds and the one chosen,
 * which may stay empty when no entry replaces it. It keeps no state: the page searches and the form remembers the choice.
 * The retired entry itself and what is out of the current reading are not offered (the search is `EntryPicker`).
 * @param {{
 *   id: string,
 *   query: string,
 *   results: SearchHit[] | undefined,
 *   selected: string,
 *   exclude: string,
 *   busy: boolean,
 *   invalid?: boolean,
 *   describedBy?: string,
 *   onQuery: (query: string) => void,
 *   onSearch: () => void,
 *   onPick: (id: string) => void,
 * }} props
 */
export function ReplacementPicker({ id, query: query2, results, selected, exclude, busy, invalid = false, describedBy, onQuery, onSearch, onPick }) {
  return html`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${
      // Called, not mounted: it keeps no state, and what it shows is part of this picker.
      EntryPicker({
        id,
        query: query2,
        results,
        exclude: [exclude, selected].filter(Boolean),
        busy,
        invalid,
        describedBy,
        notFound: 'La búsqueda no encontró entradas vigentes que puedan reemplazarla.',
        onQuery,
        onSearch,
        onPick,
      })
    }
    ${
      selected
        ? html`<p>
            La reemplaza: <${EntryRef} id=${selected} />
            <${Button} variant="ghost" size="sm" onClick=${() => onPick('')}>Quitar<//>
          </p>`
        : html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna entrada la reemplaza todavía: búsquela por su título o su ID, o déjelo así.</p>`
    }
  </div>`;
}
