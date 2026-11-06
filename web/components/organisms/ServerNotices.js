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
      ? html`<div class="kb-banner kb-banner--error" role="alert">
          <p class="kb-banner__title">${problems.length === 1 ? 'El servidor tiene un problema' : `El servidor tiene ${problems.length} problemas`}</p>
          <ul class="kb-banner__list">
            ${problems.map((problem) => html`<li key=${problem}>${problem}</li>`)}
          </ul>
        </div>`
      : null
  }
  ${
    warnings.length
      ? html`<div class="kb-banner kb-banner--warn" role="status">
          <p class="kb-banner__title">Avisos del servidor</p>
          <ul class="kb-banner__list">
            ${warnings.map((warning) => html`<li key=${warning}>${warning}</li>`)}
          </ul>
        </div>`
      : null
  }`;
}
