// @ts-check
import { html } from '../../core/html.js';

/**
 * @param {{
 *   id: string,
 *   value: string,
 *   onInput: (value: string) => void,
 *   type?: 'text' | 'password' | 'email' | 'search' | 'number' | 'date',
 *   autocomplete?: string,
 *   placeholder?: string,
 *   min?: string,
 *   max?: string,
 *   maxLength?: number,
 *   invalid?: boolean,
 *   describedBy?: string,
 *   required?: boolean,
 *   disabled?: boolean,
 *   autofocus?: boolean,
 * }} props
 */
export function Input({
  id,
  value,
  onInput,
  type = 'text',
  autocomplete,
  placeholder,
  min,
  max,
  maxLength,
  invalid = false,
  describedBy,
  required = false,
  disabled = false,
  autofocus = false,
}) {
  return html`<input
    id=${id}
    class="kb-input"
    type=${type}
    value=${value}
    onInput=${(/** @type {Event & { currentTarget: HTMLInputElement }} */ event) => onInput(event.currentTarget.value)}
    autocomplete=${autocomplete}
    placeholder=${placeholder}
    min=${min}
    max=${max}
    maxlength=${maxLength}
    aria-invalid=${invalid ? 'true' : undefined}
    aria-describedby=${describedBy}
    required=${required}
    disabled=${disabled}
    autofocus=${autofocus}
    spellcheck=${false}
  />`;
}
