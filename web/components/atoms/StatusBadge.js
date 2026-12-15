// @ts-check
import { html } from '../../core/html.js';
import { statusLook } from '../../core/status.js';
import { Badge } from './Badge.js';

/**
 * The state of an entry (`estado`, `estado_cambio`, `estado_decision` or the state of a project) as a badge with its
 * name and its tone (SC-2026-039); a state the panel does not know shows its own word. Without a state, a dash.
 * @param {{ value: unknown }} props
 */
export function StatusBadge({ value }) {
  const look = statusLook(value);
  if (!look) return '—';
  return html`<${Badge} tone=${look.tone} dot>${look.label}<//>`;
}
