// @ts-check
import { formatDate, formatDateTime } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';

/**
 * @typedef {{ direccion: string, abierta: string, vence: string, actual: boolean }} OwnSession
 * @typedef {import('../../hooks/useSubmit.js').Failure} Failure
 */

/**
 * The owner's open panel sessions in «Mi cuenta» (SC-2026-026), this one marked, and «Cerrar las demás» for a computer
 * where it forgot to sign out; also until when its personal token works. Claude Code's sign-in is not a panel session.
 * @param {{ sessions: OwnSession[], tokenExpires?: string, busy: boolean, failure: Failure | null, onCloseOthers: () => void }} props
 */
export function OwnSessions({ sessions, tokenExpires, busy, failure, onCloseOthers }) {
  const others = sessions.filter((session) => !session.actual).length;
  return html`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="sesiones-titulo">
    <${Heading} level=${2} id="sesiones-titulo">Sesiones abiertas<//>
    ${failure ? html`<${ErrorBanner} ...${failure.error} />` : null}
    <ul class="grid gap-1 p-0 list-none">
      ${sessions.map(
        (session) => html`<li key=${`${session.abierta}-${session.direccion}`}>
          ${session.actual ? html`<${Badge} tone="info">Esta sesión<//> ` : null}desde${' '}
          <code class="wrap-anywhere">${session.direccion || 'dirección desconocida'}</code> · abierta el ${formatDateTime(session.abierta)} · vence el${' '}
          ${formatDateTime(session.vence)}
        </li>`,
      )}
    </ul>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Cerrar las demás no cierra Claude Code: su ingreso no es una sesión del panel. Cambiar la contraseña cierra todo.
      ${tokenExpires ? ` Su token personal vence el ${formatDate(tokenExpires)}.` : ''}
    </p>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} variant="secondary" busy=${busy} disabled=${others === 0} onClick=${onCloseOthers}>
        ${others === 0 ? 'No hay otras sesiones' : `Cerrar las demás (${others})`}
      <//>
    </div>
  </section>`;
}
