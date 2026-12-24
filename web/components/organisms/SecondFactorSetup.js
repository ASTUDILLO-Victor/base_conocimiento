// @ts-check
import { html, useState } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { Input } from '../atoms/Input.js';
import { QrCode } from '../atoms/QrCode.js';
import { CopyField } from '../molecules/CopyField.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';
import { Field } from '../molecules/Field.js';

/**
 * @typedef {{ clave: string, enlace: string, emisor: string, cuenta: string, qr: { lado: number, trazo: string } }} SecondFactorKey
 * @typedef {import('../../hooks/useSubmit.js').Failure} Failure
 */

/**
 * Setting up the second factor (ADR-023): the QR to scan with the authenticator app, or the key to type
 * in it, and the code it shows to confirm it. The page asks the server for the key (`onStart`) and sends
 * the code (`onConfirm`).
 * @param {{
 *   required: boolean,
 *   setup: SecondFactorKey | null,
 *   busy: boolean,
 *   failure: Failure | null,
 *   onStart: () => void,
 *   onConfirm: (code: string) => void,
 * }} props
 */
export function SecondFactorSetup({ required, setup, busy, failure, onStart, onConfirm }) {
  const [code, setCode] = useState('');
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (code.trim()) onConfirm(code.trim());
  };

  if (!setup) {
    return html`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="segundo-factor-titulo">
      <${Heading} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
      <p>
        ${
          required
            ? 'Su rol verifica y aprueba: para seguir usando el panel necesita un segundo factor, el código de una aplicación de autenticación en su teléfono.'
            : 'Además de la contraseña, el ingreso puede pedir el código de una aplicación de autenticación en su teléfono.'
        }
      </p>
      ${failure ? html`<${ErrorBanner} ...${failure.error} />` : null}
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${Button} busy=${busy} onClick=${onStart}>Configurar el segundo factor<//>
      </div>
    </section>`;
  }

  return html`<form class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${submit} aria-labelledby="segundo-factor-titulo">
    <${Heading} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
    <ol class="grid gap-1.5 pl-5 list-decimal">
      <li>Instale en su teléfono Google Authenticator o Microsoft Authenticator.</li>
      <li>En la aplicación, toque «+» y escanee este código QR.</li>
      <li>Escriba el código de 6 números que muestra la aplicación.</li>
    </ol>
    <${QrCode} side=${setup.qr.lado} path=${setup.qr.trazo} label=${`Código QR para agregar ${setup.emisor} (${setup.cuenta}) a la aplicación`} />
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Si no puede escanearlo, elija «Ingresar una clave de configuración» (o «Introducir clave»): como nombre,${' '}
      <strong>${setup.emisor} (${setup.cuenta})</strong>; como clave, la de abajo; tipo «Basada en el tiempo».
    </p>
    <${CopyField} id="clave-segundo-factor" label="Clave de configuración" value=${setup.clave} autofocus />
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Desde el teléfono, este enlace abre la aplicación con la cuenta ya cargada: <a href=${setup.enlace}>agregar a la aplicación</a>.</p>
    ${failure ? html`<${ErrorBanner} ...${failure.error} />` : null}
    <${Field} id="codigo-segundo-factor" label="Código de la aplicación" error=${failure?.fields['codigo'] ?? ''}>
      <${Input}
        id="codigo-segundo-factor"
        value=${code}
        onInput=${setCode}
        autocomplete="one-time-code"
        maxLength=${7}
        invalid=${Boolean(failure?.fields['codigo'])}
        required
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} type="submit" busy=${busy} disabled=${code.trim() === ''}>Confirmar<//>
      <${Button} variant="secondary" disabled=${busy} onClick=${onStart}>Generar otra clave<//>
    </div>
  </form>`;
}
