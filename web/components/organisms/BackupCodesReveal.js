// @ts-check
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { CopyField } from '../molecules/CopyField.js';

/**
 * The backup codes of a second factor (ADR-023), shown once: the server keeps only their MACs. Each one
 * signs in once in place of the code of the app, for the day the phone is not at hand.
 * @param {{ codes: string[], onDone: () => void }} props
 */
export function BackupCodesReveal({ codes, onDone }) {
  return html`<div class="kb-card kb-stack">
    <${Heading} level=${2}>Códigos de respaldo<//>
    <div class="kb-banner kb-banner--warn" role="alert">
      <p class="kb-banner__title">Estos códigos se muestran una sola vez</p>
      <p class="kb-banner__detail">
        Guárdelos en un lugar seguro, fuera del teléfono (un gestor de contraseñas o papel). Cada uno sirve una vez en lugar del código de la
        aplicación; sin el teléfono y sin estos códigos, solo un administrador puede quitarle el segundo factor.
      </p>
    </div>
    <ul class="kb-codes">
      ${codes.map((code) => html`<li key=${code}><code>${code}</code></li>`)}
    </ul>
    <${CopyField} id="codigos-respaldo" label="Los diez códigos, para copiarlos" value=${codes.join(' ')} />
    <div class="kb-actions">
      <${Button} onClick=${onDone}>Ya los guardé<//>
    </div>
  </div>`;
}
