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
  return html`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">El contenido de la entrada cambió desde la propuesta</p>
    <p class="mt-0.5 text-nota">
      ${differenceText(difference)} Aprobarla ahora fallaría:${' '}
      ${canRefresh ? 'actualícela sobre la versión actual y revise otra vez el cambio.' : 'pida a un revisor o a quien la hizo que la actualice.'}
    </p>
    ${canRefresh ? html`<div class="flex gap-2 mt-2.5"><${Button} variant="secondary" busy=${busy} onClick=${onRefresh}>Actualizar la propuesta<//></div>` : null}
  </div>`;
}
