// @ts-check
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';

/**
 * Which records a page shows (`from` and `to` count from 1) and where the pages around it start.
 * @param {number} offset
 * @param {number} limit
 * @param {number} total
 * @returns {{ from: number, to: number, previous?: number, next?: number }}
 */
export function pageRange(offset, limit, total) {
  return {
    from: total === 0 ? 0 : offset + 1,
    to: Math.min(offset + limit, total),
    ...(offset > 0 ? { previous: Math.max(0, offset - limit) } : {}),
    ...(offset + limit < total ? { next: offset + limit } : {}),
  };
}

/**
 * Where a list that shrank should start: the same page if it still has records, otherwise the last page
 * that has some (verifying the only row of the last page leaves that page empty).
 * @param {number} offset
 * @param {number} limit
 * @param {number} total
 */
export function offsetWithin(offset, limit, total) {
  if (offset < total) return offset;
  return total === 0 ? 0 : Math.floor((total - 1) / limit) * limit;
}

/**
 * The pages of a list. While a page loads (`busy`) the buttons stay enabled, so the focus stays on
 * them: another click asks for the next page and the answer that was on its way is discarded.
 * @param {{ offset: number, limit: number, total: number, busy?: boolean, onChange: (offset: number) => void }} props
 */
export function Pagination({ offset, limit, total, busy = false, onChange }) {
  const { from, to, previous, next } = pageRange(offset, limit, total);
  return html`<nav class="items-center flex flex-wrap gap-2" aria-label="Páginas" aria-busy=${busy ? 'true' : undefined}>
    <p class="mt-0 mr-[auto] mb-0 ml-0 text-ink-muted text-(length:--kb-size-sm)">${from}–${to} de ${total}</p>
    <${Button} variant="secondary" disabled=${previous === undefined} onClick=${() => onChange(previous ?? 0)}>Anterior<//>
    <${Button} variant="secondary" disabled=${next === undefined} onClick=${() => onChange(next ?? offset)}>Siguiente<//>
  </nav>`;
}
