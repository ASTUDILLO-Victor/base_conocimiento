// @ts-check
import { formatBytes } from '../../core/documents.js';
import { buttonClass } from '../atoms/Button.js';
import { html, useState } from '../../core/html.js';

/**
 * Choosing a file: dropping it on the area, or with «Elegir archivo», which opens the browser's
 * chooser. The file input is the control (it has the label and takes the focus, which shows on the
 * button); the area only receives what is dropped. The chosen file shows by name and size.
 * @param {{
 *   id: string,
 *   label: string,
 *   file: File | null,
 *   onChange: (file: File | null) => void,
 *   accept?: string,
 *   hint?: string,
 *   error?: string,
 *   disabled?: boolean,
 * }} props
 */
export function FileDrop({ id, label, file, onChange, accept, hint, error, disabled = false }) {
  const [over, setOver] = useState(false);
  const enter = (/** @type {DragEvent} */ event) => {
    event.preventDefault();
    if (!disabled) setOver(true);
  };
  const drop = (/** @type {DragEvent} */ event) => {
    event.preventDefault();
    setOver(false);
    const dropped = event.dataTransfer?.files?.[0];
    if (disabled || !dropped) return;
    // The input forgets what it had chosen, so choosing that file again with the button counts as a change.
    const input = /** @type {HTMLInputElement | null} */ (document.getElementById(id));
    if (input) input.value = '';
    onChange(dropped);
  };
  const describedBy = [`${id}-chosen`, hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ');
  // The edge says what goes on: red when the file is wrong, blue while one is dragged over it.
  const edge = error ? 'border-danger' : over ? 'border-action bg-action-tint' : 'border-line-control';
  const className = `relative flex flex-wrap items-center gap-x-4 gap-y-2 rounded-control border-2 border-dashed p-4 ${edge}`;
  return html`<div class="grid gap-1">
    <span class="text-sm font-semibold" id=${`${id}-label`}>${label}</span>
    <div class=${className} onDragEnter=${enter} onDragOver=${enter} onDragLeave=${() => setOver(false)} onDrop=${drop}>
      <input
        id=${id}
        class="peer/drop absolute h-px w-px opacity-0"
        type="file"
        accept=${accept}
        aria-labelledby=${`${id}-label ${id}-button`}
        aria-describedby=${describedBy}
        aria-invalid=${error ? 'true' : undefined}
        disabled=${disabled}
        onChange=${(/** @type {Event & { currentTarget: HTMLInputElement }} */ event) => onChange(event.currentTarget.files?.[0] ?? null)}
      />
      <label id=${`${id}-button`} class=${`${buttonClass('secondary')} peer-focus-visible/drop:outline-2 peer-focus-visible/drop:outline-offset-2 peer-focus-visible/drop:outline-focus peer-disabled/drop:cursor-not-allowed peer-disabled/drop:opacity-60`} for=${id}>Elegir archivo</label>
      <p id=${`${id}-chosen`} class="m-0 wrap-anywhere">
        ${file ? html`<strong>${file.name}</strong> · ${formatBytes(file.size)}` : 'Ningún archivo elegido. También puede arrastrarlo hasta aquí.'}
      </p>
    </div>
    ${hint ? html`<p id=${`${id}-hint`} class="m-0 wrap-anywhere text-ink-muted text-sm">${hint}</p>` : null}
    ${error ? html`<p id=${`${id}-error`} class="m-0 text-danger text-sm">${error}</p>` : null}
  </div>`;
}
