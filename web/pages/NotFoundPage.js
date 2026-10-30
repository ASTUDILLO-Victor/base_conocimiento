// @ts-check
import { Heading } from '../components/atoms/Heading.js';
import { EmptyState } from '../components/molecules/EmptyState.js';
import { html } from '../core/html.js';

export function NotFoundPage() {
  return html`<section class="kb-page">
    <${Heading}>Página no encontrada<//>
    <${EmptyState} title="Esta dirección no corresponde a ninguna sección del panel.">
      <a href="#/">Volver al inicio</a>
    <//>
  </section>`;
}
