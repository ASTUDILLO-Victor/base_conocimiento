// @ts-check
import { focusPageTitle } from '../../core/focus.js';
import { html, useEffect, useRef } from '../../core/html.js';
import { preferences, toggleFolded } from '../../core/preferences.js';
import { PANEL_HREF, linkTo } from '../../core/router.js';
import { useStore } from '../../core/store.js';
import { Icon } from '../atoms/Icon.js';
import { Link } from '../atoms/Link.js';
import { ActionMenu } from '../molecules/ActionMenu.js';
import { ThemeSwitch } from '../molecules/ThemeSwitch.js';
import { GlobalSearch } from '../organisms/GlobalSearch.js';
import { SideNav } from '../organisms/SideNav.js';
import { PAGE_TITLE } from './PageTemplate.js';

/**
 * «Saltar al contenido» (SC-2026-042, step F): the first stop of Tab, out of sight until it has the focus; it takes the
 * focus to the title of the page, past the menu and the top bar, as going to another page does.
 * @param {MouseEvent} event
 */
export function skipToContent(event) {
  event.preventDefault();
  focusPageTitle(document, PAGE_TITLE);
}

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
 *
 * The redesign (SC-2026-042) puts the trail in the top bar, «Crear» beside the search with the forms the role
 * reaches (`creates`), which the search also offers with the sections, folds the menu to its icons when the person
 * chose so, and gives the page the color of its section. The bell (SC-2026-051) opens «Avisos», with how many are unread.
 * @param {{
 *   groups: Array<{ group?: string, items: import('../../routes.js').NavItem[] }>,
 *   crumbs?: Array<{ label: string, to?: string }>,
 *   counts?: Record<string, { value: number, second?: number, text: string }>,
 *   creates?: Array<{ path: string, label: string }>,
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
 *   unread?: number,
 *   children: import('preact').ComponentChildren,
 * }} props
 */
