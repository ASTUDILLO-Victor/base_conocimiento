// @ts-check
import { plural } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Heading } from '../atoms/Heading.js';

/** @typedef {import('../../core/types.js').EntryValidation} EntryValidation */

/**
 * The result of checking a note against the schema and the rules of the vault, its links included.
 * @param {{ result: EntryValidation }} props
 */
export function ValidationReport({ result }) {
  return html`<section class="kb-card kb-stack kb-stack--tight" aria-labelledby="entrada-validacion" aria-live="polite">
    <${Heading} level=${2} id="entrada-validacion" focusable>Validación<//>
    ${
      result.valid
        ? html`<p class="kb-summary kb-summary--ok">Cumple el esquema y las reglas del vault, y sus enlaces llevan a notas que existen.</p>`
        : html`<p class="kb-summary kb-summary--danger">${plural(result.errors.length, 'problema', 'problemas')}</p>
            <ul class="kb-findings">
              ${result.errors.map(
                (error, index) => html`<li key=${index} class="kb-finding">
                  <code>${error.field}</code>
                  <span class="kb-finding__detail">${error.message}</span>
                </li>`,
              )}
            </ul>`
    }
  </section>`;
}
