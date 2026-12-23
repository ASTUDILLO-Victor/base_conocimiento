// @ts-check
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';

/**
 * An error the administrator has to read: the title by code, the server's detail, the problems it
 * listed and the reference to find it in the audit trail. With `onRetry`, a button asks again; with
 * `action`, a button offers the way out the server suggests (such as proposing the change).
 * @param {{
 *   title: string,
 *   detail?: string,
 *   problems?: string[],
 *   requestId?: string,
 *   onRetry?: () => void,
 *   action?: { label: string, onClick: () => void },
 * }} props
 */
export function ErrorBanner({ title, detail, problems, requestId, onRetry, action }) {
  return html`<div class="py-3 px-4 rounded-control border border-danger bg-danger-tint [&_p]:m-0" role="alert">
    <p class="font-semibold">${title}</p>
    ${detail ? html`<p class="mt-1 text-(length:--kb-size-sm)">${detail}</p>` : null}
    ${problems?.length ? html`<ul class="mt-1 mb-0 list-disc pl-6 text-(length:--kb-size-sm)">${problems.map((problem) => html`<li key=${problem}>${problem}</li>`)}</ul>` : null}
    ${requestId ? html`<p class="mt-1 text-(length:--kb-size-sm)">Referencia: <code>${requestId}</code></p>` : null}
    ${
      onRetry || action
        ? html`<div class="mt-3">
            ${action ? html`<${Button} variant="secondary" onClick=${action.onClick}>${action.label}<//>` : null}
            ${onRetry ? html`<${Button} variant="secondary" onClick=${onRetry}>Reintentar<//>` : null}
          </div>`
        : null
    }
  </div>`;
}
