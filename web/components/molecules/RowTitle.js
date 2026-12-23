// @ts-check
import { PANEL_HREF, linkTo } from '../../core/router.js';
import { html } from '../../core/html.js';

/**
 * The first cell of a row in a dense table (the DataTable of the design system): the title and, under
 * it, the ID, both one link to the page of the row, so the link is named by both. `detail` goes under
 * the link: the matching text of a search.
 * @param {{ to: string, title: string, id: string, detail?: string }} props
 */
export function RowTitle({ to, title, id, detail }) {
  return html`<a class="group/row block min-w-56 no-underline" href=${PANEL_HREF} onClick=${linkTo(to)}><span class="block font-semibold text-action group-hover/row:underline">${title}</span> <code class="block text-ink-muted text-(length:--kb-size-sm)">${id}</code></a>${
    detail ? html`<span class="block text-ink-muted text-(length:--kb-size-sm)">${detail}</span>` : null
  }`;
}
