// @ts-check
import { graphTiles } from '../../core/graphs.js';
import { html } from '../../core/html.js';
import { StatTile } from '../molecules/StatTile.js';

/**
 * What Inicio shows of the code graphs: how many there are and the oldest, even when all is well, and a
 * tile for each warning (graphs not sent, failed builds, a builder without heartbeat), each to its page.
 * @param {{ overview: import('../../core/types.js').GraphsOverview, builder: import('../../core/types.js').BuilderOverview | undefined, now: number }} props
 */
export function GraphTiles({ overview, builder, now }) {
  return html`<div class="grid gap-0 grid-cols-[repeat(auto-fill,minmax(max(12rem,25%),1fr))] overflow-hidden border border-line rounded-card bg-surface has-[>*:only-child]:grid-cols-[minmax(12rem,max-content)] has-[>*:only-child]:w-fit">
    ${graphTiles(overview, builder, now).map(
      (tile) => html`<${StatTile} key=${tile.key} label=${tile.label} value=${tile.value} hint=${tile.detail} tone=${tile.tone} to=${tile.to} />`,
    )}
  </div>`;
}
