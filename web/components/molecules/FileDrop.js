// @ts-check
import { formatBytes } from '../../core/documents.js';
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
  const className = ['kb-drop', over ? 'kb-drop--over' : '', error ? 'kb-drop--invalid' : ''].filter(Boolean).join(' ');
  return html`<div class="kb-field">
    <span class="kb-field__label" id=${`${id}-label`}>${label}</span>
    <div class=${className} onDragEnter=${enter} onDragOver=${enter} onDragLeave=${() => setOver(false)} onDrop=${drop}>
      <input
        id=${id}
        class="kb-drop__input"
        type="file"
        accept=${accept}
        aria-labelledby=${`${id}-label ${id}-button`}
        aria-describedby=${describedBy}
        aria-invalid=${error ? 'true' : undefined}
        disabled=${disabled}
        onChange=${(/** @type {Event & { currentTarget: HTMLInputElement }} */ event) => onChange(event.currentTarget.files?.[0] ?? null)}
      />
      <label id=${`${id}-button`} class="kb-button kb-button--secondary kb-drop__button" for=${id}>Elegir archivo</label>
      <p id=${`${id}-chosen`} class="kb-drop__chosen">
        ${file ? html`<strong>${file.name}</strong> · ${formatBytes(file.size)}` : 'Ningún archivo elegido. También puede arrastrarlo hasta aquí.'}
      </p>
    </div>
    ${hint ? html`<p id=${`${id}-hint`} class="kb-field__hint">${hint}</p>` : null}
    ${error ? html`<p id=${`${id}-error`} class="kb-field__error">${error}</p>` : null}
  </div>`;
}
