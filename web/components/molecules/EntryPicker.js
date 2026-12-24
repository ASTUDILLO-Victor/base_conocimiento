// @ts-check
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Input } from '../atoms/Input.js';

/** @typedef {import('../../core/types.js').SearchHit} SearchHit */

/**
 * Finds an entry or a person by title, name or ID and picks it, without typing the ID (SC-2026-027): a text, «Buscar»
 * and what the search found. It keeps no state: whoever uses it searches and remembers what was picked. Those in
 * `exclude` (the entry itself, or what is already chosen) and what is out of the current reading are not offered.
 * @param {{
 *   id: string,
 *   query: string,
 *   results: SearchHit[] | undefined,
 *   exclude?: string[],
 *   busy: boolean,
 *   invalid?: boolean,
 *   describedBy?: string,
 *   placeholder?: string,
 *   notFound?: string,
 *   onQuery: (query: string) => void,
 *   onSearch: () => void,
 *   onPick: (id: string) => void,
 * }} props
 */
export function EntryPicker({ id, query, results, exclude = [], busy, invalid = false, describedBy, placeholder, notFound, onQuery, onSearch, onPick }) {
  const offered = (results ?? []).filter((hit) => !exclude.includes(hit.id) && hit.estado !== 'obsoleto' && hit.estado !== 'archivado');
  const search = (/** @type {KeyboardEvent} */ event) => {
    // Enter searches here instead of sending the form the picker is in.
    if (event.key !== 'Enter') return;
    event.preventDefault();
    if (query.trim().length >= 2) onSearch();
  };
  return html`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]" onKeyDown=${search}>
      <${Input} id=${id} type="search" value=${query} onInput=${onQuery} placeholder=${placeholder} autocomplete="off" invalid=${invalid} describedBy=${describedBy} />
      <${Button} variant="secondary" busy=${busy} disabled=${query.trim().length < 2} onClick=${() => onSearch()}>Buscar<//>
    </div>
    ${
      results && !offered.length
        ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${notFound ?? 'La búsqueda no encontró entradas vigentes para elegir.'}</p>`
        : offered.length
          ? html`<ul class="grid gap-1 p-0 list-none" aria-label="Encontradas">
              ${offered.map(
                (hit) => html`<li key=${hit.id}>
                  <${Button} variant="secondary" size="sm" onClick=${() => onPick(hit.id)}>${hit.id} · ${hit.titulo}<//>
                </li>`,
              )}
            </ul>`
          : null
    }
  </div>`;
}
