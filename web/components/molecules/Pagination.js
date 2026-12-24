// @ts-check
import { Button } from '../atoms/Button.js';
import { html } from '../../core/html.js';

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
  const last = Math.max(0, Math.ceil(total / limit) - 1);
  const page = Math.floor(offset / limit);
  const pages = [...new Set([0, page - 1, page, page + 1, last])].filter((one) => one >= 0 && one <= last);
  return html`<nav class="flex flex-wrap items-center gap-1" aria-label="Páginas" aria-busy=${busy ? 'true' : undefined}>
    <p class="mr-auto text-nota tabular-nums text-suave">${from} a ${to} de ${total.toLocaleString('es-EC')}</p>
    <${Button} variant="secondary" size="sm" disabled=${previous === undefined} onClick=${() => onChange(previous ?? 0)}>Anterior<//>
    ${pages.map(
      (
        one,
        index,
      ) => html`${index && one - (pages[index - 1] ?? 0) > 1 ? html`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota" aria-hidden="true">…</span>` : null}<button
          key=${one}
          type="button"
          class="min-h-7.5 min-w-7.5 px-1.5 border-0 rounded-lg bg-transparent text-nota tabular-nums hover:bg-hundido aria-[current=page]:bg-accion-tenue aria-[current=page]:font-semibold aria-[current=page]:text-accion-2"
          aria-label=${`Página ${one + 1}`}
          aria-current=${one === page ? 'page' : undefined}
          onClick=${() => onChange(one * limit)}
        >
          ${one + 1}
        </button>`,
    )}
    <${Button} variant="secondary" size="sm" disabled=${next === undefined} onClick=${() => onChange(next ?? offset)}>Siguiente<//>
  </nav>`;
}
