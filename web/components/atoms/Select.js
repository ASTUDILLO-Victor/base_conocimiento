// @ts-check
import { html } from '../../core/html.js';
import { FIELD } from './Input.js';

/**
 * @param {{
 *   id: string,
 *   value: string,
 *   onChange: (value: string) => void,
 *   options: Array<{ value: string, label: string }>,
 *   invalid?: boolean,
 *   describedBy?: string,
 *   disabled?: boolean,
 * }} props
 */
export function Select({ id, value, onChange, options, invalid = false, describedBy, disabled = false }) {
  return html`<select
    id=${id}
    class=${`${FIELD} min-h-control cursor-pointer`}
    value=${value}
    onChange=${(/** @type {Event & { currentTarget: HTMLSelectElement }} */ event) => onChange(event.currentTarget.value)}
    aria-invalid=${invalid ? 'true' : undefined}
    aria-describedby=${describedBy}
    disabled=${disabled}
  >
    ${options.map((option) => html`<option key=${option.value} value=${option.value}>${option.label}</option>`)}
  </select>`;
}
