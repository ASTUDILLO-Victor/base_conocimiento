// @ts-check
import { html, useEffect, useRef } from '../../core/html.js';
import { FIELD } from './Input.js';

/**
 * A text of several lines, such as the content of a section. `code` shows it in a fixed-width font,
 * as Markdown reads best. `autofocus` works as in `Input`.
 * @param {{
 *   id: string,
 *   value: string,
 *   onInput: (value: string) => void,
 *   rows?: number,
 *   maxLength?: number,
 *   code?: boolean,
 *   invalid?: boolean,
 *   describedBy?: string,
 *   required?: boolean,
 *   disabled?: boolean,
 *   autofocus?: boolean,
 * }} props
 */
export function Textarea({
  id,
  value,
  onInput,
  rows = 4,
  maxLength,
  code = false,
  invalid = false,
  describedBy,
  required = false,
  disabled = false,
  autofocus = false,
}) {
  const field = useRef(/** @type {HTMLTextAreaElement | null} */ (null));
  useEffect(() => {
    if (autofocus) field.current?.focus();
  }, []);
  return html`<textarea
    id=${id}
    ref=${field}
    class=${code ? `${FIELD} min-h-18 resize-y font-mono text-sm/5` : `${FIELD} min-h-18 resize-y`}
    value=${value}
    onInput=${(/** @type {Event & { currentTarget: HTMLTextAreaElement }} */ event) => onInput(event.currentTarget.value)}
    rows=${rows}
    maxlength=${maxLength}
    aria-invalid=${invalid ? 'true' : undefined}
    aria-describedby=${describedBy}
    required=${required}
    disabled=${disabled}
    spellcheck=${!code}
  ></textarea>`;
}
