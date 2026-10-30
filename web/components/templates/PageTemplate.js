// @ts-check
import { html } from '../../core/html.js';
import { useTitle } from '../../hooks/useTitle.js';
import { Heading } from '../atoms/Heading.js';
import { Link } from '../atoms/Link.js';

/** The id of the page's title, where a page moves the focus when the controls that had it disappear. */
export const PAGE_TITLE = 'pagina-titulo';

/**
 * The layout of a page: a link back to where it hangs from, its title, the actions on the right and the
 * content. The title also names the browser tab (the one effect of a template: it touches no data).
 * @param {{
 *   title: string,
 *   back?: { to: string, label: string },
 *   actions?: import('preact').ComponentChildren,
 *   children: import('preact').ComponentChildren,
 * }} props
 */
export function PageTemplate({ title, back, actions, children }) {
  useTitle(title);
  return html`<section class="kb-page">
    ${back ? html`<p class="kb-page__back"><${Link} to=${back.to}>← ${back.label}<//></p>` : null}
    <header class="kb-page__header">
      <${Heading} id=${PAGE_TITLE} focusable>${title}<//>
      ${actions ? html`<div class="kb-actions">${actions}</div>` : null}
    </header>
    <div class="kb-stack">${children}</div>
  </section>`;
}
