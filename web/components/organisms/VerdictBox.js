// @ts-check
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';

/**
 * The verdict of a reviewer on an entry that waits for one, given from its page once it was read (SC-2026-018): the row
 * of the queue no longer offers it. «Verificada» records who checked it and when; «No verificable», that there is no
 * way to check it.
 * @param {{ busy?: 'verificado' | 'no-verificable' | undefined, onVerdict: (verdict: 'verificado' | 'no-verificable') => void }} props
 */
export function VerdictBox({ busy, onVerdict }) {
  return html`<section class="kb-card kb-stack kb-stack--tight" aria-labelledby="entrada-veredicto">
    <${Heading} level=${2} id="entrada-veredicto">Verificación<//>
    <p class="kb-muted">Esta entrada espera el veredicto de un revisor. Revísela antes de marcarla.</p>
    <div class="kb-actions">
      <${Button} variant="secondary" busy=${busy === 'verificado'} disabled=${busy !== undefined && busy !== 'verificado'} onClick=${() => onVerdict('verificado')}>
        Verificada
      <//>
      <${Button} variant="ghost" busy=${busy === 'no-verificable'} disabled=${busy !== undefined && busy !== 'no-verificable'} onClick=${() => onVerdict('no-verificable')}>
        No verificable
      <//>
    </div>
  </section>`;
}
