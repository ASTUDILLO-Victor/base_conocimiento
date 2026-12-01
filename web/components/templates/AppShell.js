// @ts-check
import { html, useState } from '../../core/html.js';
import { initials } from '../../core/shell.js';
import { Button } from '../atoms/Button.js';
import { Icon } from '../atoms/Icon.js';
import { Link } from '../atoms/Link.js';

/**
 * The frame of every page behind the session: the navy side navigation with its groups, what waits in
 * each section and who is signed in at its foot; the top bar with the search of entries; a notice
 * under it when there is one (the token of the session about to expire), and the page with its trail
 * on top (the last part is the page itself, without a link). `onAccount`, when the session was opened with
 * a password, opens «Mi cuenta».
 * @param {{
 *   groups: Array<{ group?: string, items: import('../../routes.js').NavItem[] }>,
 *   crumbs?: Array<{ label: string, to?: string }>,
 *   counts?: Record<string, { value: number, second?: number, text: string }>,
 *   current: string,
 *   userName: string,
 *   userId: string,
 *   roleName: string,
 *   notice?: { text: string, action?: { to: string, label: string } },
 *   onSearch: (text: string) => void,
 *   onSignOut: () => void,
 *   onAccount?: () => void,
 *   children: import('preact').ComponentChildren,
 * }} props
 */
export function AppShell({ groups, crumbs = [], counts = {}, current, userName, userId, roleName, notice, onSearch, onSignOut, onAccount, children }) {
  const [text, setText] = useState('');
  const page = current.split('?')[0] ?? current;
  const isCurrent = (/** @type {string} */ path) => (path === '/' ? page === '/' : page === path || page.startsWith(`${path}/`));
  const search = (/** @type {Event} */ event) => {
    event.preventDefault();
    onSearch(text);
  };
  return html`<div class="kb-shell">
    <aside class="kb-shell__side">
      <p class="kb-shell__brand">
        <span class="kb-shell__brand-name">Viamatica</span>
        <span class="kb-shell__product">Base de conocimiento</span>
      </p>
      <nav class="kb-shell__nav" aria-label="Secciones">
        ${groups.map(
          (group, index) => html`<div class="kb-shell__group" key=${group.group ?? `grupo-${index}`}>
            ${group.group ? html`<p class="kb-shell__group-name" id=${`nav-grupo-${index}`}>${group.group}</p>` : null}
            <ul aria-labelledby=${group.group ? `nav-grupo-${index}` : undefined}>
              ${group.items.map((item) => {
                const count = counts[item.path];
                return html`<li key=${item.path}>
                  <a
                    class="kb-shell__link"
                    href=${`#${item.path}`}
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
          <span class="kb-shell__role">${roleName} · ${userId}</span>
        </span>
        ${onAccount ? html`<${Button} variant="ghost" onClick=${onAccount}>Mi cuenta<//>` : null}
        <${Button} variant="ghost" onClick=${onSignOut}>Salir<//>
      </div>
    </aside>
    <header class="kb-shell__topbar">
      <form class="kb-shell__search" role="search" aria-label="Buscar entradas" onSubmit=${search}>
        <label class="kb-visually-hidden" for="kb-buscar">Buscar en las entradas</label>
        <${Icon} name="buscar" />
        <input
          id="kb-buscar"
          class="kb-shell__search-input"
          type="search"
          value=${text}
          onInput=${(/** @type {Event} */ event) => setText(/** @type {HTMLInputElement} */ (event.currentTarget).value)}
          placeholder="Buscar entradas por texto"
          maxlength="500"
          autocomplete="off"
        />
      </form>
    </header>
    ${
      notice
        ? html`<div class="kb-shell__notice kb-banner kb-banner--warn" role="status">
            <p>${notice.text}${notice.action ? html` <${Link} to=${notice.action.to}>${notice.action.label}<//>` : null}</p>
          </div>`
        : null
    }
    <main class="kb-shell__main">
      ${
        crumbs.length
          ? html`<nav class="kb-crumbs" aria-label="Migas">
              <ol>
                ${crumbs.map(
                  (crumb, index) => html`<li key=${`${index}-${crumb.label}`}>
                    ${
                      index === crumbs.length - 1
                        ? html`<span aria-current="page">${crumb.label}</span>`
                        : crumb.to
                          ? html`<a href=${`#${crumb.to}`}>${crumb.label}</a>`
                          : html`<span>${crumb.label}</span>`
                    }
                  </li>`,
                )}
              </ol>
            </nav>`
          : null
      }
      ${children}
    </main>
  </div>`;
}
