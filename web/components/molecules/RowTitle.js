// @ts-check
import { html } from '../../core/html.js';
import { PANEL_HREF, linkTo } from '../../core/router.js';

/**
 * The first cell of a row in a dense table (the DataTable of the design system): the title and, under
 * it, the ID, both one link to the page of the row, so the link is named by both. `detail` goes under
 * the link: the matching text of a search. `mark` goes before them: what puts a face to the row (an avatar,
 * the kind of record).
 * @param {{ to: string, title: string, id: string, detail?: string, mark?: import('preact').ComponentChildren }} props
 */
export function RowTitle({ to, title, id, detail, mark }) {
  const link = html`<a class="kb-row-link" href=${PANEL_HREF} onClick=${linkTo(to)}><span class="kb-table__name">${title}</span> <code class="kb-table__meta">${id}</code></a>${detail ? html`<span class="kb-table__snippet">${detail}</span>` : null}`;
  return mark ? html`<span class="kb-fila">${mark}<span>${link}</span></span>` : link;
}
