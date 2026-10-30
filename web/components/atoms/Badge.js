// @ts-check
import { html } from '../../core/html.js';

/** @typedef {'neutral' | 'ok' | 'warn' | 'danger'} Tone */

/**
 * A short state next to a value: whether a user is active, the result of an operation.
 * @param {{ tone?: Tone, children: import('preact').ComponentChildren }} props
 */
export function Badge({ tone = 'neutral', children }) {
  return html`<span class=${`kb-badge kb-badge--${tone}`}>${children}</span>`;
}
