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
  return html`<section class="group/banner-warn p-4 px-3.5 py-2.5 border border-linea/70 rounded-lg bg-aviso-tenue shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="conflicto-titulo" role="alert">
    <h2 id="conflicto-titulo" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Alguien la modificó mientras usted la editaba</h2>
    <p>Lo que usted escribió sigue en el formulario. El otro cambio tocó los campos ${listed(other.fields.map(fieldLabel))} y las secciones ${listed(other.sections)}.</p>
    ${
      clashes.length
        ? html`<p>Los dos cambiaron lo mismo en ${clashes.length === 1 ? 'una parte' : `${clashes.length} partes`}: compare y decida.</p>
            <table class="group/table w-full border-collapse [&_td]:h-11 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
              <caption class="sr-only">Lo que los dos cambiaron</caption>
              <thead><tr><th scope="col">Parte</th><th scope="col">Lo suyo</th><th scope="col">La versión nueva</th></tr></thead>
              <tbody>
                ${clashes.map(
                  (clash) => html`<tr key=${clash.part}>
                    <th scope="row">${clash.label}</th>
                    <td><pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${clash.mine}</pre></td>
                    <td><pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${clash.theirs}</pre></td>
                  </tr>`,
                )}
              </tbody>
            </table>`
        : html`<p>Lo suyo toca otras partes: se puede aplicar sobre la versión nueva sin pisar lo del otro.</p>`
    }
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} busy=${busy} onClick=${onApply}>${clashes.length ? 'Aplicar lo mío de todos modos' : 'Aplicar lo mío sobre la versión nueva'}<//>
      <${Button} variant="secondary" disabled=${busy} onClick=${onDiscard}>Descartar lo mío y ver la versión nueva<//>
    </div>
  </section>`;
}
