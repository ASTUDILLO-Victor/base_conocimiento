// @ts-check
import { html } from '../../core/html.js';
import { useTitle } from '../../hooks/useTitle.js';
import { Heading } from '../atoms/Heading.js';

/** The id of the page's title, where a page moves the focus when the controls that had it disappear. */
export const PAGE_TITLE = 'pagina-titulo';

/**
 * The layout of a page (the PageHeader of the design system): its title, with `badges` beside it (what the page is:
 * its type, its state) and a `meta` line under it (its identifier, the way it has come; SC-2026-039), a description,
 * «¿Cómo funciona esta sección?» with its steps on a section of the menu (SC-2026-036), the actions on the right
 * (the secondary first, the primary last; the rare ones in «Más acciones») and the content. The trail of the page goes
 * above, in the frame. The title also names the browser tab (the one effect of a template: it touches no data).
 * @param {{
 *   title: string,
 *   description?: string,
 *   badges?: import('preact').ComponentChildren,
 *   meta?: import('preact').ComponentChildren,
 *   help?: string[],
 *   actions?: import('preact').ComponentChildren,
 *   children: import('preact').ComponentChildren,
 * }} props
 */
export function PageTemplate({ title, description, badges, meta, help, actions, children }) {
  useTitle(title);
  return html`<section class="max-w-288 [container-type:inline-size]">
    <header class="items-start flex flex-wrap gap-4 justify-between mb-8">
      <div class="grid [flex:1_1_36rem] gap-2 min-w-0">
        <div class="items-center flex flex-wrap gap-y-2 gap-x-3">
          <${Heading} id=${PAGE_TITLE} focusable>${title}<//>
          ${badges ? html`<span class="items-center inline-flex flex-wrap gap-2">${badges}</span>` : null}
        </div>
        ${meta ? html`<div class="items-center flex flex-wrap gap-y-2 gap-x-4 text-ink-muted text-sm">${meta}</div>` : null}
        ${description ? html`<p class="max-w-measure m-0 text-ink-muted">${description}</p>` : null}
        ${
          help?.length
            ? html`<details class="mt-2 text-ink-muted text-sm [&_ol]:grid [&_ol]:list-decimal [&_ol]:gap-1 [&>summary]:w-fit [&_ol]:max-w-192 [&_ol]:mt-2 [&_ol]:mx-0 [&_ol]:mb-0 [&>summary:focus-visible]:[outline:2px_solid_var(--kb-focus)] [&>summary:focus-visible]:[outline-offset:2px] [&>summary]:text-action [&>summary]:font-semibold [&>summary]:cursor-pointer [&_ol]:[padding-inline-start:var(--kb-space-6)]">
                <summary>¿Cómo funciona esta sección?</summary>
                <ol>
                  ${help.map((step) => html`<li key=${step}>${step}</li>`)}
                </ol>
              </details>`
            : null
        }
      </div>
      ${actions ? html`<div class="flex-none items-center flex flex-wrap gap-2 max-w-full">${actions}</div>` : null}
    </header>
    <div class="grid gap-6 [:where(&>*)]:my-0">${children}</div>
  </section>`;
}
