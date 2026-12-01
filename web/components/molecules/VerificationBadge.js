// @ts-check
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';

/** @type {Record<string, { tone: import('../atoms/Badge.js').Tone, label: string }>} */
const LOOK = {
  verificado: { tone: 'ok', label: 'Verificada' },
  pendiente: { tone: 'warn', label: 'Pendiente' },
  devuelta: { tone: 'danger', label: 'Devuelta' },
  'no-verificable': { tone: 'neutral', label: 'No verificable' },
};

/** Whether a reviewer checked an entry (`verificacion`). @param {{ value: unknown }} props */
export function VerificationBadge({ value }) {
  const look = typeof value === 'string' ? LOOK[value] : undefined;
  if (look) return html`<${Badge} tone=${look.tone} dot>${look.label}<//>`;
  return typeof value === 'string' && value ? value : '—';
}
