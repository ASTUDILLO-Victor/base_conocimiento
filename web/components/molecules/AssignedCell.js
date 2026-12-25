// @ts-check
import { formatDay } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { Button } from '../atoms/Button.js';

/**
 * Who answers for an element of a queue and until when (SC-2026-052): the overdue one in red. With `onReassign`, a
 * reviewer gives it to another person from the row.
 * @param {{ asignado?: string, venceEl?: string, vencido?: boolean, onReassign?: () => void }} props
 */
export function AssignedCell({ asignado, venceEl, vencido = false, onReassign }) {
  return html`<span class="grid content-start gap-1 min-w-0">
    <span>${asignado ?? 'Sin asignar'}</span>
    ${venceEl ? html`<${Badge} tone=${vencido ? 'danger' : 'neutral'} dot=${vencido}>${vencido ? 'Venció el' : 'Vence el'} ${formatDay(venceEl)}<//>` : null}
    ${onReassign ? html`<${Button} variant="ghost" size="sm" onClick=${onReassign}>Reasignar<//>` : null}
  </span>`;
}
