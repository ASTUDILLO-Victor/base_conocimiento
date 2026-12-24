// @ts-check
import { formatDateTime } from '../../core/format.js';
import { html, useState } from '../../core/html.js';
import { clientOrigin, clientProblems } from '../../core/oauth-clients.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { Input } from '../atoms/Input.js';
import { CopyField } from '../molecules/CopyField.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';
import { Field } from '../molecules/Field.js';

/**
 * @typedef {import('../../core/oauth-clients.js').OAuthClient} OAuthClient
 * @typedef {import('../../core/oauth-clients.js').RegisteredClient} RegisteredClient
 * @typedef {import('../../hooks/useSubmit.js').Failure} Failure
 */

/**
 * «Aplicaciones conectadas» in Sistema → Usuarios (SC-2026-026): the clients of Claude Code that ask for tokens, what
 * `kb clientes` lists, registers and removes. One registered by hand shows the command to give its owner. Removing one
 * cuts at once every token it got: the page asks first. Without OAuth on the server (`unavailable`), only why.
 * @param {{
 *   clients: OAuthClient[] | null,
 *   unavailable?: string,
 *   registered: RegisteredClient | null,
 *   busy: boolean,
 *   failure: Failure | null,
 *   onRegister: (nombre: string, puerto: number) => void,
 *   onRemove: (client: OAuthClient) => void,
 *   onDismiss: () => void,
 * }} props
 */
export function ConnectedApps({ clients, unavailable, registered, busy, failure, onRegister, onRemove, onDismiss }) {
  const [adding, setAdding] = useState(false);
  const [nombre, setNombre] = useState('');
  const [puerto, setPuerto] = useState('');
  const [problems, setProblems] = useState(/** @type {{ nombre?: string, puerto?: string }} */ ({}));
  const fields = { ...problems, ...(failure?.fields ?? {}) };
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    const found = clientProblems(nombre, puerto);
    setProblems(found);
    if (Object.keys(found).length) return;
    onRegister(nombre.trim(), Number(puerto));
    setAdding(false);
    setNombre('');
    setPuerto('');
  };

  return html`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="aplicaciones-titulo">
    <${Heading} level=${2} id="aplicaciones-titulo">Aplicaciones conectadas<//>
    ${
      unavailable
        ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${unavailable}</p>`
        : html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los Claude Code que piden tokens con el usuario y la contraseña de cada persona. Quitar uno corta ya todos sus tokens.</p>
            ${failure ? html`<${ErrorBanner} ...${failure.error} />` : null}
            ${
              registered
                ? html`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
                    <p>Se registró «${registered.nombre}». Dele este comando a su dueño: lo pega en una terminal de su PC.</p>
                    <${CopyField} id="cliente-comando" label="Comando para Claude Code" value=${registered.comando} autofocus />
                    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${Button} variant="secondary" onClick=${onDismiss}>Listo<//></div>
                  </div>`
                : null
            }
            ${
              clients?.length
                ? html`<ul class="grid gap-1 p-0 list-none">
                    ${clients.map(
                      (client) => html`<li key=${client.client_id}>
                        ${client.nombre} · <code class="wrap-anywhere">${client.client_id}</code> · ${clientOrigin(client.origen)} el ${formatDateTime(client.registrado)} ·
                        ${client.ultimo_uso ? `último uso el ${formatDateTime(client.ultimo_uso)}` : 'sin uso todavía'}
                        <${Button} variant="danger" size="sm" busy=${busy} onClick=${() => onRemove(client)}>Quitar<//>
                      </li>`,
                    )}
                  </ul>`
                : clients
                  ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Ninguna todavía: Claude Code se registra solo la primera vez que alguien entra con su usuario.</p>`
                  : null
            }
            ${
              adding
                ? html`<form class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" onSubmit=${submit} noValidate>
                    <${Field} id="cliente-nombre" label="Nombre" error=${fields.nombre ?? ''}>
                      <${Input} id="cliente-nombre" value=${nombre} onInput=${setNombre} maxLength=${100} invalid=${Boolean(fields.nombre)} required autofocus />
                    <//>
                    <${Field} id="cliente-puerto" label="Puerto de vuelta" hint="El que se le pasa a Claude Code con --callback-port." error=${fields.puerto ?? ''}>
                      <${Input} id="cliente-puerto" type="number" value=${puerto} onInput=${setPuerto} invalid=${Boolean(fields.puerto)} describedBy="cliente-puerto-hint" required />
                    <//>
                    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                      <${Button} type="submit" busy=${busy}>Registrar<//>
                      <${Button} variant="secondary" disabled=${busy} onClick=${() => setAdding(false)}>Cancelar<//>
                    </div>
                  </form>`
                : html`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
                    <${Button} variant="secondary" onClick=${() => setAdding(true)}>Registrar una a mano<//>
                  </div>`
            }`
    }
  </section>`;
}
