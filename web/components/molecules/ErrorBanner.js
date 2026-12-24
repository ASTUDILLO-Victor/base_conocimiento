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
  return html`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
    <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${title}</p>
    ${detail ? html`<p class="mt-0.5 text-nota">${detail}</p>` : null}
    ${problems?.length ? html`<ul class="mt-0.5 pl-5 list-disc text-nota">${problems.map((problem) => html`<li key=${problem}>${problem}</li>`)}</ul>` : null}
    ${requestId ? html`<p class="mt-0.5 text-nota">Referencia: <code>${requestId}</code></p>` : null}
    ${
      onRetry || action
        ? html`<div class="flex gap-2 mt-2.5">
            ${action ? html`<${Button} variant="secondary" onClick=${action.onClick}>${action.label}<//>` : null}
            ${onRetry ? html`<${Button} variant="secondary" onClick=${onRetry}>Reintentar<//>` : null}
          </div>`
        : null
    }
  </div>`;
}
