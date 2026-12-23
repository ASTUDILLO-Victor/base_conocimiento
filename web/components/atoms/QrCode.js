// @ts-check
import { html } from '../../core/html.js';

/**
 * A QR code from the path the server draws (ADR-023). Always black on white, in light or dark mode: it is what
 * phone cameras read, and the white border is the quiet zone the reader needs around it.
 * @param {{ side: number, path: string, label: string }} props
 */
export function QrCode({ side, path, label }) {
  return html`<svg class="block h-auto w-56 max-w-full rounded-control" viewBox=${`0 0 ${side} ${side}`} role="img" aria-label=${label} shape-rendering="crispEdges">
    <rect width=${side} height=${side} fill="#ffffff" />
    <path d=${path} fill="#000000" />
  </svg>`;
}
