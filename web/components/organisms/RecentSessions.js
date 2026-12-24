// @ts-check
import { Avatar } from '../atoms/Avatar.js';
import { Heading } from '../atoms/Heading.js';
import { Link } from '../atoms/Link.js';
import { formatDateTime, roleLabel } from '../../core/format.js';
import { html } from '../../core/html.js';

/** @typedef {{ usuario: string, rol: string, direccion: string, desde: string }} RecentSession */

/**
 * The panel sessions opened in the last day, the newest first (SC-2026-017): who, from which address and when. With the
 * panel on the network, an address nobody recognizes is the first thing to look at. Nothing when there is none.
 * @param {{ sessions: RecentSession[] }} props
 */
export function RecentSessions({ sessions }) {
  if (!sessions.length) return null;
  return html`<section class="kb-card kb-stack kb-stack--tight" aria-labelledby="inicio-sesiones">
    <${Heading} level=${2} id="inicio-sesiones">Sesiones de las últimas 24 horas<//>
    <ul class="kb-ref-list kb-gente">
      ${sessions.map(
        (session) => html`<li key=${`${session.desde}-${session.usuario}-${session.direccion}`}>
          <${Avatar} name=${session.usuario} size="sm" /><span><${Link} to=${`/usuarios/${session.usuario}`}>${session.usuario}<//> (${roleLabel(session.rol)}) <span class="kb-table__meta">${formatDateTime(session.desde)}, desde <code class="kb-path">${session.direccion || 'dirección desconocida'}</code></span></span>
        </li>`,
      )}
    </ul>
  </section>`;
}
