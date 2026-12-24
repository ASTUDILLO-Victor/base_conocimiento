// @ts-check
import { html } from '../../core/html.js';

/**
 * A checkbox with its label beside it; clicking the text also checks it.
 * @param {{
 *   id: string,
 *   checked: boolean,
 *   onChange: (checked: boolean) => void,
 *   label: import('preact').ComponentChildren,
 *   describedBy?: string,
 *   disabled?: boolean,
 * }} props
 */
export function Checkbox({ id, checked, onChange, label, describedBy, disabled = false }) {
  return html`<label class="kb-check" for=${id}>
    <input
      id=${id}
      type="checkbox"
      checked=${checked}
      onChange=${(/** @type {Event & { currentTarget: HTMLInputElement }} */ event) => onChange(event.currentTarget.checked)}
      aria-describedby=${describedBy}
      disabled=${disabled}
    />
    <span>${label}</span>
  </label>`;
}
