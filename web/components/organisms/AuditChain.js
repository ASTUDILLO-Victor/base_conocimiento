// @ts-check
import { plural } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { Spinner } from '../atoms/Spinner.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';
import { StatTile } from '../molecules/StatTile.js';

/** @typedef {import('../../core/types.js').AuditVerification} AuditVerification */

/** A line the server could not finish writing is not a record; the chain goes on around it. @param {AuditVerification} result */
function skippedNote(result) {
  const skipped = result.saltadas ?? [];
  return skipped.length ? `; ${plural(skipped.length, 'línea ilegible', 'líneas ilegibles')} (${skipped.join(', ')})` : '';
}

/** Since when the key signs the chain and how many anchors it was compared with (SC-2026-032). @param {AuditVerification} result */
function keyNote(result) {
  const key = result.con_clave_desde ? `con clave desde ${result.con_clave_desde}` : 'todavía sin clave';
  return `; ${key}; ${plural(result.anclas ?? 0, 'ancla diaria', 'anclas diarias')}`;
}

/**
 * The month of the file where the chain breaks, `AAAA-MM`: what «Exportar el tramo afectado» takes. Undefined when
 * it breaks in the anchors.
 * @param {string | undefined} brokenAt
 */
export function brokenMonth(brokenAt) {
  return /^(\d{4}-\d{2})\.jsonl:/.exec(brokenAt ?? '')?.[1];
}

/** @param {AuditVerification} result */
function chainTile(result) {
  if (result.ok) {
    return html`<${StatTile}
      label="Cadena de auditoría"
      value="Íntegra"
      tone=${result.saltadas?.length ? 'warn' : 'ok'}
      hint=${`${plural(result.records, 'registro verificado', 'registros verificados')}${keyNote(result)}${skippedNote(result)}`}
    />`;
  }
  return html`<${StatTile}
    label="Cadena de auditoría"
    value="Rota"
    tone="danger"
    hint=${`Se rompe en ${result.brokenAt}${result.motivo ? ` (${result.motivo})` : ''}, después de ${plural(result.records, 'registro íntegro', 'registros íntegros')}${keyNote(result)}${skippedNote(result)}`}
  />`;
}

/**
 * Whether the audit trail is intact: each record keeps the hash of the previous one, signed with a key of the
 * server, and once a day the head of the chain is anchored, so an edited or deleted line, or an end cut, breaks the
 * chain there. A broken chain is kept as it is: the panel offers to export the month where it breaks, never to
 * repair it. The heading goes first for screen readers; the CSS puts the result on the left.
 * @param {{
 *   result: AuditVerification | undefined,
 *   error: { title: string, detail?: string, requestId?: string } | null,
 *   checking: boolean,
 *   onVerify: () => void,
 *   onExportBroken?: (month: string) => void,
 *   exporting?: boolean,
 * }} props
 */
export function AuditChain({ result, error, checking, onVerify, onExportBroken, exporting = false }) {
  let state = html`<${Spinner} label="Verificando la cadena" />`;
  if (result) state = chainTile(result);
  else if (error) state = html`<${ErrorBanner} ...${error} />`;
  const month = result && !result.ok ? brokenMonth(result.brokenAt) : undefined;
  return html`<section class="grid items-start gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [grid-template:'text'_'state'_/_1fr] group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[44rem]:[grid-template:'state_text'_/_minmax(11rem,_14rem)_1fr]" aria-labelledby="auditoria-cadena">
    <div class="group/stack grid gap-2.5 text-nota [grid-area:text] [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
      <${Heading} level=${2} id="auditoria-cadena">Integridad<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
        Cada registro guarda la huella del anterior, firmada con una clave del servidor, y una vez por día se anota la última en un ancla que viaja en el respaldo:
        si alguien edita o borra una línea, o corta el final, la cadena se rompe en ese punto. Es la misma comprobación que <code>kb auditoria verificar</code>.
      </p>
      ${
        month && onExportBroken
          ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La cadena rota no se repara: se conserva tal como está. Exporte el mes donde se rompe para investigarlo.</p>`
          : null
      }
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${Button} variant="secondary" busy=${checking} onClick=${onVerify}>Verificar de nuevo<//>
        ${month && onExportBroken ? html`<${Button} variant="secondary" busy=${exporting} onClick=${() => onExportBroken(month)}>Exportar el tramo afectado<//>` : null}
      </div>
    </div>
    <div class="[grid-area:state]">${state}</div>
  </section>`;
}
