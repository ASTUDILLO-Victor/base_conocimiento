// @ts-check
import { html } from '../../core/html.js';
import { THEME_CHOICES } from '../../core/theme.js';

/**
 * The theme of the panel in the top bar (SC-2026-036): the system's, light or dark. A list of three, named for the
 * screen reader; the page decides what choosing does.
 * @param {{ value: import('../../core/theme.js').ThemeChoice, onChange: (choice: import('../../core/theme.js').ThemeChoice) => void }} props
 */
export function ThemeSwitch({ value, onChange }) {
  return html`<label class="kb-shell__theme">
    <span class="kb-shell__theme-label">Tema</span>
    <select
      class="kb-input kb-select kb-shell__theme-select"
      value=${value}
      onChange=${(/** @type {Event} */ event) => onChange(/** @type {import('../../core/theme.js').ThemeChoice} */ (/** @type {HTMLSelectElement} */ (event.currentTarget).value))}
    >
      ${THEME_CHOICES.map((choice) => html`<option key=${choice.value} value=${choice.value}>${choice.label}</option>`)}
    </select>
  </label>`;
}
