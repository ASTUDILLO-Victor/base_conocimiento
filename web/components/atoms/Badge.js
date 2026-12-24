// @ts-check
import { html } from '../../core/html.js';

/** @typedef {'neutral' | 'info' | 'ok' | 'warn' | 'danger' | 'brand'} Tone */

/** The classes of each tone. @type {Record<Tone, string>} */
const TONES = {
  neutral: 'inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-hundido text-nota font-medium whitespace-nowrap text-suave',
  info: 'inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-accion-tenue text-nota font-medium whitespace-nowrap text-accion-2',
  ok: 'inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-ok-tenue text-nota font-medium whitespace-nowrap text-ok',
  warn: 'inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-aviso-tenue text-nota font-medium whitespace-nowrap text-aviso',
  danger: 'inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-error-tenue text-nota font-medium whitespace-nowrap text-error',
  brand: 'inline-flex items-center gap-1.5 min-h-5 px-2 rounded-full bg-accion text-nota font-medium whitespace-nowrap text-accion-texto',
};

/**
 * A short label next to a value, in one of the six tones of the design system. A state (whether a user
 * is active, where a proposal stands) carries `dot`: the dot and the word say it together, never the
 * color alone.
 * @param {{ tone?: Tone, dot?: boolean, children: import('preact').ComponentChildren }} props
 */
export function Badge({ tone = 'neutral', dot = false, children }) {
  return html`<span class=${TONES[tone]}>${dot ? html`<span class="w-1.5 h-1.5 rounded-full bg-current shrink-0" aria-hidden="true"></span>` : null}${children}</span>`;
}
