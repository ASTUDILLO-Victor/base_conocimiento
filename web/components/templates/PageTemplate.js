// @ts-check
import { html } from '../../core/html.js';
import { currentPath } from '../../core/router.js';
import { useTitle } from '../../hooks/useTitle.js';
import { Heading } from '../atoms/Heading.js';
import { Icon } from '../atoms/Icon.js';
import { Engraving } from '../molecules/Illustrations.js';

/** The id of the page's title, where a page moves the focus when the controls that had it disappear. */
export const PAGE_TITLE = 'pagina-titulo';

/** The sections whose own icon heads their pages (SC-2026-042); the account takes the people's, the rest Inicio's. @type {Set<string>} */
const DRAWN = new Set([
  'proyectos',
  'documentos',
  'entradas',
  'propuestas',
  'verificacion',
  'usuarios',
  'auditoria',
  'salud',
  'grafos',
  'indicadores',
  'servidor',
]);

/**
 * The layout of a page (the PageHeader of the design system): its title, with `badges` beside it (what the page is:
 * its type, its state) and a `meta` line under it (its identifier, the way it has come; SC-2026-039), a description,
 * «¿Cómo funciona esta sección?» with its steps on a section of the menu (SC-2026-036), the actions on the right
 * (the secondary first, the primary last; the rare ones in «Más acciones») and the content. The trail of the page goes
 * above, in the frame. The title also names the browser tab (the one effect of a template: it touches no data).
 * The header carries the icon of its section over the rings of an engraving (SC-2026-042); `mark` takes the icon's
 * place (the avatar of a person, the code of a project), and a `cover` drawing takes the place of both (Inicio).
 * @param {{
 *   title: string,
 *   description?: string,
 *   badges?: import('preact').ComponentChildren,
 *   meta?: import('preact').ComponentChildren,
 *   help?: string[],
 *   actions?: import('preact').ComponentChildren,
 *   mark?: import('preact').ComponentChildren,
 *   cover?: import('preact').ComponentChildren,
 *   children: import('preact').ComponentChildren,
 * }} props
 */
export function PageTemplate({ title, description, badges, meta, help, actions, mark, cover, children }) {
  useTitle(title);
  const section = currentPath().split('?')[0]?.split('/')[1] ?? '';
  const icon = /** @type {import('../atoms/Icon.js').IconName} */ (DRAWN.has(section) ? section : section === 'cuenta' ? 'usuarios' : 'inicio');
  return html`<section class="kb-page">
    <header class=${cover ? 'kb-page__header kb-page__header--portada' : 'kb-page__header'}>
      ${cover ? null : html`<span class="kb-page__adorno" aria-hidden="true"><${Engraving} /></span>`}
      ${cover ? null : (mark ?? html`<span class="kb-page__icono" aria-hidden="true"><${Icon} name=${icon} size=${22} /></span>`)}
      <div class="kb-page__heading">
        <div class="kb-page__title-row">
          <${Heading} id=${PAGE_TITLE} focusable>${title}<//>
          ${badges ? html`<span class="kb-page__badges">${badges}</span>` : null}
        </div>
        ${meta ? html`<div class="kb-page__meta">${meta}</div>` : null}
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
      ${actions ? html`<div class="kb-actions kb-page__actions">${actions}</div>` : null}
      ${cover ?? null}
    </header>
    <div class="kb-stack">${children}</div>
  </section>`;
}
