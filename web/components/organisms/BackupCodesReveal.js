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
  return html`<div class="grid gap-6 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0">
    <${Heading} level=${2}>Códigos de respaldo<//>
    <div class="py-3 px-4 rounded-control border border-warn bg-warn-tint [&_p]:m-0" role="alert">
      <p class="font-semibold">Estos códigos se muestran una sola vez</p>
      <p class="mt-1 text-(length:--kb-size-sm)">
        Guárdelos en un lugar seguro, fuera del teléfono (un gestor de contraseñas o papel). Cada uno sirve una vez en lugar del código de la
        aplicación; sin el teléfono y sin estos códigos, solo un administrador puede quitarle el segundo factor.
      </p>
    </div>
    <ul class="grid gap-2 grid-cols-[repeat(2,max-content)] m-0 p-0 list-none">
      ${codes.map((code) => html`<li key=${code}><code>${code}</code></li>`)}
    </ul>
    <${CopyField} id="codigos-respaldo" label="Los diez códigos, para copiarlos" value=${codes.join(' ')} />
    <div class="items-center flex flex-wrap gap-2">
      <${Button} onClick=${onDone}>Ya los guardé<//>
    </div>
  </div>`;
}
