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
  return html`<section class="grid gap-6 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0" aria-labelledby="sesiones-titulo">
    <${Heading} level=${2} id="sesiones-titulo">Sesiones abiertas<//>
    ${failure ? html`<${ErrorBanner} ...${failure.error} />` : null}
    <ul class="grid gap-1 m-0 p-0 list-none">
      ${sessions.map(
        (session) => html`<li key=${`${session.abierta}-${session.direccion}`}>
          ${session.actual ? html`<${Badge} tone="info">Esta sesión<//> ` : null}desde${' '}
          <code class="wrap-anywhere">${session.direccion || 'dirección desconocida'}</code> · abierta el ${formatDateTime(session.abierta)} · vence el${' '}
          ${formatDateTime(session.vence)}
        </li>`,
      )}
    </ul>
    <p class="text-ink-muted">
      Cerrar las demás no cierra Claude Code: su ingreso no es una sesión del panel. Cambiar la contraseña cierra todo.
      ${tokenExpires ? ` Su token personal vence el ${formatDate(tokenExpires)}.` : ''}
    </p>
    <div class="items-center flex flex-wrap gap-2">
      <${Button} variant="secondary" busy=${busy} disabled=${others === 0} onClick=${onCloseOthers}>
        ${others === 0 ? 'No hay otras sesiones' : `Cerrar las demás (${others})`}
      <//>
    </div>
  </section>`;
}
