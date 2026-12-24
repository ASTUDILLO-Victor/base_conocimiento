// @ts-check
import { backupCodesLeft } from '../../core/format.js';
import { html, useState } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { Input } from '../atoms/Input.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';
import { Field } from '../molecules/Field.js';

/**
 * @typedef {import('../../hooks/useSubmit.js').Failure} Failure
 * @typedef {'codigos' | 'quitar'} FactorAction
 */

const ACTIONS = {
  codigos: {
    label: 'Nuevos códigos de respaldo',
    submit: 'Generar códigos nuevos',
    note: 'Los anteriores dejan de servir y los nuevos se muestran una sola vez.',
  },
  quitar: {
    label: 'Quitar el segundo factor',
    submit: 'Quitar el segundo factor',
    note: 'Para cambiar de teléfono: quítelo y configure uno nuevo en esta misma página.',
  },
};

/**
 * The owner's active second factor in «Mi cuenta» (SC-2026-026): how many backup codes are left, and new codes or
 * removing it, each with its password and a code of the app or a backup one (a session left open is not enough). A
 * role that requires it is asked for a new one at the next sign-in.
 * @param {{
 *   left: number,
 *   required: boolean,
 *   busy: boolean,
 *   failure: Failure | null,
 *   onSubmit: (action: FactorAction, contrasena: string, codigo: string) => void,
 * }} props
 */
export function SecondFactorManage({ left, required, busy, failure, onSubmit }) {
  const [action, setAction] = useState(/** @type {FactorAction | null} */ (null));
  const [contrasena, setContrasena] = useState('');
  const [codigo, setCodigo] = useState('');
  const fields = failure?.fields ?? {};
  const choose = (/** @type {FactorAction | null} */ next) => {
    setAction(next);
    setContrasena('');
    setCodigo('');
  };
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (action && contrasena && codigo.trim()) onSubmit(action, contrasena, codigo.trim());
  };

  return html`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="segundo-factor-titulo">
    <${Heading} level=${2} id="segundo-factor-titulo">Verificación en dos pasos<//>
    <p>Activa: el ingreso pide el código de su aplicación. ${backupCodesLeft(left)} sin usar.</p>
    ${
      action
        ? html`<form class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" onSubmit=${submit}>
            <${Heading} level=${3}>${ACTIONS[action].label}<//>
            <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
              ${ACTIONS[action].note}${action === 'quitar' && required ? ' Su rol lo exige: el próximo ingreso le pide uno nuevo.' : ''}
            </p>
            ${failure ? html`<${ErrorBanner} ...${failure.error} />` : null}
            <${Field} id="factor-contrasena" label="Su contraseña" error=${fields['contrasena'] ?? ''}>
              <${Input}
                id="factor-contrasena"
                type="password"
                value=${contrasena}
                onInput=${setContrasena}
                autocomplete="current-password"
                invalid=${Boolean(fields['contrasena'])}
                required
                autofocus
              />
            <//>
            <${Field} id="factor-codigo" label="Código de la aplicación o uno de respaldo" error=${fields['codigo'] ?? ''}>
              <${Input} id="factor-codigo" value=${codigo} onInput=${setCodigo} autocomplete="one-time-code" invalid=${Boolean(fields['codigo'])} required />
            <//>
            <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
              <${Button} type="submit" variant=${action === 'quitar' ? 'danger' : 'primary'} busy=${busy} disabled=${!contrasena || !codigo.trim()}>
                ${ACTIONS[action].submit}
              <//>
              <${Button} variant="secondary" disabled=${busy} onClick=${() => choose(null)}>Cancelar<//>
            </div>
          </form>`
        : html`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
            <${Button} variant="secondary" onClick=${() => choose('codigos')}>${ACTIONS.codigos.label}<//>
            <${Button} variant="danger" onClick=${() => choose('quitar')}>${ACTIONS.quitar.label}<//>
          </div>`
    }
  </section>`;
}
