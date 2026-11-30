// @ts-check
import { formatDateTime } from '../../core/format.js';
import { html } from '../../core/html.js';

/** @typedef {{ texto: string, en: string, por: string }} SecurityNotice */

/**
 * What an administrator did that every administrator sees in Inicio for a week (SC-2026-016): the second factor of an
 * administrator removed by another, a new administrator. Nothing when there is none.
 * @param {{ notices: SecurityNotice[] }} props
 */
export function SecurityNotices({ notices }) {
  if (!notices.length) return null;
  return html`<div class="kb-banner kb-banner--warn" role="status">
    <p class="kb-banner__title">Avisos de seguridad de la última semana</p>
    <ul class="kb-banner__detail">
      ${notices.map((notice) => html`<li key=${`${notice.en}-${notice.texto}`}>${notice.texto}, ${formatDateTime(notice.en)}</li>`)}
    </ul>
  </div>`;
}
