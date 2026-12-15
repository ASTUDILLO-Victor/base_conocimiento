// @ts-check
import { html } from '../../core/html.js';
import { useTitle } from '../../hooks/useTitle.js';
import { Heading } from '../atoms/Heading.js';

/** The id of the page's title, where a page moves the focus when the controls that had it disappear. */
export const PAGE_TITLE = 'pagina-titulo';

/**
 * The layout of a page (the PageHeader of the design system): its title with a description under it,
 * «¿Cómo funciona esta sección?» with its steps on a section of the menu (SC-2026-036), the actions on the right
 * (the secondary first, the primary last) and the content. The trail of the page goes above, in the frame. The title
 * also names the browser tab (the one effect of a template: it touches no data).
 * @param {{
 *   title: string,
 *   description?: string,
 *   help?: string[],
 *   actions?: import('preact').ComponentChildren,
 *   children: import('preact').ComponentChildren,
 * }} props
 */
export function PageTemplate({ title, description, help, actions, children }) {
  useTitle(title);
  return html`<section class="kb-page">
    <header class="kb-page__header">
      <div class="kb-page__heading">
        <${Heading} id=${PAGE_TITLE} focusable>${title}<//>
        ${description ? html`<p class="kb-page__description">${description}</p>` : null}
        ${
          help?.length
            ? html`<details class="kb-help">
                <summary>¿Cómo funciona esta sección?</summary>
                <ol>
                  ${help.map((step) => html`<li key=${step}>${step}</li>`)}
                </ol>
              </details>`
            : null
        }
      </div>
      ${actions ? html`<div class="kb-actions">${actions}</div>` : null}
    </header>
    <div class="kb-stack">${children}</div>
  </section>`;
}
