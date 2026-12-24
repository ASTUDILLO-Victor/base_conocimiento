// @ts-check
import { html } from '../../core/html.js';

/** @typedef {import('../../core/state.js').Toast} Toast */

/**
 * The notices of the panel, announced to screen readers as they appear.
 * @param {{ toasts: Toast[], onDismiss: (id: number) => void }} props
 */
export function ToastStack({ toasts, onDismiss }) {
  return html`<div class="kb-toasts" aria-live="polite">
    ${toasts.map(
      (toast) => html`<div key=${toast.id} class=${`kb-toast kb-toast--${toast.kind}`} role=${toast.kind === 'error' ? 'alert' : 'status'}>
        <div class="kb-toast__text">
          <p class="kb-toast__title">${toast.title}</p>
          ${toast.detail ? html`<p class="kb-toast__detail">${toast.detail}</p>` : null}
          ${toast.reference ? html`<p class="kb-toast__detail">Referencia: <code>${toast.reference}</code></p>` : null}
        </div>
        <button type="button" class="kb-toast__close" aria-label="Cerrar aviso" onClick=${() => onDismiss(toast.id)}>×</button>
      </div>`,
    )}
  </div>`;
}
