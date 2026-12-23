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
  return html`<section class="grid gap-3 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0" aria-labelledby="entrada-validacion" aria-live="polite">
    <${Heading} level=${2} id="entrada-validacion" focusable>Validación<//>
    ${
      result.valid
        ? html`<p class="py-3 px-4 rounded-control bg-ok-tint font-semibold text-ok">Cumple el esquema y las reglas del vault, y sus enlaces llevan a notas que existen.</p>`
        : html`<p class="py-3 px-4 rounded-control bg-danger-tint font-semibold text-danger">${plural(result.errors.length, 'problema', 'problemas')}</p>
            <ul class="grid gap-2 m-0 p-0 list-none">
              ${result.errors.map(
                (
                  error,
                  index,
                ) => html`<li key=${index} class="items-baseline flex flex-wrap gap-y-1 gap-x-2 pl-3 border-l-3 border-l-line [&_code]:py-0 [&_code]:px-1 [&_code]:border [&_code]:border-line [&_code]:rounded-badge [&_code]:bg-sunken">
                  <code>${error.field}</code>
                  <span class="[flex-basis:100%] text-ink-muted">${error.message}</span>
                </li>`,
              )}
            </ul>`
    }
  </section>`;
}