export function AppShell({
  groups,
  crumbs = [],
  counts = {},
  creates = [],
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
  unread = 0,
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
  // What the person chose for the menu in this browser (SC-2026-042): the shell reads it, the menu shows it.
  const folded = useStore(preferences, (state) => state.folded);
  const pinned = useStore(preferences, (state) => state.pinned);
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
      folded=${folded && !onClose}
      onFold=${toggleFolded}
      pinned=${pinned}
    />`;
  // What the search offers before anything is written: the sections of the menu and the forms of «Crear».
  const shortcuts = [
    ...groups.flatMap((group) => group.items.map((item) => ({ group: 'Ir a', label: item.label, path: item.path }))),
    ...creates.map((one) => ({ group: 'Crear', ...one })),
  ];
  return html`<div class="grid min-h-dvh [grid-template:'side_topbar'_3.25rem_'side_notice'_auto_'side_main'_1fr_/_14.25rem_minmax(0,_1fr)] print:block [&[data-menu=plegado]]:[grid-template-columns:4.5rem_minmax(0,_1fr)] max-[59.99rem]:[grid-template:'topbar'_3.25rem_'notice'_auto_'main'_1fr_/_minmax(0,_1fr)] max-[59.99rem]:[&[data-menu=plegado]]:[grid-template:'topbar'_3.25rem_'notice'_auto_'main'_1fr_/_minmax(0,_1fr)]" data-menu=${folded ? 'plegado' : undefined}>
    <a href=${PANEL_HREF} class="fixed top-3 left-3 z-50 px-3 py-2 rounded-lg bg-superficie font-semibold text-accion shadow-alta -translate-y-24 focus:translate-y-0 print:hidden" onClick=${skipToContent}>Saltar al contenido</a>
    <aside class="sticky top-2.5 m-2.5 mr-0 overflow-y-auto rounded-xl [background:linear-gradient(175deg,_var(--menu-2),_var(--menu-1)_70%)] shadow-alta [height:calc(100dvh_-_1.25rem)] [grid-area:side] max-[59.99rem]:hidden print:hidden!">${nav('nav', undefined)}</aside>
    <dialog
      class="h-dvh max-w-none m-0 p-0 overflow-y-auto border-0 [border-top-right-radius:var(--radius-xl)] [border-bottom-right-radius:var(--radius-xl)] [background:linear-gradient(170deg,_var(--menu-2),_var(--menu-1)_62%)] [max-height:none] [width:min(16rem,_86vw)] backdrop:bg-velo open:animate-[cajon_0.22s_var(--ease-suave)_both]"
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
    <header class="sticky top-0 z-20 flex items-center gap-2 px-5 bg-fondo/75 backdrop-blur-md [grid-area:topbar] max-[40rem]:gap-1.5 max-[59.99rem]:px-4 max-[40rem]:px-3 print:hidden!">
      <button
        type="button"
        class="hidden items-center gap-2 min-h-8.5 px-2.5 border rounded-lg border-linea bg-transparent font-semibold shrink-0 max-[59.99rem]:inline-flex max-[40rem]:justify-center max-[40rem]:w-9 max-[40rem]:px-0 hover:bg-hundido"
        aria-label="Menú"
        aria-haspopup="dialog"
        aria-controls="kb-menu"
        ref=${opener}
        onClick=${() => menu.current?.showModal()}
      >
        <${Icon} name="menu" size=${20} />
        <span class="max-[40rem]:hidden">Menú</span>
      </button>
      ${
        crumbs.length
          ? html`<nav class="flex-1 min-w-0 max-[59.99rem]:[&_li:not(:last-child)]:hidden max-[59.99rem]:[&_li::before]:hidden max-[79.99rem]:[&_li:not(:nth-last-child(-n+2))]:hidden max-[79.99rem]:[&_li:nth-last-child(2)::before]:hidden [&_ol]:flex [&_ol]:items-center [&_ol]:gap-1.5 [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1.5 [&_li]:last:[flex-shrink:1] [&_li+li::before]:[content:var(--texto-barra)] [&_li]:last:min-w-0 [&_ol]:p-0 [&_ol]:list-none [&_ol]:overflow-hidden [&_[aria-current=page]]:overflow-hidden [&_ol]:text-nota [&_ol]:whitespace-nowrap [&_li]:text-tenue [&_li+li::before]:text-linea [&_a]:text-suave [&_a]:no-underline [&_a]:hover:text-accion [&_a]:hover:underline [&_[aria-current=page]]:font-semibold [&_[aria-current=page]]:text-ellipsis [&_[aria-current=page]]:whitespace-nowrap [&_[aria-current=page]]:text-tinta [&_li]:shrink-0" aria-label="Migas">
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
          : html`<span class="flex-1 min-w-0 max-[59.99rem]:[&_li:not(:last-child)]:hidden max-[59.99rem]:[&_li::before]:hidden max-[79.99rem]:[&_li:not(:nth-last-child(-n+2))]:hidden max-[79.99rem]:[&_li:nth-last-child(2)::before]:hidden [&_ol]:flex [&_ol]:items-center [&_ol]:gap-1.5 [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1.5 [&_li]:last:[flex-shrink:1] [&_li+li::before]:[content:var(--texto-barra)] [&_li]:last:min-w-0 [&_ol]:p-0 [&_ol]:list-none [&_ol]:overflow-hidden [&_[aria-current=page]]:overflow-hidden [&_ol]:text-nota [&_ol]:whitespace-nowrap [&_li]:text-tenue [&_li+li::before]:text-linea [&_a]:text-suave [&_a]:no-underline [&_a]:hover:text-accion [&_a]:hover:underline [&_[aria-current=page]]:font-semibold [&_[aria-current=page]]:text-ellipsis [&_[aria-current=page]]:whitespace-nowrap [&_[aria-current=page]]:text-tinta [&_li]:shrink-0"></span>`
      }
      <div class="flex [flex-shrink:1] w-full max-w-68 min-w-9 ml-auto max-[40rem]:justify-center max-[40rem]:w-9 max-[40rem]:px-0" role="search" aria-label="Buscar en la base">
        <${GlobalSearch} find=${search.find} onGo=${search.onGo} allPath=${search.allPath} shortcuts=${shortcuts} />
      </div>
      <${ActionMenu} id="menu-crear" label="Crear" icon="crear" items=${creates.map((one) => ({ key: one.path, label: one.label, to: one.path }))} />
      <a
        href=${PANEL_HREF}
        onClick=${linkTo('/avisos')}
        class="relative inline-flex items-center justify-center h-7.5 w-7.5 border border-transparent rounded-md bg-transparent text-tenue transition-colors hover:text-tinta shrink-0"
        aria-label=${unread ? `Avisos: ${unread} sin leer` : 'Avisos'}
        aria-current=${current === '/avisos' ? 'page' : undefined}
      >
        <${Icon} name="campana" size=${18} />
        ${unread ? html`<span key=${unread} class="absolute -top-0.5 right-0 min-w-4 px-1 rounded-full bg-marca leading-4 text-[0.6875rem] font-semibold tabular-nums text-center text-marca-tinta animate-salta" aria-hidden="true">${unread > 99 ? '99+' : unread}</span>` : null}
      </a>
      <${ThemeSwitch} value=${theme} onChange=${onTheme} />
    </header>
    ${
      notice
        ? html`<div class="group/banner-warn py-2.5 px-5 border-t-0 border-x-0 rounded-none bg-aviso-tenue [grid-area:notice] max-[59.99rem]:px-4" role="status">
            <p>${notice.text}${notice.action ? html` <${Link} to=${notice.action.to}>${notice.action.label}<//>` : null}</p>
          </div>`
        : null
    }
    <main class="min-w-0 px-5 pt-1.5 pb-10 [grid-area:main] max-[59.99rem]:px-4 max-[40rem]:px-3" data-seccion=${page.split('/')[1] || 'inicio'}>
      ${children}
    </main>
  </div>`;
}
