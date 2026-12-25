// @ts-check
import { html, useEffect, useRef, useState } from '../../core/html.js';

/** @typedef {{ value: string, label: string }} ComboOption */

/** The most options the list shows at once: past them, the person writes to narrow it. */
const SHOWN = 40;

/** A text as it is compared: without accents nor case. @param {string} text */
function plain(text) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

/**
 * The options whose label holds every word written, in their order; all of them with nothing written.
 * @param {ComboOption[]} options
 * @param {string} text
 */
export function matchingOptions(options, text) {
  const words = plain(text).split(/\s+/).filter(Boolean);
  return words.length ? options.filter((option) => words.every((word) => plain(option.label).includes(word))) : options;
}

/**
 * A choice among many (SC-2026-042): a field to write in that narrows the list underneath, for lists too long
 * to read whole (projects, modules, people). The combobox pattern of WAI-ARIA with a list: the arrows move along
 * the options, Enter chooses, Escape closes and keeps the choice, Tab or a click outside closes; the option
 * marked is the field's active descendant, so the focus stays in the field.
 * @param {{
 *   id: string,
 *   value: string,
 *   onChange: (value: string) => void,
 *   options: ComboOption[],
 *   invalid?: boolean,
 *   describedBy?: string,
 *   disabled?: boolean,
 *   placeholder?: string,
 *   onText?: (text: string) => void,
 * }} props `onText` hears what is typed, for options the server finds (SC-2026-054).
 */
export function Combobox({ id, value, onChange, options, invalid = false, describedBy, disabled = false, placeholder = 'Escriba para buscar', onText }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [marked, setMarked] = useState(0);
  const box = useRef(/** @type {HTMLDivElement | null} */ (null));
  const chosen = options.find((option) => option.value === value);
  const found = matchingOptions(options, text);
  const list = found.slice(0, SHOWN);
  useEffect(() => {
    if (!open) return undefined;
    const outside = (/** @type {MouseEvent} */ event) => {
      if (!box.current?.contains(/** @type {Node} */ (event.target))) setOpen(false);
    };
    document.addEventListener('mousedown', outside);
    return () => document.removeEventListener('mousedown', outside);
  }, [open]);
  useEffect(() => {
    if (open) document.getElementById(`${id}-op-${marked}`)?.scrollIntoView({ block: 'nearest' });
  }, [marked, open]);
  // Opening starts from nothing written, with the option chosen marked when the list shows it.
  const openList = () => {
    if (disabled || open) return;
    setText('');
    setMarked(
      Math.max(
        0,
        options.slice(0, SHOWN).findIndex((option) => option.value === value),
      ),
    );
    setOpen(true);
  };
  const choose = (/** @type {string} */ next) => {
    setOpen(false);
    if (next !== value) onChange(next);
  };
  const onKeyDown = (/** @type {KeyboardEvent} */ event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        openList();
        return;
      }
      setMarked((marked + (event.key === 'ArrowDown' ? 1 : -1) + list.length) % Math.max(1, list.length));
    } else if (event.key === 'Enter' && open) {
      event.preventDefault();
      const option = list[marked];
      if (option) choose(option.value);
    } else if (event.key === 'Escape' && open) {
      // Escape closes the list, not the dialog or the page the field is in.
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    } else if (event.key === 'Tab') setOpen(false);
  };
  return html`<div class="relative" ref=${box}>
    <input
      id=${id}
      class="min-h-8.5 w-full px-2.5 py-1 pr-7 border rounded-lg border-control bg-superficie text-tinta transition-colors appearance-none [background-image:linear-gradient(45deg,_transparent_50%,_var(--tenue)_50%),_linear-gradient(-45deg,_transparent_50%,_var(--tenue)_50%)] [background-size:5px_5px] [background-position:right_15px_top_50%,_right_10px_top_50%] [background-repeat:no-repeat] group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-tenue aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"
      role="combobox"
      aria-expanded=${open ? 'true' : 'false'}
      aria-controls=${`${id}-lista`}
      aria-autocomplete="list"
      aria-activedescendant=${open && list.length ? `${id}-op-${marked}` : undefined}
      aria-invalid=${invalid ? 'true' : undefined}
      aria-describedby=${describedBy}
      disabled=${disabled}
      autocomplete="off"
      spellcheck=${false}
      value=${open ? text : (chosen?.label ?? '')}
      placeholder=${open ? (chosen?.label ?? placeholder) : placeholder}
      onFocus=${openList}
      onClick=${openList}
      onInput=${(/** @type {Event & { currentTarget: HTMLInputElement }} */ event) => {
        setOpen(true);
        setText(event.currentTarget.value);
        onText?.(event.currentTarget.value);
        setMarked(0);
      }}
      onKeyDown=${onKeyDown}
    />
    ${
      open
        ? html`<ul id=${`${id}-lista`} class="absolute [inset-inline:0px] [top:calc(100%_+_4px)] z-30 max-h-64 min-w-60 p-1 list-none overflow-y-auto border rounded-lg border-linea bg-superficie shadow-alta animate-cae" role="listbox">
            ${list.map(
              (option, index) => html`<li
                key=${option.value}
                id=${`${id}-op-${index}`}
                class="px-2.5 py-1.5 rounded-lg cursor-pointer aria-selected:bg-accion-tenue"
                role="option"
                aria-selected=${index === marked ? 'true' : 'false'}
                onMouseEnter=${() => setMarked(index)}
                onMouseDown=${(/** @type {MouseEvent} */ event) => event.preventDefault()}
                onClick=${() => choose(option.value)}
              >
                ${option.label}
              </li>`,
            )}
            ${found.length > SHOWN ? html`<li class="px-2.5 py-1.5 text-nota text-tenue" role="presentation">y ${found.length - SHOWN} más: escriba para acotar</li>` : null}
            ${list.length ? null : html`<li class="px-2.5 py-1.5 text-nota text-tenue" role="presentation">Nada coincide</li>`}
          </ul>`
        : null
    }
  </div>`;
}
