// @ts-check
import { formatDateTime, roleLabel } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Heading } from '../atoms/Heading.js';
import { Link } from '../atoms/Link.js';

/** @typedef {{ usuario: string, rol: string, direccion: string, desde: string }} RecentSession */

/**
 * The panel sessions opened in the last day, the newest first (SC-2026-017): who, from which address and when. With the
 * panel on the network, an address nobody recognizes is the first thing to look at. Nothing when there is none.
 * @param {{ sessions: RecentSession[] }} props
 */
export function RecentSessions({ sessions }) {
  if (!sessions.length) return null;
  return html`<section class="grid gap-3 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0" aria-labelledby="inicio-sesiones">
    <${Heading} level=${2} id="inicio-sesiones">Sesiones del panel de las últimas 24 horas<//>
    <ul class="grid gap-1 m-0 p-0 list-none">
      ${sessions.map(
        (session) => html`<li key=${`${session.desde}-${session.usuario}-${session.direccion}`}>
          <${Link} to=${`/usuarios/${session.usuario}`}>${session.usuario}<//> · ${roleLabel(session.rol)} · desde${' '}
          <code class="wrap-anywhere">${session.direccion || 'dirección desconocida'}</code> · ${formatDateTime(session.desde)}
        </li>`,
      )}
    </ul>
  </section>`;
}
