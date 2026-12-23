// @ts-check
import { html } from '../../core/html.js';
import { WIZARD_STEPS } from '../../core/wizard.js';
import { Button } from '../atoms/Button.js';

/** A step: the one on screen marked in blue, the ones to come quieter. */
const STEP_BOX = 'rounded-control border px-2 py-1';
const STEP = { actual: `${STEP_BOX} border-action font-semibold`, hecho: `${STEP_BOX} border-line`, pendiente: `${STEP_BOX} border-line text-ink-muted` };

/**
 * The steps of the graphs' wizard (SC-2026-014): the current one marked, the ones already reached can be opened again,
 * and the ones that do not apply (the contracts, with a single repository) left out.
 * @param {{ current: number, reached: number, skip?: number[], onOpen: (paso: number) => void }} props
 */
export function WizardSteps({ current, reached, skip = [], onOpen }) {
  return html`<ol class="flex flex-wrap gap-2 m-0 p-0 list-none" aria-label="Pasos del asistente">
    ${WIZARD_STEPS.filter((step) => !skip.includes(step.paso)).map((step) => {
      const state = step.paso === current ? 'actual' : step.paso <= reached ? 'hecho' : 'pendiente';
      const text = `${step.paso}. ${step.label}`;
      return html`<li key=${step.paso} class=${STEP[state]}>
        ${
          state === 'hecho'
            ? html`<${Button} variant="ghost" size="sm" onClick=${() => onOpen(step.paso)}>${text}<//>`
            : html`<span aria-current=${state === 'actual' ? 'step' : undefined}>${text}</span>`
        }
      </li>`;
    })}
  </ol>`;
}
