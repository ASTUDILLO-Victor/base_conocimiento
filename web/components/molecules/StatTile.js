// @ts-check
import { PANEL_HREF, linkTo } from '../../core/router.js';
import { html } from '../../core/html.js';

/**
 * One figure with its name, such as how many entries the vault serves. With `to` the whole tile is a
 * link to the page that explains it. A zero is quieter (SC-2026-039): what needs nothing does not compete with what
 * waits.
 * @param {{
 *   label: string,
 *   value: import('preact').ComponentChildren,
 *   hint?: string,
 *   tone?: import('../atoms/Badge.js').Tone,
 *   to?: string,
 * }} props
 */
export function StatTile({ label, value, hint, tone = 'neutral', to }) {
  const content = html`<span class="kb-tile__label">${label}</span>
    <span class="kb-tile__value">${value}</span>
    ${hint ? html`<span class="kb-tile__hint">${hint}</span>` : null}`;
  const className = `kb-tile kb-tile--${tone}${value === 0 ? ' kb-tile--zero' : ''}`;
  return to ? html`<a class=${className} href=${PANEL_HREF} onClick=${linkTo(to)}>${content}</a>` : html`<div class=${className}>${content}</div>`;
}
