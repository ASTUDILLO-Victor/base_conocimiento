// @ts-check
import { html, useEffect, useRef } from '../../core/html.js';

/**
 * The look of a field, shared by Select and Textarea (each with its own height): its edge shows where it is (3:1), darker under the pointer and red
 * when what it holds is wrong.
 */
export const FIELD =
  'w-full rounded-control border border-line-control bg-surface px-3 py-2 text-ink transition-[border-color] placeholder:text-ink-subtle placeholder:opacity-100 not-disabled:hover:border-ink-muted aria-invalid:border-danger disabled:cursor-not-allowed disabled:opacity-70';

/**
 * A text field. `autofocus` puts the focus in it when it appears: the attribute alone only works when
 * the browser loads the page, not when the panel shows another one.
 * @param {{
 *   id: string,
 *   value: string,
 *   onInput: (value: string) => void,
 *   type?: 'text' | 'password' | 'email' | 'search' | 'number' | 'date' | 'time',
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
  const field = useRef(/** @type {HTMLInputElement | null} */ (null));
  useEffect(() => {
    if (autofocus) field.current?.focus();
  }, []);
  return html`<input
    id=${id}
    ref=${field}
    class=${`${FIELD} min-h-control`}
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
    spellcheck=${false}
  />`;
}
