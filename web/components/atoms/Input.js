// @ts-check
import { html } from '../../core/html.js';

/**
 * @param {{
 *   id: string,
 *   value: string,
 *   onInput: (value: string) => void,
 *   type?: 'text' | 'password' | 'email' | 'search',
 *   autocomplete?: string,
 *   placeholder?: string,
 *   invalid?: boolean,
 *   describedBy?: string,
 *   required?: boolean,
 *   autofocus?: boolean,
 * }} props
 */
export function Input({ id, value, onInput, type = 'text', autocomplete, placeholder, invalid = false, describedBy, required = false, autofocus = false }) {
  return html`<input
    id=${id}
    class="kb-input"
    type=${type}
    value=${value}
    onInput=${(/** @type {Event & { currentTarget: HTMLInputElement }} */ event) => onInput(event.currentTarget.value)}
    autocomplete=${autocomplete}
    placeholder=${placeholder}
    aria-invalid=${invalid ? 'true' : undefined}
    aria-describedby=${describedBy}
    required=${required}
    autofocus=${autofocus}
    spellcheck=${false}
  />`;
}
