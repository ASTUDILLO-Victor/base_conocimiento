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
      ? html`<div class="py-3 px-4 rounded-control border border-danger bg-danger-tint [&_p]:m-0" role="alert">
          <p class="font-semibold">${problems.length === 1 ? 'El servidor tiene un problema' : `El servidor tiene ${problems.length} problemas`}</p>
          <ul class="mt-1 mb-0 list-disc pl-6 text-(length:--kb-size-sm)">
            ${problems.map((problem) => html`<li key=${problem}>${problem}</li>`)}
          </ul>
        </div>`
      : null
  }
  ${
    warnings.length
      ? html`<div class="py-3 px-4 rounded-control border border-warn bg-warn-tint [&_p]:m-0" role="status">
          <p class="font-semibold">Avisos del servidor</p>
          <ul class="mt-1 mb-0 list-disc pl-6 text-(length:--kb-size-sm)">
            ${warnings.map((warning) => html`<li key=${warning}>${warning}</li>`)}
          </ul>
        </div>`
      : null
  }`;
}
