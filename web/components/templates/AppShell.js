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
  return html`<div class="grid grid-cols-[var(--kb-nav-width)_minmax(0,1fr)] grid-rows-[var(--kb-topbar-height)_auto_1fr] min-h-[100vh] [background:linear-gradient(to_right,var(--kb-nav)_var(--kb-nav-width),transparent_var(--kb-nav-width))] [grid-template-areas:'side_topbar'_'side_notice'_'side_main'] max-[63.98rem]:grid-cols-[minmax(0,1fr)] max-[63.98rem]:grid-rows-[var(--kb-topbar-height)_auto_1fr] max-[63.98rem]:[background:none] max-[63.98rem]:[grid-template-areas:'topbar'_'notice'_'main']">
    <aside class="sticky top-0 h-[100vh] overflow-y-auto bg-nav [grid-area:side] [scrollbar-color:var(--kb-nav-active)_transparent] [scrollbar-width:thin] max-[63.98rem]:hidden">${nav('nav', undefined)}</aside>
    <dialog
      class="h-[100dvh] max-h-none max-w-none w-[min(18rem,86vw)] m-0 p-0 overflow-y-auto border-0 bg-nav [scrollbar-color:var(--kb-nav-active)_transparent] [scrollbar-width:thin] [&::backdrop]:bg-backdrop open:animate-drawer-in"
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
    <header class="items-center flex gap-4 py-0 px-8 border-b border-b-line bg-surface [grid-area:topbar] max-[63.98rem]:sticky max-[63.98rem]:top-0 max-[63.98rem]:z-10 max-[36rem]:gap-2 max-[63.98rem]:px-4">
      <button
        type="button"
        class="items-center hidden flex-none gap-2 min-h-control py-0 px-3 border border-line rounded-control bg-transparent text-ink font-semibold cursor-pointer max-[63.98rem]:inline-flex max-[36rem]:justify-center max-[36rem]:w-control max-[36rem]:p-0 hover:bg-sunken"
        aria-label="Menú"
        aria-haspopup="dialog"
        aria-controls="kb-menu"
        ref=${opener}
        onClick=${() => menu.current?.showModal()}
      >
        <${Icon} name="menu" size=${20} />
        <span class="max-[36rem]:hidden">Menú</span>
      </button>
      <div class="flex flex-1 min-w-0" role="search" aria-label="Buscar en la base">
        <${GlobalSearch} find=${search.find} onGo=${search.onGo} allPath=${search.allPath} />
      </div>
      <${ThemeSwitch} value=${theme} onChange=${onTheme} />
    </header>
    ${
      notice
        ? html`<div class="py-3 px-8 border-warn rounded-none [border-width:0_0_1px] border-solid bg-warn-tint [grid-area:notice] [&_p]:m-0 max-[63.98rem]:px-4" role="status">
            <p>${notice.text}${notice.action ? html` <${Link} to=${notice.action.to}>${notice.action.label}<//>` : null}</p>
          </div>`
        : null
    }
    <main class="min-w-0 p-8 [grid-area:main] max-[63.98rem]:px-4 max-[63.98rem]:py-6">
      ${
        crumbs.length
          ? html`<nav class="mb-2 [&_ol]:flex [&_ol]:flex-wrap [&_ol]:gap-y-1 [&_ol]:gap-x-2 [&_li]:items-center [&_li]:inline-flex [&_li]:gap-2 [&_li_+_li::before]:[content:'›'_/_''] [&_ol]:m-0 [&_ol]:p-0 [&_ol]:list-none [&_[aria-current='page']]:wrap-anywhere [&_ol]:text-caption [&_li]:text-ink-subtle [&_a]:text-ink-muted [&_a]:no-underline [&_a:hover]:text-action [&_a:hover]:underline [&_[aria-current='page']]:text-ink [&_[aria-current='page']]:font-semibold" aria-label="Migas">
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
