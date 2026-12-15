// @ts-check
import { html } from '../../core/html.js';
import { THEME_CHOICES } from '../../core/theme.js';
import { Icon } from '../atoms/Icon.js';

/**
 * The theme of the panel in the top bar (SC-2026-036): the system's, light or dark. Three buttons with an icon each
 * (SC-2026-039), named for the screen reader and in their tooltip; the pressed one is the choice in force. The page
 * decides what choosing does.
 * @param {{ value: import('../../core/theme.js').ThemeChoice, onChange: (choice: import('../../core/theme.js').ThemeChoice) => void }} props
 */
export function ThemeSwitch({ value, onChange }) {
  return html`<div class="kb-theme" role="group" aria-label="Tema">
    ${THEME_CHOICES.map(
      (choice) => html`<button
        key=${choice.value}
        type="button"
        class="kb-theme__option"
        aria-pressed=${value === choice.value ? 'true' : 'false'}
        aria-label=${choice.label}
        title=${choice.label}
        onClick=${() => onChange(choice.value)}
      >
        <${Icon} name=${choice.value} size=${16} />
      </button>`,
    )}
  </div>`;
}
