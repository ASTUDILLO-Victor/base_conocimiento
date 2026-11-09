// @ts-check
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';

/** @type {Record<string, { tone: import('../atoms/Badge.js').Tone, label: string }>} */
const LOOK = {
  pendiente: { tone: 'warn', label: 'Pendiente' },
  aprobada: { tone: 'ok', label: 'Aprobada' },
  rechazada: { tone: 'neutral', label: 'Rechazada' },
};

/** Where a proposal stands (`estado_propuesta`). @param {{ value: unknown }} props */
export function ProposalState({ value }) {
  const look = typeof value === 'string' ? LOOK[value] : undefined;
  return look ? html`<${Badge} tone=${look.tone} dot>${look.label}<//>` : String(value ?? '—');
}
