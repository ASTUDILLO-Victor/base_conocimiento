// @ts-check
import { PANEL_HREF, linkTo } from '../../core/router.js';
import { html, useEffect, useRef, useState } from '../../core/html.js';
import { menuKey } from '../../core/menu.js';
import { buttonClass } from '../atoms/Button.js';
import { Icon } from '../atoms/Icon.js';

/** The width the menu needs to its left (its 15 rem and a margin), in CSS pixels. */
const MENU_ROOM = 264;

/** The list under the button: toward the left of the button, or from its left edge when there is no room there. */
const LIST =
  'absolute top-[calc(100%+var(--kb-space-1))] z-20 m-0 grid min-w-60 list-none gap-0.5 rounded-control border border-line bg-surface p-1 shadow-md [&[hidden]]:hidden';
/** An action of the list; the one that deletes or cannot be undone is red. */
const ITEM =
  'block w-full cursor-pointer rounded-[calc(var(--kb-radius-control)-4px)] border-0 bg-transparent px-3 py-2 text-start no-underline hover:bg-sunken focus-visible:bg-sunken focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus';
const ITEM_TONE = { plain: `${ITEM} text-ink`, danger: `${ITEM} text-danger` };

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
 * @param {{ items: MenuItem[], label?: string, id: string }} props
 */
export function ActionMenu({ items, label = 'Más acciones', id }) {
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
      class=${buttonClass('secondary')}
      aria-haspopup="menu"
      aria-expanded=${open ? 'true' : 'false'}
      aria-controls=${id}
      ref=${button}
      onClick=${() => {
        setFromStart((button.current?.getBoundingClientRect().right ?? Number.POSITIVE_INFINITY) < MENU_ROOM);
        setOpen(!open);
      }}
    >
      <${Icon} name="mas" size=${18} />
      <span>${label}</span>
    </button>
    <ul
      class=${fromStart ? `${LIST} start-0` : `${LIST} end-0`}
      role="menu" id=${id} aria-label=${label} hidden=${!open} ref=${list} onKeyDown=${onKeyDown}>
      ${items.map(
        (item) => html`<li key=${item.key} role="none">
          ${
            item.to
              ? html`<a
                  role="menuitem"
                  class=${item.danger ? ITEM_TONE.danger : ITEM_TONE.plain}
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
                  class=${item.danger ? ITEM_TONE.danger : ITEM_TONE.plain}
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
