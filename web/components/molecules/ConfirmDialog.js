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

  return html`<dialog id=${id} ref=${dialog} class="max-w-128 w-[calc(100%_-_2_*_var(--kb-space-4))] p-6 border border-line rounded-modal bg-surface text-ink shadow-lg [&:modal]:m-[auto] [&::backdrop]:bg-backdrop" aria-labelledby=${`${id}-title`} aria-describedby=${`${id}-description`} onCancel=${cancel}>
    <form class="grid gap-4 [&>p]:m-0" onSubmit=${confirm} noValidate>
      <${Heading} level=${2} id=${`${id}-title`}>${title}<//>
      <p id=${`${id}-description`}>${description}</p>
      ${children}
      <div class="items-center flex flex-wrap gap-2 justify-end">
        <${Button} variant="secondary" disabled=${busy} onClick=${onCancel}>Cancelar<//>
        <${Button} type="submit" variant=${tone} busy=${busy}>${confirmLabel}<//>
      </div>
    </form>
  </dialog>`;
}
