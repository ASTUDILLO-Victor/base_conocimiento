// @ts-check
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';

/**
 * An error the administrator has to read: the title by code, the server's detail, the problems it
 * listed and the reference to find it in the audit trail. With `onRetry`, a button asks again.
 * @param {{ title: string, detail?: string, problems?: string[], requestId?: string, onRetry?: () => void }} props
 */
export function ErrorBanner({ title, detail, problems, requestId, onRetry }) {
  return html`<div class="kb-banner kb-banner--error" role="alert">
    <p class="kb-banner__title">${title}</p>
    ${detail ? html`<p class="kb-banner__detail">${detail}</p>` : null}
    ${problems?.length ? html`<ul class="kb-banner__list">${problems.map((problem) => html`<li key=${problem}>${problem}</li>`)}</ul>` : null}
    ${requestId ? html`<p class="kb-banner__reference">Referencia: <code>${requestId}</code></p>` : null}
    ${onRetry ? html`<div class="kb-banner__actions"><${Button} variant="secondary" onClick=${onRetry}>Reintentar<//></div>` : null}
  </div>`;
}
