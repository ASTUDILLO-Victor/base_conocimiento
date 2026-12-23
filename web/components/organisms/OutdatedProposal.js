// @ts-check
import { html } from '../../core/html.js';
import { differenceText } from '../../core/proposals.js';
import { Button } from '../atoms/Button.js';

/**
 * The notice of a proposal whose entry changed its content since it was made (SC-2026-022): what changed and, for a
 * reviewer or whoever made it, «Actualizar la propuesta», which makes it again over the current version so the comparison
 * below shows the current content. A change of the entry's verification alone does not bring it.
 * @param {{
 *   difference: import('../../core/proposals.js').Difference | null | undefined,
 *   canRefresh: boolean,
 *   busy: boolean,
 *   onRefresh: () => void,
 * }} props
 */
export function OutdatedProposal({ difference, canRefresh, busy, onRefresh }) {
  return html`<div class="py-3 px-4 rounded-control border border-warn bg-warn-tint [&_p]:m-0" role="note">
    <p class="font-semibold">El contenido de la entrada cambió desde la propuesta</p>
    <p class="mt-1 text-(length:--kb-size-sm)">
      ${differenceText(difference)} Aprobarla ahora fallaría:${' '}
      ${canRefresh ? 'actualícela sobre la versión actual y revise otra vez el cambio.' : 'pida a un revisor o a quien la hizo que la actualice.'}
    </p>
    ${canRefresh ? html`<div class="mt-3"><${Button} variant="secondary" busy=${busy} onClick=${onRefresh}>Actualizar la propuesta<//></div>` : null}
  </div>`;
}
