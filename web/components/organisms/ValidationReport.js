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
  return html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="entrada-validacion" aria-live="polite">
    <${Heading} level=${2} id="entrada-validacion" focusable>Validación<//>
    ${
      result.valid
        ? html`<p class="px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok">Cumple el esquema y las reglas del vault, y sus enlaces llevan a notas que existen.</p>`
        : html`<p class="px-3 py-2 rounded-lg bg-error-tenue font-medium text-error">${plural(result.errors.length, 'problema', 'problemas')}</p>
            <ul class="grid gap-1.5 p-0 list-none">
              ${result.errors.map(
                (
                  error,
                  index,
                ) => html`<li key=${index} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido [&_code]:px-1 [&_code]:[border-radius:0.25rem] [&_code]:bg-superficie">
                  <code>${error.field}</code>
                  <span class="text-nota text-suave basis-full">${error.message}</span>
                </li>`,
              )}
            </ul>`
    }
  </section>`;
}
