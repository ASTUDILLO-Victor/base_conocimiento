// @ts-check
import { formatDay } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { Link } from '../atoms/Link.js';

/**
 * @typedef {{ id: string, titulo: string, tipo: 'propuesta' | 'verificacion' | 'estancado' | 'sin_evidencia', proyecto: string | null, vence_el: string, vencido: boolean, asignado_por: string, motivo?: string }} AssignedItem
 */

/** What each element asks of the person (SC-2026-052). */
const ASKS = {
  propuesta: 'Revisar la propuesta',
  verificacion: 'Verificar',
  estancado: 'Retomarlo o descartarlo',
  sin_evidencia: 'Completar su evidencia',
};

/**
 * What is assigned to a person (SC-2026-052), the overdue first: what it asks, until when, and where to do it. The
 * entry or the proposal opens for whoever reaches those pages (`links`); a contributor follows it from Claude Code.
 * @param {{ items: AssignedItem[], links: boolean }} props
 */
export function AssignedList({ items, links }) {
  if (!items.length) return html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Nada asignado a usted.</p>`;
  return html`<ul class="grid gap-1 p-0 list-none">
    ${items.map((item) => {
      const to = item.tipo === 'propuesta' ? `/propuestas/${item.id}` : `/entradas/${item.id}`;
      return html`<li key=${item.id}>
        <${Badge} tone=${item.vencido ? 'danger' : 'neutral'} dot=${item.vencido}>${item.vencido ? 'Venció el' : 'Vence el'} ${formatDay(item.vence_el)}<//>
        ${links ? html`<${Link} to=${to}>${item.id}<//>` : html`<code class="wrap-anywhere">${item.id}</code>`} · ${item.titulo}
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${ASKS[item.tipo]}${item.motivo ? `. ${item.asignado_por}: ${item.motivo}` : ''}</p>
      </li>`;
    })}
  </ul>`;
}
