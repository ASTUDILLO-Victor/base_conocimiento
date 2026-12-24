// @ts-check
import { html } from '../../core/html.js';

/**
 * What the server reports about itself, in its own words: the problems that stop it from working as
 * it should (git blocked, a broken audit chain…) and the warnings that deserve a look (tokens about to
 * expire, rejected tokens, unreadable records). Nothing when there are none.
 * @param {{ problems: string[], warnings: string[] }} props
 */
export function ServerNotices({ problems, warnings }) {
  return html`${
    problems.length
      ? html`<div class="group/banner-error px-3.5 py-2.5 rounded-lg bg-error-tenue" role="alert">
          <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">${problems.length === 1 ? 'El servidor tiene un problema' : `El servidor tiene ${problems.length} problemas`}</p>
          <ul class="mt-0.5 pl-5 list-disc text-nota">
            ${problems.map((problem) => html`<li key=${problem}>${problem}</li>`)}
          </ul>
        </div>`
      : null
  }
  ${
    warnings.length
      ? html`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
          <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Avisos del servidor</p>
          <ul class="mt-0.5 pl-5 list-disc text-nota">
            ${warnings.map((warning) => html`<li key=${warning}>${warning}</li>`)}
          </ul>
        </div>`
      : null
  }`;
}
