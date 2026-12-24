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
  return html`<div class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
    <${Heading} level=${2}>Códigos de respaldo<//>
    <div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="alert">
      <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">Estos códigos se muestran una sola vez</p>
      <p class="mt-0.5 text-nota">
        Guárdelos en un lugar seguro, fuera del teléfono (un gestor de contraseñas o papel). Cada uno sirve una vez en lugar del código de la
        aplicación; sin el teléfono y sin estos códigos, solo un administrador puede quitarle el segundo factor.
      </p>
    </div>
    <ul class="grid gap-x-6 gap-y-1 p-0 list-none [grid-template-columns:repeat(2,_max-content)]">
      ${codes.map((code) => html`<li key=${code}><code>${code}</code></li>`)}
    </ul>
    <${CopyField} id="codigos-respaldo" label="Los diez códigos, para copiarlos" value=${codes.join(' ')} />
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} onClick=${onDone}>Ya los guardé<//>
    </div>
  </div>`;
}
