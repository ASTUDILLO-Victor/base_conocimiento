// @ts-check
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { Input } from '../atoms/Input.js';

/** @typedef {import('../../core/types.js').SearchHit} SearchHit */

/**
 * The search for the entry that replaces a retired one (SC-2026-022): a text, the entries it finds and the one chosen,
 * which may stay empty when no entry replaces it. It keeps no state: the page searches and the form remembers the choice.
 * The retired entry itself and what is out of the current reading are not offered.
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
export function ReplacementPicker({ id, query, results, selected, exclude, busy, invalid = false, describedBy, onQuery, onSearch, onPick }) {
  const offered = (results ?? []).filter((hit) => hit.id !== exclude && hit.estado !== 'obsoleto' && hit.estado !== 'archivado');
  return html`<div class="kb-stack kb-stack--tight">
    <div class="kb-actions">
      <${Input} id=${id} type="search" value=${query} onInput=${onQuery} autocomplete="off" invalid=${invalid} describedBy=${describedBy} />
      <${Button} variant="secondary" busy=${busy} disabled=${query.trim().length < 2} onClick=${onSearch}>Buscar<//>
    </div>
    ${
      selected
        ? html`<p>
            La reemplaza: <${EntryRef} id=${selected} />
            <${Button} variant="ghost" size="sm" onClick=${() => onPick('')}>Quitar<//>
          </p>`
        : html`<p class="kb-muted">Ninguna entrada la reemplaza todavía: búsquela por su título o su ID, o déjelo así.</p>`
    }
    ${
      results && !offered.length
        ? html`<p class="kb-muted">La búsqueda no encontró entradas vigentes que puedan reemplazarla.</p>`
        : offered.length
          ? html`<ul class="kb-ref-list" aria-label="Entradas encontradas">
              ${offered.map(
                (hit) => html`<li key=${hit.id}>
                  <${Button} variant=${hit.id === selected ? 'primary' : 'secondary'} size="sm" onClick=${() => onPick(hit.id)}>
                    ${hit.id} · ${hit.titulo}
                  <//>
                </li>`,
              )}
            </ul>`
          : null
    }
  </div>`;
}
