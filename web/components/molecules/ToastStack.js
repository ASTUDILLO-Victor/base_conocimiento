// @ts-check
import { html } from '../../core/html.js';

/** The edge of a notice says how it went; each class whole so Tailwind finds it (SC-2026-042). */
const TOAST_EDGE = { ok: 'border-l-ok', error: 'border-l-danger' };

/** @typedef {import('../../core/state.js').Toast} Toast */

/**
 * The notices of the panel, announced to screen readers as they appear.
 * @param {{ toasts: Toast[], onDismiss: (id: number) => void }} props
 */
export function ToastStack({ toasts, onDismiss }) {
  return html`<div class="bottom-4 fixed right-4 grid gap-2 w-[min(24rem,calc(100vw_-_2_*_var(--kb-space-4)))]" aria-live="polite">
    ${toasts.map(
      (
        toast,
      ) => html`<div key=${toast.id} class=${`flex items-start gap-3 rounded-control border border-l-4 border-line bg-surface p-3 shadow-md ${TOAST_EDGE[toast.kind] ?? ''}`} role=${toast.kind === 'error' ? 'alert' : 'status'}>
        <div class="flex-1">
          <p class="m-0">${toast.title}</p>
          ${toast.detail ? html`<p class="m-0 text-ink-muted text-(length:--kb-size-sm)">${toast.detail}</p>` : null}
          ${toast.reference ? html`<p class="m-0 text-ink-muted text-(length:--kb-size-sm)">Referencia: <code>${toast.reference}</code></p>` : null}
        </div>
        <button type="button" class="border-0 [background:none] text-ink-muted text-(length:--kb-size-lg) leading-none cursor-pointer" aria-label="Cerrar aviso" onClick=${() => onDismiss(toast.id)}>×</button>
      </div>`,
    )}
  </div>`;
}
