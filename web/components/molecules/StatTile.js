// @ts-check
import { Icon } from '../atoms/Icon.js';
import { html } from '../../core/html.js';
import { PANEL_HREF, linkTo } from '../../core/router.js';

/**
 * One figure with its name, such as how many entries the vault serves. With `to` the whole tile is a
 * link to the page that explains it. A zero is quieter (SC-2026-039): what needs nothing does not compete with what
 * waits. `icon` goes over the name, and `section` gives the tile the color of the section it is about.
 * @param {{
 *   label: string,
 *   value: import('preact').ComponentChildren,
 *   hint?: string,
 *   tone?: import('../atoms/Badge.js').Tone,
 *   to?: string,
 *   icon?: import('../atoms/Icon.js').IconName,
 *   section?: import('../../core/types.js').Section,
 * }} props
 */
export function StatTile({ label, value, hint, tone = 'neutral', to, icon, section }) {
  const content = html`${icon ? html`<span class="grid place-items-center self-start w-9 h-9 rounded-lg bg-accion-tenue text-accion shrink-0 group-[:first-child]/attention-task:bg-s1 group-[:first-child]/attention-task:text-marfil group-[&]/tiles-vivas:[grid-row:span_3_/_span_3]" aria-hidden="true"><${Icon} name=${icon} size=${18} /></span>` : null}<span class="pr-4 text-nota text-suave">${label}</span>
    <span class="text-grande font-bold tabular-nums group-[&]/tile-zero:font-medium group-[&]/tile-zero:text-tenue group-[&]/tiles-vivas:leading-7.5 group-[&]/tiles-vivas:font-normal group-[&]/tiles-vivas:tracking-[var(--tracking-tight)] group-[&]/tiles-vivas:text-[1.5rem]">${typeof value === 'number' ? value.toLocaleString('es-EC') : value}</span>
    ${hint ? html`<span class="text-nota text-tenue group-[&]/tiles-vivas:[display:-webkit-box] group-[&]/tiles-vivas:overflow-hidden group-[&]/tiles-vivas:[-webkit-box-orient:vertical] group-[&]/tiles-vivas:[-webkit-line-clamp:2]">${hint}</span>` : null}`;
  // A tone with a mark of its own (warn, danger), and a zero quieter.
  const marked =
    tone === 'warn'
      ? 'relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors'
      : tone === 'danger'
        ? 'relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-error [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors'
        : 'relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors';
  const zero =
    tone === 'warn'
      ? 'group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors'
      : tone === 'danger'
        ? 'group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] [&::after]:absolute [&::after]:top-4 [&::after]:right-4 [&::after]:[content:var(--texto-vacio)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 [&::after]:w-2 [&::after]:h-2 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 [&::after]:rounded-full group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [&::after]:bg-error [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors'
        : 'group/tile-zero relative grid content-start gap-0.5 px-4 py-3 text-tinta no-underline [box-shadow:1px_0_0_var(--linea),_0_1px_0_var(--linea)] group-[&]/tiles-vivas:gap-x-3 group-[&]/tiles-vivas:gap-y-0 group-[&]/tiles-vivas:px-3.5 group-[&]/tiles-vivas:py-3 group-[&]/tiles-vivas:border group-[&]/tiles-vivas:rounded-xl group-[&]/tiles-vivas:border-linea/70 group-[&]/tiles-vivas:[a&]:hover:border-marca [a&]:hover:bg-hundido group-[&]/tiles-vivas:bg-superficie group-[&]/tiles-vivas:[a&]:hover:bg-superficie [a&]:hover:text-tinta [a&]:transition-colors group-[&]/tiles-vivas:shadow-suave group-[&]/tiles-vivas:[grid-template-columns:auto_minmax(0,_1fr)] group-[&]/tiles-vivas:[a&]:transition-colors';
  const className = value === 0 ? zero : marked;
  return to
    ? html`<a class=${className} data-seccion=${section} href=${PANEL_HREF} onClick=${linkTo(to)}>${content}</a>`
    : html`<div class=${className} data-seccion=${section}>${content}</div>`;
}
