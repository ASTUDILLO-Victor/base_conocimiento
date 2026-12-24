// @ts-check
import { html } from '../../core/html.js';
import { Combobox } from './Combobox.js';

/** From this many options a choice is written to narrow it (SC-2026-042): a list that long is not read whole. */
const SEARCHABLE_FROM = 13;

/**
 * A choice among options: a native select, or a combobox to write in when the options are many.
 * @param {{
 *   id: string,
 *   value: string,
 *   onChange: (value: string) => void,
 *   options: Array<{ value: string, label: string }>,
 *   invalid?: boolean,
 *   describedBy?: string,
 *   disabled?: boolean,
 * }} props
 */
export function Select({ id, value, onChange, options, invalid = false, describedBy, disabled = false }) {
  if (options.length >= SEARCHABLE_FROM)
    return html`<${Combobox} id=${id} value=${value} onChange=${onChange} options=${options} invalid=${invalid} describedBy=${describedBy} disabled=${disabled} />`;
  return html`<select
    id=${id}
    class="min-h-8.5 w-full px-2.5 py-1 pr-7 border rounded-lg border-control/70 bg-superficie text-tinta transition-colors appearance-none [background-image:linear-gradient(45deg,_transparent_50%,_var(--tenue)_50%),_linear-gradient(-45deg,_transparent_50%,_var(--tenue)_50%)] [background-size:5px_5px] [background-position:right_15px_top_50%,_right_10px_top_50%] [background-repeat:no-repeat] group-[&]/listing-tools:w-auto group-[&]/listing-tools:max-w-56 hover:border-control aria-invalid:border-error disabled:bg-hundido placeholder:text-tenue disabled:cursor-not-allowed disabled:opacity-70"
    value=${value}
    onChange=${(/** @type {Event & { currentTarget: HTMLSelectElement }} */ event) => onChange(event.currentTarget.value)}
    aria-invalid=${invalid ? 'true' : undefined}
    aria-describedby=${describedBy}
    disabled=${disabled}
  >
    ${options.map((option) => html`<option key=${option.value} value=${option.value}>${option.label}</option>`)}
  </select>`;
}
