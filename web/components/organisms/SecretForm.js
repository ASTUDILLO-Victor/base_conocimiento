// @ts-check
import { html } from '../../core/html.js';
import { MAX_SECRET } from '../../core/server.js';
import { Button } from '../atoms/Button.js';
import { Input } from '../atoms/Input.js';
import { Field } from '../molecules/Field.js';

/**
 * One secret the server starts with (SC-2026-023), to replace: the field is empty and stays so, since the current value
 * is never shown, by any route. Without a supervisor there is nobody to keep it, and the button says so.
 * @param {{
 *   field: { name: string, label: string, hint: string },
 *   value: string,
 *   error?: string,
 *   busy: boolean,
 *   disabled: boolean,
 *   onInput: (value: string) => void,
 *   onSubmit: () => void,
 * }} props
 */
export function SecretForm({ field, value, error, busy, disabled, onInput, onSubmit }) {
  const id = `secreto-${field.name}`;
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (!busy && !disabled) onSubmit();
  };
  return html`<form class="grid gap-5 max-w-form p-6 border border-line rounded-card bg-surface" onSubmit=${submit} noValidate>
    <${Field} id=${id} label=${field.label} hint=${field.hint} error=${error}>
      <${Input}
        id=${id}
        type="password"
        value=${value}
        onInput=${onInput}
        maxLength=${MAX_SECRET}
        autocomplete="new-password"
        invalid=${Boolean(error)}
        describedBy=${[`${id}-hint`, error ? `${id}-error` : ''].filter(Boolean).join(' ')}
        disabled=${disabled}
      />
    <//>
    <div class="items-center flex flex-wrap gap-2">
      <${Button} type="submit" variant="secondary" busy=${busy} disabled=${disabled}>Reemplazar y reiniciar<//>
    </div>
  </form>`;
}
