// @ts-check
import { Link } from '../components/atoms/Link.js';
import { EmptyState } from '../components/molecules/EmptyState.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { html } from '../core/html.js';

export function NotFoundPage() {
  return html`<${PageTemplate} title="Página no encontrada">
    <${EmptyState} title="Esta dirección no corresponde a ninguna sección del panel.">
      <${Link} to="/">Volver al inicio<//>
    <//>
  <//>`;
}
