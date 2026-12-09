// @ts-check
import { fieldLabel } from '../../core/entries.js';
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';

/** @typedef {import('../../core/conflicts.js').Conflict} Conflict */

/** @param {string[]} items */
function listed(items) {
  return items.length ? items.join(', ') : 'nada';
}

/**
 * Someone changed the entry while the person edited it (SC-2026-027): what the other changed, and what to do with what
 * the person wrote, which is still in the form below. Without a clash it applies over the new version; with one, both
 * values show side by side and the person decides: apply theirs anyway, or discard theirs and see the new version.
 * @param {{ conflict: Conflict, busy: boolean, onApply: () => void, onDiscard: () => void }} props
 */
export function ConflictPanel({ conflict, busy, onApply, onDiscard }) {
  const { other, clashes } = conflict;
  return html`<section class="kb-card kb-banner kb-banner--warn" aria-labelledby="conflicto-titulo" role="alert">
    <h2 id="conflicto-titulo" class="kb-heading kb-heading--2">Alguien la modificó mientras usted la editaba</h2>
    <p>Lo que usted escribió sigue en el formulario. El otro cambio tocó los campos ${listed(other.fields.map(fieldLabel))} y las secciones ${listed(other.sections)}.</p>
    ${
      clashes.length
        ? html`<p>Los dos cambiaron lo mismo en ${clashes.length === 1 ? 'una parte' : `${clashes.length} partes`}: compare y decida.</p>
            <table class="kb-table">
              <caption class="kb-visually-hidden">Lo que los dos cambiaron</caption>
              <thead><tr><th scope="col">Parte</th><th scope="col">Lo suyo</th><th scope="col">La versión nueva</th></tr></thead>
              <tbody>
                ${clashes.map(
                  (clash) => html`<tr key=${clash.part}>
                    <th scope="row">${clash.label}</th>
                    <td><pre class="kb-body">${clash.mine}</pre></td>
                    <td><pre class="kb-body">${clash.theirs}</pre></td>
                  </tr>`,
                )}
              </tbody>
            </table>`
        : html`<p>Lo suyo toca otras partes: se puede aplicar sobre la versión nueva sin pisar lo del otro.</p>`
    }
    <div class="kb-actions">
      <${Button} busy=${busy} onClick=${onApply}>${clashes.length ? 'Aplicar lo mío de todos modos' : 'Aplicar lo mío sobre la versión nueva'}<//>
      <${Button} variant="secondary" disabled=${busy} onClick=${onDiscard}>Descartar lo mío y ver la versión nueva<//>
    </div>
  </section>`;
}
