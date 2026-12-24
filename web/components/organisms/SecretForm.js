// @ts-check
import { html } from '../../core/html.js';
import { MAX_SECRET } from '../../core/server.js';
import { Button } from '../atoms/Button.js';
import { Input } from '../atoms/Input.js';
import { Field } from '../molecules/Field.js';

/**
 * One secret the server starts with (SC-2026-023), to replace: the field is empty and stays so, since the current value
 * is never shown, by any route. Without a supervisor there is nobody to keep it, and the button says so. It goes inside
 * the card «Secretos de arranque», under a line (SC-2026-042, D8).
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
  return html`<form class="grid gap-4 max-w-3xl pt-4 border-t border-linea @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${submit} noValidate>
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
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} type="submit" variant="secondary" busy=${busy} disabled=${disabled}>Reemplazar y reiniciar<//>
    </div>
  </form>`;
}
