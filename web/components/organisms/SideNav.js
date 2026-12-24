// @ts-check
import { Avatar, Monogram } from '../atoms/Avatar.js';
import { Button } from '../atoms/Button.js';
import { Icon } from '../atoms/Icon.js';
import { BrandMark } from '../atoms/BrandMark.js';
import { NewMark } from '../atoms/NewMark.js';
import { html } from '../../core/html.js';
import { PANEL_HREF, linkTo } from '../../core/router.js';

/**
 * The navy navigation: the brand, the sections by group with what waits in each, and who is signed in at its foot.
 * The shell shows it beside the page on a wide screen and inside the menu panel on a narrow one (SC-2026-039), so
 * the ids of its groups carry a prefix of their own. Beside the page it may be folded to its icons (`folded`,
 * `onFold`), and under the sections go the projects pinned to it (SC-2026-042); what the person chose comes from the
 * shell, so the menu only shows it.
 * @param {{
 *   idPrefix: string,
 *   groups: Array<{ group?: string, items: import('../../routes.js').NavItem[] }>,
 *   counts?: Record<string, { value: number, second?: number, text: string }>,
 *   isCurrent: (path: string) => boolean,
 *   userName: string,
 *   userId: string,
 *   roleName: string,
 *   onSignOut: () => void,
 *   onAccount?: () => void,
 *   onClose?: () => void,
 *   folded?: boolean,
 *   onFold?: () => void,
 *   pinned?: import('../../core/preferences.js').PinnedProject[],
 * }} props
 */
export function SideNav({
  idPrefix,
  groups,
  counts = {},
  isCurrent,
  userName,
  userId,
  roleName,
  onSignOut,
  onAccount,
  onClose,
  folded = false,
  onFold,
  pinned = [],
}) {
  return html`<div class="kb-side">
    <div class="kb-side__head">
      <p class="kb-shell__brand">
        <${BrandMark} />
        <span class="kb-shell__brand-text"><span class="kb-shell__brand-name">Base de conocimiento</span><span class="kb-shell__product">Administración</span></span>
      </p>
      ${
        onClose
          ? html`<button type="button" class="kb-side__close" aria-label="Cerrar el menú" onClick=${onClose}>
              <${Icon} name="cerrar" size=${20} />
            </button>`
          : html`<button type="button" class="kb-side__plegar" aria-label=${folded ? 'Mostrar los nombres del menú' : 'Plegar el menú'} title=${folded ? 'Mostrar los nombres' : 'Plegar'} onClick=${onFold}><${Icon} name=${folded ? 'desplegar' : 'plegar'} /></button>`
      }
    </div>
    <nav class="kb-shell__nav" aria-label="Secciones">
      ${groups.map(
        (group, index) => html`<div class="kb-shell__group" key=${group.group ?? `grupo-${index}`}>
          ${group.group ? html`<p class="kb-shell__group-name" id=${`${idPrefix}-grupo-${index}`}>${group.group}</p>` : null}
          <ul aria-labelledby=${group.group ? `${idPrefix}-grupo-${index}` : undefined}>
            ${group.items.map((item) => {
              const count = counts[item.path];
              return html`<li key=${item.path}>
                <a
                  class="kb-shell__link"
                  data-seccion=${item.path.slice(1) || 'inicio'}
                  href=${PANEL_HREF}
                  title=${folded ? item.label : undefined}
                  onClick=${linkTo(item.path)}
                  aria-current=${isCurrent(item.path) ? 'page' : undefined}
                  aria-label=${count ? `${item.label}, ${count.text}` : undefined}
                >
                  ${item.icon ? html`<${Icon} name=${item.icon} />` : null}
                  <span class="kb-shell__label">${item.label}</span>
                  ${count && count.value > 0 ? html`<span key=${count.value} class="kb-shell__count" aria-hidden="true">${count.value}</span>` : null}
                  ${count?.second ? html`<span class="kb-shell__count kb-shell__count--quiet" aria-hidden="true">${count.second}</span>` : null}
                </a>
              </li>`;
            })}
          </ul>
        </div>`,
      )}
      ${
        pinned.length && groups.length
          ? html`<div class="kb-shell__fijados">
              <p class="kb-shell__group-name" id=${`${idPrefix}-fijados`}>Proyectos fijados<${NewMark} /></p>
              <ul aria-labelledby=${`${idPrefix}-fijados`}>
                ${pinned
                  .slice(0, 6)
                  .map(
                    (project) =>
                      html`<li key=${project.codigo}><a class="kb-shell__link" href=${PANEL_HREF} onClick=${linkTo(`/proyectos/${project.codigo}`)} title=${project.titulo}><${Monogram} code=${project.codigo} family=${project.familia} size="sm" /><span class="kb-shell__label">${project.titulo}</span></a></li>`,
                  )}
              </ul>
            </div>`
          : null
      }
    </nav>
    <div class="kb-shell__user">
      <${Avatar} name=${userName} user=${userId} />
      <span class="kb-shell__who">
        <span class="kb-shell__name">${userName}</span>
        <span class="kb-shell__role">${roleName}, ${userId}</span>
      </span>
      <span class="kb-shell__user-actions">${onAccount ? html`<${Button} variant="ghost" onClick=${onAccount}>Mi cuenta<//>` : null}
      <${Button} variant="ghost" onClick=${onSignOut}>Salir<//></span>
    </div>
  </div>`;
}
