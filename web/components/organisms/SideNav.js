// @ts-check
import { PANEL_HREF, linkTo } from '../../core/router.js';
import { html } from '../../core/html.js';
import { initials } from '../../core/shell.js';
import { Button } from '../atoms/Button.js';
import { Icon } from '../atoms/Icon.js';

/**
 * The navy navigation: the brand, the sections by group with what waits in each, and who is signed in at its foot.
 * The shell shows it beside the page on a wide screen and inside the menu panel on a narrow one (SC-2026-039), so
 * the ids of its groups carry a prefix of their own.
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
 * }} props
 */
export function SideNav({ idPrefix, groups, counts = {}, isCurrent, userName, userId, roleName, onSignOut, onAccount, onClose }) {
  return html`<div class="kb-side">
    <div class="kb-side__head">
      <p class="kb-shell__brand">
        <span class="kb-shell__brand-name">Viamatica</span>
        <span class="kb-shell__product">Base de conocimiento</span>
      </p>
      ${
        onClose
          ? html`<button type="button" class="kb-side__close" aria-label="Cerrar el menú" onClick=${onClose}>
              <${Icon} name="cerrar" size=${20} />
            </button>`
          : null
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
                  href=${PANEL_HREF}
                  onClick=${linkTo(item.path)}
                  aria-current=${isCurrent(item.path) ? 'page' : undefined}
                  aria-label=${count ? `${item.label}, ${count.text}` : undefined}
                >
                  ${item.icon ? html`<${Icon} name=${item.icon} />` : null}
                  <span class="kb-shell__label">${item.label}</span>
                  ${count && count.value > 0 ? html`<span class="kb-shell__count" aria-hidden="true">${count.value}</span>` : null}
                  ${count?.second ? html`<span class="kb-shell__count kb-shell__count--quiet" aria-hidden="true">${count.second}</span>` : null}
                </a>
              </li>`;
            })}
          </ul>
        </div>`,
      )}
    </nav>
    <div class="kb-shell__user">
      <span class="kb-shell__avatar" aria-hidden="true">${initials(userName, userId)}</span>
      <span class="kb-shell__who">
        <span class="kb-shell__name">${userName}</span>
        <span class="kb-shell__role">${roleName}, ${userId}</span>
      </span>
      ${onAccount ? html`<${Button} variant="ghost" onClick=${onAccount}>Mi cuenta<//>` : null}
      <${Button} variant="ghost" onClick=${onSignOut}>Salir<//>
    </div>
  </div>`;
}
