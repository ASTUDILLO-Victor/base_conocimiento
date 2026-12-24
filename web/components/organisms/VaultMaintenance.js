// @ts-check
import { formatDateTime } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { KeyValueList } from '../molecules/KeyValueList.js';

/** @typedef {import('../../core/types.js').VaultReport} VaultReport */

/**
 * The vault the server serves and its upkeep, in Sistema → Servidor (SC-2026-042, D3: it was a block of Inicio): its
 * folder, the commit it serves, the folder of the code and when it last looked for edits; «Sincronizar» and
 * «Recargar», each with what it does. One waits for the other; both wait while the server restarts.
 * @param {{
 *   report: VaultReport,
 *   syncing: boolean,
 *   reloading: boolean,
 *   onSync: () => void,
 *   onReload: () => void,
 *   disabled?: boolean,
 * }} props
 */
export function VaultMaintenance({ report, syncing, reloading, onSync, onReload, disabled = false }) {
  return html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-vault">
    <${Heading} level=${2} id="servidor-vault">Vault<//>
    <${KeyValueList}
      items=${[
        { label: 'Carpeta del vault', value: html`<code class="wrap-anywhere">${report.vault_dir}</code>` },
        { label: 'Commit servido', value: html`<code class="wrap-anywhere">${report.served_commit}</code>` },
        ...(report.codigo ? [{ label: 'Carpeta del código', value: html`<code class="wrap-anywhere">${report.codigo.carpeta}</code>` }] : []),
        { label: 'Última revisión de ediciones', value: formatDateTime(report.ultima_sincronizacion) },
      ]}
    />
    <div class="grid items-center gap-x-3 gap-y-2 text-nota [grid-template-columns:max-content_minmax(0,_1fr)]">
      <${Button} variant="secondary" busy=${syncing} disabled=${disabled || reloading} onClick=${onSync}>Sincronizar<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Confirma ya las ediciones hechas en el servidor (Obsidian), sin esperar el período de calma.</p>
      <${Button} variant="secondary" busy=${reloading} disabled=${disabled || syncing} onClick=${onReload}>Recargar<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Vuelve a leer todos los archivos del vault, como al reiniciar el servidor.</p>
    </div>
  </section>`;
}
