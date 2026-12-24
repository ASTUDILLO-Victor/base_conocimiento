// @ts-check
import { html } from '../../core/html.js';

/**
 * The charts of Inicio and Indicadores (SC-2026-042). Each one is an image with its figures said in words
 * (`aria-label`), so a screen reader gets the same as the eye.
 *
 * @typedef {{ name: string, color: string }} Series A kind of bar: its name in the legend and its color.
 * @typedef {{ key: string, label: string, values: number[] }} WeekRow A week: its label and one value per series, in their order.
 */

/**
 * Bars by week, one per series side by side, with the legend underneath; the tallest value fills the height.
 * @param {{ label: string, series: Series[], rows: WeekRow[] }} props
 */
export function WeekBars({ label, series, rows }) {
  const top = Math.max(1, ...rows.flatMap((row) => row.values));
  const said = rows.map((row) => `${row.label}, ${row.values.map((value, index) => `${value} ${series[index]?.name.toLowerCase()}`).join(' y ')}`).join('; ');
  return html`<div class="kb-barras" role="img" aria-label=${`${label}: ${said}`}>
      ${rows.map(
        (row, index) => html`<div key=${row.key} class="kb-barras__semana" style=${{ '--orden': index }}>
          <div class="kb-barras__par">
            ${row.values.map((value, one) => html`<span key=${one} class="kb-barras__barra" style=${{ height: `${Math.max(3, (value / top) * 100)}%`, '--color': series[one]?.color }}><b>${value}</b></span>`)}
          </div>
          <span class="kb-barras__pie">${row.label}</span>
        </div>`,
      )}
    </div>
    <p class="kb-leyenda">${series.map((one) => html`<span key=${one.name}><i style=${{ background: one.color }}></i>${one.name}</span>`)}</p>`;
}

/**
 * A ring that fills with the share `part` is of `total`, the share in the middle, and its name and detail beside it.
 * @param {{ part: number, total: number, label: string, detail?: string, color?: string, size?: number }} props
 */
export function Ring({ part, total, label, detail, color = 'var(--accion)', size = 96 }) {
  const share = total ? Math.round((part / total) * 100) : 0;
  return html`<div class="kb-anillo">
    <svg width=${size} height=${size} viewBox="0 0 100 100" role="img" aria-label=${`${label}: ${share} %`}>
      <circle cx="50" cy="50" r="41" fill="none" stroke="var(--accion-tenue)" stroke-width="8" />
      <circle class="kb-anillo__parte" cx="50" cy="50" r="41" fill="none" stroke=${color} stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray=${`${share} 100`} transform="rotate(-90 50 50)" />
      <text x="50" y="57.5" text-anchor="middle" font-size="21" font-weight="500" fill="var(--tinta)">${share}%</text>
    </svg>
    <div><b>${label}</b>${detail ? html`<p class="kb-muted">${detail}</p>` : null}</div>
  </div>`;
}
