// @ts-check
import { html, useEffect, useRef } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';

/**
 * Asks before an action that changes something for good. It is the browser's modal dialog: the focus
 * stays inside and Escape cancels, except while the action runs. `description` says what happens and
 * is read with the title; `children` may add a field (the days of a renewal), checked by the page
 * when it confirms: Enter in it confirms too.
 * @param {{
 *   id: string,
 *   open: boolean,
 *   title: string,
 *   description: string,
 *   confirmLabel: string,
 *   tone?: 'primary' | 'danger',
 *   busy?: boolean,
 *   onConfirm: () => void,
 *   onCancel: () => void,
 *   children?: import('preact').ComponentChildren,
 * }} props
 */
export function ConfirmDialog({ id, open, title, description, confirmLabel, tone = 'primary', busy = false, onConfirm, onCancel, children }) {
  const dialog = useRef(/** @type {HTMLDialogElement | null} */ (null));

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  const cancel = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (!busy) onCancel();
  };
  const confirm = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (!busy) onConfirm();
  };

  return html`<dialog id=${id} ref=${dialog} class="max-w-md p-5 border rounded-xl border-linea bg-superficie text-tinta shadow-alta [width:calc(100%_-_2rem)] [&:modal]:m-auto backdrop:bg-velo open:animate-cae backdrop:animate-[aparece_0.18s_var(--ease-suave)_both]" aria-labelledby=${`${id}-title`} aria-describedby=${`${id}-description`} onCancel=${cancel}>
    <form class="group/dialog-body grid gap-3.5 group-[&]/palette:gap-0" onSubmit=${confirm} noValidate>
      <${Heading} level=${2} id=${`${id}-title`}>${title}<//>
      <p id=${`${id}-description`}>${description}</p>
      ${children}
      <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${Button} variant="secondary" disabled=${busy} onClick=${onCancel}>Cancelar<//>
        <${Button} type="submit" variant=${tone} busy=${busy}>${confirmLabel}<//>
      </div>
    </form>
  </dialog>`;
}
