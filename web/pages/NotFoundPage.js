// @ts-check
import { Link } from '../components/atoms/Link.js';
import { EmptyState } from '../components/molecules/EmptyState.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { html } from '../core/html.js';
import { useSession } from '../hooks/useSession.js';
import { homeFor } from '../routes.js';

/** Also what a reviewer sees on an address of the administrator's: the panel does not say it exists. */
export function NotFoundPage() {
  const session = useSession();
  return html`<${PageTemplate} title="Página no encontrada">
    <${EmptyState} title="Esta dirección no corresponde a ninguna sección del panel.">
      <${Link} to=${homeFor(session?.user.role ?? '')}>Volver al inicio<//>
    <//>
  <//>`;
}
