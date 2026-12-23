// @ts-check
import { PANEL_HREF, linkTo } from '../../core/router.js';
import { html } from '../../core/html.js';

/** A tile, with the line it shares with the next ones; what waits or fails carries a dot in its corner. */
const TILE = 'relative grid content-start gap-2 bg-surface p-5 text-ink no-underline [box-shadow:1px_0_0_var(--kb-line),0_1px_0_var(--kb-line)]';
const DOT = 'after:absolute after:top-5 after:right-5 after:size-2.5 after:rounded-pill';
/** @type {Partial<Record<import('../atoms/Badge.js').Tone, string>>} */
const TILE_TONES = { warn: `${DOT} after:bg-warn`, danger: `${DOT} after:bg-danger` };
const TILE_VALUE = 'text-metric font-bold tabular-nums [&_code]:text-(length:--kb-size-lg)';
const TILE_ZERO = 'text-metric font-semibold text-ink-subtle tabular-nums [&_code]:text-(length:--kb-size-lg)';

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
  const content = html`<span class="pr-6 text-ink-muted text-sm">${label}</span>
    <span class=${value === 0 ? TILE_ZERO : TILE_VALUE}>${value}</span>
    ${hint ? html`<span class="text-ink-muted text-caption">${hint}</span>` : null}`;
  const className = `${TILE} ${TILE_TONES[tone] ?? ''}`;
  return to
    ? html`<a class=${`${className} hover:bg-sunken`} href=${PANEL_HREF} onClick=${linkTo(to)}>${content}</a>`
    : html`<div class=${className}>${content}</div>`;
}
