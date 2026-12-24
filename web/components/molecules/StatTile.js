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
  const content = html`${icon ? html`<span class="kb-tile__icono" aria-hidden="true"><${Icon} name=${icon} size=${18} /></span>` : null}<span class="kb-tile__label">${label}</span>
    <span class="kb-tile__value">${typeof value === 'number' ? value.toLocaleString('es-EC') : value}</span>
    ${hint ? html`<span class="kb-tile__hint">${hint}</span>` : null}`;
  const className = `kb-tile kb-tile--${tone}${value === 0 ? ' kb-tile--zero' : ''}`;
  return to
    ? html`<a class=${className} data-seccion=${section} href=${PANEL_HREF} onClick=${linkTo(to)}>${content}</a>`
    : html`<div class=${className} data-seccion=${section}>${content}</div>`;
}
