// @ts-check
import { formatDateTime, roleLabel } from '../../core/format.js';
import { html } from '../../core/html.js';

/** @typedef {{ texto: string, en: string, por: string }} SecurityNotice */
/** @typedef {{ usuario: string, rol: string }} MissingSecondFactor */

/**
 * What an administrator did that every administrator sees in Inicio for a week (SC-2026-016): the second factor of an
 * administrator removed by another, a new administrator. With the panel on the network (SC-2026-017), also the
 * reviewers and administrators without a second factor, who cannot open it from their machines. Nothing when there is none.
 * @param {{ notices: SecurityNotice[], missing?: MissingSecondFactor[] }} props
 */
export function SecurityNotices({ notices, missing = [] }) {
  if (!notices.length && !missing.length) return null;
  return html`<div class="kb-banner kb-banner--warn" role="status">
    ${
      notices.length
        ? html`<p class="kb-banner__title">Avisos de seguridad de la última semana</p>
            <ul class="kb-banner__detail">
              ${notices.map((notice) => html`<li key=${`${notice.en}-${notice.texto}`}>${notice.texto}, ${formatDateTime(notice.en)}</li>`)}
            </ul>`
        : null
    }
    ${
      missing.length
        ? html`<p class="kb-banner__title">Sin segundo factor, con el panel en la red</p>
            <p class="kb-banner__detail">
              ${missing.map(({ usuario, rol }) => `${usuario} (${roleLabel(rol)})`).join(', ')}: no entran al panel desde su PC hasta
              activarlo desde el propio servidor.
            </p>`
        : null
    }
  </div>`;
}
