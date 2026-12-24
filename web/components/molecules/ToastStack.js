// @ts-check
import { html } from '../../core/html.js';

/** @typedef {import('../../core/state.js').Toast} Toast */

/**
 * The notices of the panel, announced to screen readers as they appear.
 * @param {{ toasts: Toast[], onDismiss: (id: number) => void }} props
 */
export function ToastStack({ toasts, onDismiss }) {
  return html`<div class="fixed right-4 bottom-13 z-50 grid gap-2 [width:min(21rem,_calc(100vw_-_2rem))] print:hidden!" aria-live="polite">
    ${toasts.map(
      (
        toast,
      ) => html`<div key=${toast.id} class=${toast.kind === 'error' ? 'flex items-start gap-2.5 px-3.5 py-2.5 border rounded-lg border-linea bg-superficie shadow-alta animate-entra [&::before]:[content:var(--texto-visto)] [&::before]:grid [&::before]:place-items-center [&::before]:w-5 [&::before]:h-5 [&::before]:rounded-full [&::before]:bg-ok-tenue [&::before]:text-nota [&::before]:font-bold [&::before]:text-ok [&::before]:shrink-0' : 'flex items-start gap-2.5 px-3.5 py-2.5 border rounded-lg border-linea bg-superficie shadow-alta animate-entra [&::before]:[content:var(--texto-visto)] [&::before]:grid [&::before]:place-items-center [&::before]:w-5 [&::before]:h-5 [&::before]:rounded-full [&::before]:bg-ok-tenue [&::before]:text-nota [&::before]:font-bold [&::before]:text-ok [&::before]:shrink-0'} role=${toast.kind === 'error' ? 'alert' : 'status'}>
        <div class="flex-1 min-w-0">
          <p class="font-semibold">${toast.title}</p>
          ${toast.detail ? html`<p class="wrap-anywhere text-nota text-suave">${toast.detail}</p>` : null}
          ${toast.reference ? html`<p class="wrap-anywhere text-nota text-suave">Referencia: <code>${toast.reference}</code></p>` : null}
        </div>
        <button type="button" class="border-0 bg-transparent text-lg leading-4 text-tenue hover:text-tinta" aria-label="Cerrar aviso" onClick=${() => onDismiss(toast.id)}>×</button>
      </div>`,
    )}
  </div>`;
}
