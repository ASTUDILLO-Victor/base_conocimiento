// @ts-check
import { Heading } from '../components/atoms/Heading.js';
import { formatDate } from '../core/format.js';
import { html } from '../core/html.js';
import { useSession } from '../hooks/useSession.js';

/** The start page: who is signed in and until when the token is valid. */
export function HomePage() {
  const session = useSession();
  if (!session) return null;
  const { user } = session;
  return html`<section class="kb-page">
    <${Heading}>Inicio<//>
    <dl class="kb-facts">
      <dt>Sesión</dt>
      <dd>${user.name} (${user.user})</dd>
      <dt>Rol</dt>
      <dd>${user.role}</dd>
      <dt>Proyectos</dt>
      <dd>${user.projects.includes('*') ? 'Todos' : user.projects.join(', ')}</dd>
      <dt>El token vence</dt>
      <dd>${formatDate(user.expires)}</dd>
    </dl>
  </section>`;
}
