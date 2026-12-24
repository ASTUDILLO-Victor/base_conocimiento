// @ts-check
import { html } from '../../core/html.js';
import { WIZARD_STEPS } from '../../core/wizard.js';
import { Button } from '../atoms/Button.js';

/**
 * The steps of the graphs' wizard (SC-2026-014): the current one marked, the ones already reached can be opened again,
 * and the ones that do not apply (the contracts, with a single repository) left out.
 * @param {{ current: number, reached: number, skip?: number[], onOpen: (paso: number) => void }} props
 */
export function WizardSteps({ current, reached, skip = [], onOpen }) {
  return html`<ol class="flex flex-wrap gap-1.5 p-0 list-none" aria-label="Pasos del asistente">
    ${WIZARD_STEPS.filter((step) => !skip.includes(step.paso)).map((step) => {
      const state = step.paso === current ? 'actual' : step.paso <= reached ? 'hecho' : 'pendiente';
      const text = `${step.paso}. ${step.label}`;
      return html`<li key=${step.paso} class=${state === 'actual' ? 'px-2.5 py-1 border rounded-lg border-accion bg-accion-tenue font-semibold' : state === 'pendiente' ? 'px-2.5 py-1 border rounded-lg border-linea bg-superficie text-suave' : 'px-2.5 py-1 border rounded-lg border-linea bg-superficie'}>
        ${
          state === 'hecho'
            ? html`<${Button} variant="ghost" size="sm" onClick=${() => onOpen(step.paso)}>${text}<//>`
            : html`<span aria-current=${state === 'actual' ? 'step' : undefined}>${text}</span>`
        }
      </li>`;
    })}
  </ol>`;
}
