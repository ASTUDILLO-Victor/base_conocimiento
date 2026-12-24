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
  return html`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
    ${
      notices.length
        ? html`<p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Avisos de seguridad de la última semana</p>
            <ul class="mt-0.5 text-nota">
              ${notices.map((notice) => html`<li key=${`${notice.en}-${notice.texto}`}>${notice.texto}, ${formatDateTime(notice.en)}</li>`)}
            </ul>`
        : null
    }
    ${
      missing.length
        ? html`<p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Sin segundo factor, con el panel en la red</p>
            <p class="mt-0.5 text-nota">
              ${missing.map(({ usuario, rol }) => `${usuario} (${roleLabel(rol)})`).join(', ')}: no entran al panel desde su PC hasta
              activarlo desde el propio servidor.
            </p>`
        : null
    }
  </div>`;
}
