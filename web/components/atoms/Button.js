// @ts-check
import { html } from '../../core/html.js';
import { SPINNER } from './Spinner.js';

/** @typedef {'primary' | 'secondary' | 'danger' | 'ghost' | 'nav'} ButtonVariant */

/** What every button shares; while busy it shows it is working, and disabled it says it does not take clicks. */
const BUTTON =
  'inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-control border font-semibold no-underline transition-[background-color,border-color,color] disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-progress aria-disabled:opacity-60';

/** Each variant, written whole so Tailwind finds it (SC-2026-042). `nav` is the ghost of the navy side navigation. */
const VARIANTS = {
  primary: 'border-transparent bg-action text-on-action not-disabled:hover:bg-action-strong',
  secondary: 'border-line-control bg-surface text-ink not-disabled:hover:border-ink-muted not-disabled:hover:bg-sunken',
  danger: 'border-transparent bg-danger text-on-action not-disabled:hover:bg-[color-mix(in_srgb,var(--kb-danger)_85%,var(--kb-ink))]',
  ghost: 'border-transparent bg-transparent text-action not-disabled:hover:bg-action-tint',
  nav: 'border-transparent bg-transparent text-nav-ink hover:bg-nav-active',
};

/** 40 px, or 32 px for the actions inside a row of a table; the navy one is narrower. */
const SIZES = {
  md: 'min-h-control px-4 py-2',
  sm: 'min-h-control-sm px-3 py-1 text-sm/5',
  nav: 'min-h-control px-2 py-2',
};

/**
 * The classes of a button, also for a link that looks like one (Link).
 * @param {ButtonVariant} variant
 * @param {'md' | 'sm'} [size]
 */
export function buttonClass(variant, size = 'md') {
  return `${BUTTON} ${variant === 'nav' ? SIZES.nav : SIZES[size]} ${VARIANTS[variant]}`;
}

/**
 * A button. While `busy` it shows that it is working and ignores clicks, but it is not disabled: a
 * disabled button drops the focus to the page. The forms ignore a second Enter meanwhile. `sm` (32 px
 * instead of 40) is for the actions inside a row of a table.
 * @param {{
 *   children?: import('preact').ComponentChildren,
 *   type?: 'button' | 'submit',
 *   variant?: ButtonVariant,
 *   size?: 'md' | 'sm',
 *   disabled?: boolean,
 *   busy?: boolean,
 *   onClick?: () => void,
 * }} props
 */
export function Button({ children, type = 'button', variant = 'primary', size = 'md', disabled = false, busy = false, onClick }) {
  const wait = (/** @type {Event} */ event) => event.preventDefault();
  return html`<button
    type=${type}
    class=${buttonClass(variant, size)}
    disabled=${disabled}
    aria-disabled=${busy ? 'true' : undefined}
    aria-busy=${busy ? 'true' : undefined}
    onClick=${busy ? wait : onClick}
  >
    ${busy ? html`<span class=${SPINNER.sm} aria-hidden="true"></span>` : null}${children}
  </button>`;
}
