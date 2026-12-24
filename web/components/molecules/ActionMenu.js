// @ts-check
import { PANEL_HREF, linkTo } from '../../core/router.js';
import { html, useEffect, useRef, useState } from '../../core/html.js';
import { menuKey } from '../../core/menu.js';
import { Icon } from '../atoms/Icon.js';

/** The width the menu needs to its left (its 15 rem and a margin), in CSS pixels. */
const MENU_ROOM = 264;

/**
 * @typedef {{ key: string, label: string, onSelect?: () => void, to?: string, danger?: boolean }} MenuItem
 *   An action of the menu: it runs `onSelect`, or goes to the page `to` of the panel. `danger` marks what deletes or
 *   takes away; its confirmation is still the page's.
 */

/**
 * «Más acciones» (SC-2026-039): the actions of a page that are rare or take something away, behind one button, so
 * the main action stands out. The menu button pattern of WAI-ARIA: the button says whether the menu is open; opening
 * it puts the focus on the first item; the arrows, Home and End move; Escape closes and gives the focus back; Tab or a
 * click outside closes. No action is lost: each item is a button or a link with its own name.
 * `icon` is the one of the button (SC-2026-042): «Crear» opens the forms that create, and on a narrow screen its button
 * keeps only the icon, named by its label.
 * @param {{ items: MenuItem[], label?: string, id: string, icon?: import('../atoms/Icon.js').IconName }} props
 */
export function ActionMenu({ items, label = 'Más acciones', id, icon = 'mas' }) {
  const [open, setOpen] = useState(false);
  // Near the left edge (a phone), the menu grows to the right: aligned to the button's end, it would leave the screen.
  const [fromStart, setFromStart] = useState(false);
  const button = useRef(/** @type {HTMLButtonElement | null} */ (null));
  const list = useRef(/** @type {HTMLUListElement | null} */ (null));
  const entries = () => /** @type {HTMLElement[]} */ ([...(list.current?.querySelectorAll('[role="menuitem"]') ?? [])]);

  useEffect(() => {
    if (!open) return undefined;
    entries()[0]?.focus();
    const outside = (/** @type {MouseEvent} */ event) => {
      const target = /** @type {Node | null} */ (event.target);
      if (!list.current?.contains(target) && !button.current?.contains(target)) setOpen(false);
    };
    document.addEventListener('mousedown', outside);
    return () => document.removeEventListener('mousedown', outside);
  }, [open]);

  const close = (/** @type {boolean} */ refocus) => {
    setOpen(false);
    if (refocus) button.current?.focus();
  };
  const onKeyDown = (/** @type {KeyboardEvent} */ event) => {
    const items = entries();
    const move = menuKey(event.key, items.indexOf(/** @type {HTMLElement} */ (document.activeElement)), items.length);
    if (!move) return;
    if (move.kind === 'move') {
      event.preventDefault();
      items[move.index]?.focus();
      return;
    }
    if (move.refocus) event.preventDefault();
    close(move.refocus);
  };
  const choose = (/** @type {MenuItem} */ item) => {
    close(true);
    item.onSelect?.();
  };

  if (!items.length) return null;
  return html`<div class="relative inline-flex">
    <button
      type="button"
      class="inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!"
      aria-label=${label}
      aria-haspopup="menu"
      aria-expanded=${open ? 'true' : 'false'}
      aria-controls=${id}
      ref=${button}
      onClick=${() => {
        setFromStart((button.current?.getBoundingClientRect().right ?? Number.POSITIVE_INFINITY) < MENU_ROOM);
        setOpen(!open);
      }}
    >
      <${Icon} name=${icon} />
      <span class=${icon === 'crear' ? 'max-[40rem]:hidden' : undefined}>${label}</span>
    </button>
    <ul
      class=${fromStart ? 'absolute [top:calc(100%_+_4px)] z-30 right-auto left-0 grid gap-px min-w-56 p-1 list-none border rounded-lg border-linea bg-superficie shadow-alta [&[hidden]]:hidden [&:not([hidden])]:animate-cae' : 'absolute [top:calc(100%_+_4px)] right-0 z-30 grid gap-px min-w-56 p-1 list-none border rounded-lg border-linea bg-superficie shadow-alta [&[hidden]]:hidden [&:not([hidden])]:animate-cae'}
      role="menu" id=${id} aria-label=${label} hidden=${!open} ref=${list} onKeyDown=${onKeyDown}>
      ${items.map(
        (item) => html`<li key=${item.key} role="none">
          ${
            item.to
              ? html`<a
                  role="menuitem"
                  class=${item.danger ? 'block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start no-underline text-error focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-error' : 'block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start text-tinta no-underline focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-tinta'}
                  href=${PANEL_HREF}
                  tabindex="-1"
                  onClick=${(/** @type {MouseEvent} */ event) => {
                    close(false);
                    linkTo(item.to ?? '/')(event);
                  }}
                  >${item.label}</a
                >`
              : html`<button
                  type="button"
                  role="menuitem"
                  class=${item.danger ? 'block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start no-underline text-error focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-error' : 'block w-full px-2.5 py-1.5 border-0 rounded-lg bg-transparent text-start text-tinta no-underline focus-visible:-outline-offset-2 hover:bg-hundido focus-visible:bg-hundido hover:text-tinta'}
                  tabindex="-1"
                  onClick=${() => choose(item)}
                >
                  ${item.label}
                </button>`
          }
        </li>`,
      )}
    </ul>
  </div>`;
}
