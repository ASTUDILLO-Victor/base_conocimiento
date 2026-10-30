// @ts-check
import { plural } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { Spinner } from '../atoms/Spinner.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';
import { StatTile } from '../molecules/StatTile.js';

/** @typedef {import('../../core/types.js').AuditVerification} AuditVerification */

/** @param {AuditVerification} result */
function chainTile(result) {
  if (result.ok) {
    return html`<${StatTile} label="Cadena de auditoría" value="Íntegra" tone="ok" hint=${plural(result.records, 'registro verificado', 'registros verificados')} />`;
  }
  return html`<${StatTile}
    label="Cadena de auditoría"
    value="Rota"
    tone="danger"
    hint=${`Se rompe en ${result.brokenAt}, después de ${plural(result.records, 'registro íntegro', 'registros íntegros')}`}
  />`;
}

/**
 * Whether the audit trail is intact: each record keeps the hash of the previous one, so an edited or
 * deleted line breaks the chain there. The heading goes first for screen readers; the CSS puts the
 * result on the left.
 * @param {{
 *   result: AuditVerification | undefined,
 *   error: { title: string, detail?: string, requestId?: string } | null,
 *   checking: boolean,
 *   onVerify: () => void,
 * }} props
 */
export function AuditChain({ result, error, checking, onVerify }) {
  let state = html`<${Spinner} label="Verificando la cadena" />`;
  if (result) state = chainTile(result);
  else if (error) state = html`<${ErrorBanner} ...${error} />`;
  return html`<section class="kb-card kb-chain" aria-labelledby="auditoria-cadena">
    <div class="kb-chain__text kb-stack kb-stack--tight">
      <${Heading} level=${2} id="auditoria-cadena">Integridad<//>
      <p class="kb-muted">
        Cada registro guarda la huella del anterior: si alguien edita o borra una línea, la cadena se rompe en ese punto. Es la misma comprobación que <code>kb auditoria verificar</code>.
      </p>
      <div class="kb-actions"><${Button} variant="secondary" busy=${checking} onClick=${onVerify}>Verificar de nuevo<//></div>
    </div>
    <div class="kb-chain__state">${state}</div>
  </section>`;
}
