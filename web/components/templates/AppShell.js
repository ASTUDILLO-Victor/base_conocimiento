// @ts-check
import { PANEL_HREF, linkTo } from '../../core/router.js';
import { html, useEffect, useRef } from '../../core/html.js';
import { Icon } from '../atoms/Icon.js';
import { Link } from '../atoms/Link.js';
import { ThemeSwitch } from '../molecules/ThemeSwitch.js';
import { GlobalSearch } from '../organisms/GlobalSearch.js';
import { SideNav } from '../organisms/SideNav.js';

/**
 * The frame of every page behind the session: the navy navigation with its groups, what waits in each section and
 * who is signed in at its foot; the top bar with the search of the whole base (Ctrl K) and the theme (SC-2026-036);
 * a notice under it when there is one (the token of the session about to expire), and the page with its trail on
 * top (the last part is the page itself, without a link). `onAccount`, when the session was opened with a password,
 * opens «Mi cuenta».
 *
 * On a narrow screen (SC-2026-039) the navigation leaves the side: «Menú», at the start of the top bar, opens it as a
 * modal panel. Escape, the backdrop and «Cerrar el menú» close it; going to another page closes it too, and the focus
 * goes back to «Menú».
 * @param {{
 *   groups: Array<{ group?: string, items: import('../../routes.js').NavItem[] }>,
 *   crumbs?: Array<{ label: string, to?: string }>,
 *   counts?: Record<string, { value: number, second?: number, text: string }>,
 *   current: string,
 *   userName: string,
 *   userId: string,
 *   roleName: string,
 *   notice?: { text: string, action?: { to: string, label: string } },
 *   search: { find: (text: string) => Promise<import('../../core/global-search.js').SearchResult[]>, onGo: (path: string) => void, allPath: (text: string) => string },
 *   theme: import('../../core/theme.js').ThemeChoice,
 *   onTheme: (choice: import('../../core/theme.js').ThemeChoice) => void,
 *   onSignOut: () => void,
 *   onAccount?: () => void,
 *   children: import('preact').ComponentChildren,
 * }} props
 */
export function AppShell({
  groups,
  crumbs = [],
  counts = {},
  current,
  userName,
  userId,
  roleName,
  notice,
  search,
  theme,
  onTheme,
  onSignOut,
  onAccount,
  children,
}) {
  const page = current.split('?')[0] ?? current;
  const isCurrent = (/** @type {string} */ path) => (path === '/' ? page === '/' : page === path || page.startsWith(`${path}/`));
  const menu = useRef(/** @type {HTMLDialogElement | null} */ (null));
  const opener = useRef(/** @type {HTMLButtonElement | null} */ (null));
  const closeMenu = () => {
    if (menu.current?.open) menu.current.close();
  };
  useEffect(closeMenu, [current]);
  const nav = (/** @type {string} */ idPrefix, /** @type {(() => void) | undefined} */ onClose) =>
    html`<${SideNav}
      idPrefix=${idPrefix}
      groups=${groups}
      counts=${counts}
      isCurrent=${isCurrent}
      userName=${userName}
      userId=${userId}
      roleName=${roleName}
      onSignOut=${onSignOut}
      onAccount=${onAccount}
      onClose=${onClose}
    />`;
  return html`<div class="kb-shell">
    <aside class="kb-shell__side">${nav('nav', undefined)}</aside>
    <dialog
      class="kb-drawer"
      id="kb-menu"
      aria-label="Menú"
      ref=${menu}
      onClick=${(/** @type {MouseEvent} */ event) => {
        if (event.target === event.currentTarget) closeMenu();
      }}
      onClose=${() => opener.current?.focus()}
    >
      ${nav('menu', closeMenu)}
    </dialog>
    <header class="kb-shell__topbar">
      <button
        type="button"
        class="kb-shell__menu"
        aria-label="Menú"
        aria-haspopup="dialog"
        aria-controls="kb-menu"
        ref=${opener}
        onClick=${() => menu.current?.showModal()}
      >
        <${Icon} name="menu" size=${20} />
        <span class="kb-shell__menu-label">Menú</span>
      </button>
      <div class="kb-shell__find" role="search" aria-label="Buscar en la base">
        <${GlobalSearch} find=${search.find} onGo=${search.onGo} allPath=${search.allPath} />
      </div>
      <${ThemeSwitch} value=${theme} onChange=${onTheme} />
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
                          ? html`<a href=${PANEL_HREF} onClick=${linkTo(crumb.to)}>${crumb.label}</a>`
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
