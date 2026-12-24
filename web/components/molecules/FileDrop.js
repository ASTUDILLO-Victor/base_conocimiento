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
  const className = over
    ? error
      ? 'relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-error bg-accion-tenue'
      : 'relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-accion bg-accion-tenue'
    : error
      ? 'relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-error'
      : 'relative flex flex-wrap items-center gap-x-4 gap-y-2 p-3 border-dashed border rounded-lg border-control';
  return html`<div class="grid content-start gap-1 min-w-0" data-campo>
    <span class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]" id=${`${id}-label`}>${label}</span>
    <div class=${className} data-drop onDragEnter=${enter} onDragOver=${enter} onDragLeave=${() => setOver(false)} onDrop=${drop}>
      <input
        id=${id}
        class="peer/drop-input absolute w-px h-px opacity-0"
        type="file"
        accept=${accept}
        aria-labelledby=${`${id}-label ${id}-button`}
        aria-describedby=${describedBy}
        aria-invalid=${error ? 'true' : undefined}
        disabled=${disabled}
        onChange=${(/** @type {Event & { currentTarget: HTMLInputElement }} */ event) => onChange(event.currentTarget.files?.[0] ?? null)}
      />
      <label id=${`${id}-button`} class="inline-flex items-center justify-center gap-1.5 min-h-8.5 px-3 py-1 border rounded-lg border-control/45 bg-superficie font-semibold whitespace-nowrap no-underline text-tinta transition-[background-color,_border-color,_color,_transform] duration-150 group-[&]/login-card:mt-1 peer-[:focus-visible]/drop-input:outline-2 peer-[:focus-visible]/drop-input:outline-offset-2 peer-[:focus-visible]/drop-input:outline-accion group-[&]/page-header-portada:[border-color:color-mix(in_srgb,_#fff_35%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[border-color:color-mix(in_oklab,_var(--color-white)_35%,_transparent)] [&:hover:not(:disabled)]:border-control [&:hover:not(:disabled)]:bg-hundido group-[&]/page-header-portada:text-white group-[&]/page-header-portada:hover:text-white! [&:hover:not(:disabled)]:text-tinta peer-[:disabled]/drop-input:cursor-not-allowed peer-[:disabled]/drop-input:opacity-60 active:[scale:0.98] disabled:cursor-not-allowed disabled:opacity-50 [&[aria-disabled=true]]:[cursor:progress] [&[aria-disabled=true]]:opacity-60 group-[&]/page-header-portada:[background-color:color-mix(in_srgb,_#fff_12%,_transparent)] group-[&]/page-header-portada:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_12%,_transparent)] group-[&]/page-header-portada:hover:[background-color:color-mix(in_srgb,_#fff_22%,_transparent)]! group-[&]/page-header-portada:hover:supports-[color:color-mix(in_lab,_red,_red)]:[background-color:color-mix(in_oklab,_var(--color-white)_22%,_transparent)]!" for=${id}>Elegir archivo</label>
      <p id=${`${id}-chosen`} class="wrap-anywhere">
        ${file ? html`<strong>${file.name}</strong> · ${formatBytes(file.size)}` : 'Ningún archivo elegido. También puede arrastrarlo hasta aquí.'}
      </p>
    </div>
    ${hint ? html`<p id=${`${id}-hint`} class="wrap-anywhere text-nota text-tenue">${hint}</p>` : null}
    ${error ? html`<p id=${`${id}-error`} class="text-nota font-medium text-error animate-cae">${error}</p>` : null}
  </div>`;
}
