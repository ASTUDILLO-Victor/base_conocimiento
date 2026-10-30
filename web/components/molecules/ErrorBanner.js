// @ts-check
import { html } from '../../core/html.js';

/**
 * An error the administrator has to read: the title by code, the server's detail and the reference to
 * find it in the audit trail.
 * @param {{ title: string, detail?: string, requestId?: string }} props
 */
export function ErrorBanner({ title, detail, requestId }) {
  return html`<div class="kb-banner kb-banner--error" role="alert">
    <p class="kb-banner__title">${title}</p>
    ${detail ? html`<p class="kb-banner__detail">${detail}</p>` : null}
    ${requestId ? html`<p class="kb-banner__reference">Referencia: <code>${requestId}</code></p>` : null}
  </div>`;
}
