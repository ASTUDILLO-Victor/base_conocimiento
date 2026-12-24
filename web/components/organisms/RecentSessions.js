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
  return html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="inicio-sesiones">
    <${Heading} level=${2} id="inicio-sesiones">Sesiones de las últimas 24 horas<//>
    <ul class="grid gap-2.5 p-0 list-none [&_li]:flex [&_li]:items-center [&_li]:gap-2.5">
      ${sessions.map(
        (session) => html`<li key=${`${session.desde}-${session.usuario}-${session.direccion}`}>
          <${Avatar} name=${session.usuario} size="sm" /><span><${Link} to=${`/usuarios/${session.usuario}`}>${session.usuario}<//> (${roleLabel(session.rol)}) <span class="block text-nota text-tenue">${formatDateTime(session.desde)}, desde <code class="wrap-anywhere">${session.direccion || 'dirección desconocida'}</code></span></span>
        </li>`,
      )}
    </ul>
  </section>`;
}
