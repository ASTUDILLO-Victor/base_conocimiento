// @ts-check
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';

/** @type {Record<string, { tone: import('../atoms/Badge.js').Tone, label: string }>} */
const LOOK = {
  verificada: { tone: 'ok', label: 'Verificada' },
  'sin-verificar': { tone: 'warn', label: 'Sin verificar' },
  devuelta: { tone: 'danger', label: 'Devuelta' },
  catalogo: { tone: 'info', label: 'Catálogo' },
  referencia: { tone: 'neutral', label: 'Referencia' },
};

/**
 * How far to lean on an entry (`confianza`, SC-2026-021): a person verified it, nobody did yet, it went back to its
 * author, it is catalog or a reference.
 * @param {{ value: unknown }} props
 */
export function ConfidenceBadge({ value }) {
  const look = typeof value === 'string' ? LOOK[value] : undefined;
  if (look) return html`<${Badge} tone=${look.tone} dot>${look.label}<//>`;
  return typeof value === 'string' && value ? value : '—';
}
