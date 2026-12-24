// @ts-check
import { html } from '../../core/html.js';
import { heightClass, orderClass } from '../../core/style-steps.js';

/**
 * The charts of Inicio and Indicadores (SC-2026-042). Each one is an image with its figures said in words
 * (`aria-label`), so a screen reader gets the same as the eye.
 *
 * @typedef {{ name: string, color: string }} Series A kind of bar: its name in the legend and the class of its fill (bg-…).
 * @typedef {{ key: string, label: string, values: number[] }} WeekRow A week: its label and one value per series, in their order.
 */

/**
 * Bars by week, one per series side by side, with the legend underneath; the tallest value fills the height.
 * @param {{ label: string, series: Series[], rows: WeekRow[] }} props
 */
export function WeekBars({ label, series, rows }) {
  const top = Math.max(1, ...rows.flatMap((row) => row.values));
  const said = rows.map((row) => `${row.label}, ${row.values.map((value, index) => `${value} ${series[index]?.name.toLowerCase()}`).join(' y ')}`).join('; ');
  return html`<div class="grid items-end gap-2 h-36 pt-4 [grid-auto-columns:minmax(0,_1fr)] [grid-auto-flow:column]" role="img" aria-label=${`${label}: ${said}`}>
      ${rows.map(
        (row, index) => html`<div key=${row.key} class=${`grid gap-1.5 h-full text-center [grid-template-rows:1fr_auto] ${orderClass(index)}`}>
          <div class="flex items-end justify-center gap-1 border-b border-linea">
            ${row.values.map((value, one) => html`<span key=${one} class=${`relative w-full max-w-4.5 [border-top-left-radius:var(--radius-xs)] [border-top-right-radius:var(--radius-xs)] [transform-origin:bottom] animate-[crece_0.6s_calc(var(--orden)_*_45ms)_var(--ease-suave)_both] [&_b]:absolute [&_b]:[inset-inline:0px] [&_b]:-top-4 [&_b]:font-semibold [&_b]:text-[0.6875rem] [&_b]:text-suave ${heightClass(Math.max(3, (value / top) * 100))} ${series[one]?.color ?? 'bg-tenue'}`}><b>${value}</b></span>`)}
          </div>
          <span class="text-[0.6875rem] text-tenue">${row.label}</span>
        </div>`,
      )}
    </div>
    <p class="flex flex-wrap gap-4 text-nota text-suave [&_span]:inline-flex [&_span]:items-center [&_span]:gap-1.5 [&_i]:w-2.5 [&_i]:h-2.5 [&_i]:rounded-full">${series.map((one) => html`<span key=${one.name}><i class=${one.color}></i>${one.name}</span>`)}</p>`;
}

/**
 * A ring that fills with the share `part` is of `total`, the share in the middle, and its name and detail beside it.
 * @param {{ part: number, total: number, label: string, detail?: string, color?: string, size?: number }} props
 */
export function Ring({ part, total, label, detail, color = 'var(--accion)', size = 96 }) {
  const share = total ? Math.round((part / total) * 100) : 0;
  return html`<div class="flex items-center gap-3.5 [&_p]:mt-0.5 [&_p]:text-nota [&_svg]:shrink-0">
    <svg width=${size} height=${size} viewBox="0 0 100 100" role="img" aria-label=${`${label}: ${share} %`}>
      <circle cx="50" cy="50" r="41" fill="none" stroke="var(--accion-tenue)" stroke-width="8" />
      <circle class="animate-[dibuja_1s_0.1s_var(--ease-suave)_both]" cx="50" cy="50" r="41" fill="none" stroke=${color} stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray=${`${share} 100`} transform="rotate(-90 50 50)" />
      <text x="50" y="57.5" text-anchor="middle" font-size="21" font-weight="500" fill="var(--tinta)">${share}%</text>
    </svg>
    <div><b>${label}</b>${detail ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${detail}</p>` : null}</div>
  </div>`;
}
