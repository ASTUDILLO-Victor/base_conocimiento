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
  const link = html`<a class="group/row-link block min-w-48 no-underline @max-[34rem]:min-w-0" href=${PANEL_HREF} onClick=${linkTo(to)}><span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${title}</span> <code class="block text-nota text-tenue">${id}</code></a>${detail ? html`<span class="block mt-0.5 text-nota text-suave">${detail}</span>` : null}`;
  return mark ? html`<span class="flex items-center gap-2.5 [&>span:last-child]:min-w-0">${mark}<span>${link}</span></span>` : link;
}
