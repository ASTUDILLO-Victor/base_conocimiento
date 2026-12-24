// @ts-check
import { html } from '../../core/html.js';

/** @typedef {'neutral' | 'info' | 'ok' | 'warn' | 'danger' | 'brand'} Tone */

/**
 * A short label next to a value, in one of the six tones of the design system. A state (whether a user
 * is active, where a proposal stands) carries `dot`: the dot and the word say it together, never the
 * color alone.
 * @param {{ tone?: Tone, dot?: boolean, children: import('preact').ComponentChildren }} props
 */
export function Badge({ tone = 'neutral', dot = false, children }) {
  return html`<span class=${`kb-badge kb-badge--${tone}`}>${dot ? html`<span class="kb-badge__dot" aria-hidden="true"></span>` : null}${children}</span>`;
}
