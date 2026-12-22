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
  return html`<a class="kb-row-link" href=${PANEL_HREF} onClick=${linkTo(to)}><span class="kb-table__name">${title}</span> <code class="kb-table__meta">${id}</code></a>${
    detail ? html`<span class="kb-table__snippet">${detail}</span>` : null
  }`;
}
