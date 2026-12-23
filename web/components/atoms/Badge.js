// @ts-check
import { html } from '../../core/html.js';

/** @typedef {'neutral' | 'info' | 'ok' | 'warn' | 'danger' | 'brand'} Tone */

/** The look of each tone, each class written whole so Tailwind finds it (SC-2026-042). */
export const BADGE_TONES = {
  neutral: 'border-line bg-sunken text-ink-muted',
  info: 'border-transparent bg-action-tint text-action',
  ok: 'border-transparent bg-ok-tint text-ok',
  warn: 'border-transparent bg-warn-tint text-warn',
  danger: 'border-transparent bg-danger-tint text-danger',
  brand: 'border-transparent bg-nav text-nav-ink',
};

/**
 * A short label next to a value, in one of the six tones of the design system. A state (whether a user
 * is active, where a proposal stands) carries `dot`: the dot and the word say it together, never the
 * color alone.
 * @param {{ tone?: Tone, dot?: boolean, children: import('preact').ComponentChildren }} props
 */
export function Badge({ tone = 'neutral', dot = false, children }) {
  return html`<span class=${`inline-flex min-h-6 items-center gap-1 whitespace-nowrap rounded-badge border px-2 text-caption font-medium ${BADGE_TONES[tone]}`}
    >${dot ? html`<span class="size-1.5 flex-none rounded-pill bg-current" aria-hidden="true"></span>` : null}${children}</span
  >`;
}
