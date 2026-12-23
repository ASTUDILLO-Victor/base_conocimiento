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
  return html`<div class="inline-flex flex-none gap-[2px] p-[2px] border border-line rounded-control bg-sunken [margin-inline-start:auto]" role="group" aria-label="Tema">
    ${THEME_CHOICES.map(
      (choice) => html`<button
        key=${choice.value}
        type="button"
        class="items-center inline-flex justify-center h-8.5 w-9 border-0 rounded-[calc(var(--kb-radius-control)_-_2px)] bg-transparent text-ink-muted cursor-pointer transition-[background-color,color] aria-pressed:bg-surface hover:text-ink aria-pressed:text-ink aria-pressed:shadow-sm"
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
