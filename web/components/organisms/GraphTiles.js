// @ts-check
import { StatTile } from '../molecules/StatTile.js';
import { graphTiles } from '../../core/graphs.js';
import { html } from '../../core/html.js';

/**
 * What Inicio shows of the code graphs: how many there are and the oldest, even when all is well, and a
 * tile for each warning (graphs not sent, failed builds, a builder without heartbeat), each to its page.
 * @param {{ overview: import('../../core/types.js').GraphsOverview, builder: import('../../core/types.js').BuilderOverview | undefined, now: number }} props
 */
export function GraphTiles({ overview, builder, now }) {
  return html`<div class="group/tiles-vivas grid gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] shadow-none [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
    ${graphTiles(overview, builder, now).map(
      (tile) =>
        html`<${StatTile} icon=${tile.key === 'grafos' ? 'grafos' : 'alerta'} section=${tile.key === 'grafos' ? 'grafos' : 'salud'} key=${tile.key} label=${tile.label} value=${tile.value} hint=${tile.detail} tone=${tile.tone} to=${tile.to} />`,
    )}
  </div>`;
}
