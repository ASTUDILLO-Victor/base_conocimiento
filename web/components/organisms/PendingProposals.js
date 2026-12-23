// @ts-check
import { html } from '../../core/html.js';
import { Link } from '../atoms/Link.js';

/**
 * The notice that an entry has proposals waiting (SC-2026-022): whoever edits or verifies it knows that a change on it is
 * pending, and reaches it. Nothing when there are none.
 * @param {{ ids: string[] }} props
 */
export function PendingProposals({ ids }) {
  if (!ids.length) return null;
  return html`<div class="py-3 px-4 rounded-control border border-warn bg-warn-tint [&_p]:m-0" role="note">
    <p class="font-semibold">${ids.length === 1 ? 'Esta entrada tiene una propuesta pendiente' : `Esta entrada tiene ${ids.length} propuestas pendientes`}</p>
    <p class="mt-1 text-(length:--kb-size-sm)">
      ${ids.map((id, index) => html`${index ? ', ' : ''}<${Link} key=${id} to=${`/propuestas/${id}`}>${id}<//>`)}. Al aprobarse, se aplica sobre la
      versión de ese momento.
    </p>
  </div>`;
}
