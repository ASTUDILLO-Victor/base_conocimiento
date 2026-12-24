// @ts-check
import { kitSteps } from '../../core/kit.js';
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';

/**
 * «Instalar en mi PC» (SC-2026-033): the kit of Claude Code as a file built by the server, with its
 * address already in, and the three steps after it. Without the server's address there is nothing to
 * download: the button waits for the administrator.
 * @param {{
 *   info: import('../../core/kit.js').KitInfo | null,
 *   hostsLine?: string,
 *   busy?: boolean,
 *   failure?: ReturnType<typeof import('../../core/errors.js').describeError> | null,
 *   onDownload: () => void,
 * }} props
 */
export function KitInstall({ info, hostsLine, busy = false, failure = null, onDownload }) {
  const ready = Boolean(info?.servidor);
  return html`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="kit-titulo">
    <h2 id="kit-titulo" class="mt-0 mb-3 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance] group-[&]/page-header:m-0 group-[&]/dialog-body:m-0 group-[&]/stack:m-0 group-[&]/actions:m-0 group-[&]/health-check:m-0 group-[&]/login-card:m-0 group-[&]/form-parte:m-0">Instalar en mi PC</h2>
    <p>
      El kit conecta Claude Code con la base: las skills /kb:contexto, /kb:cerrar y /kb:doc, y la conexión con el servidor.
      ${info ? html` Versión ${info.version}.` : null}
    </p>
    ${failure ? html`<${ErrorBanner} ...${failure} />` : null}
    ${
      info && !ready
        ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Todavía no se puede descargar: falta la dirección del servidor en su configuración. Avísele al administrador.</p>`
        : null
    }
    ${
      info && ready
        ? html`<ol class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
            ${kitSteps(info.modo).map((step) => html`<li>${step}</li>`)}
          </ol>`
        : null
    }
    ${
      hostsLine
        ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
            Su PC todavía no encuentra el servidor por su nombre. Antes de instalar, agregue esta línea al archivo
            C:\\Windows\\System32\\drivers\\etc\\hosts (como administrador): <code>${hostsLine}</code>
          </p>`
        : null
    }
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} busy=${busy} disabled=${!ready} onClick=${onDownload}>${info ? `Descargar ${info.archivo}` : 'Descargar el kit'}<//>
    </div>
  </section>`;
}
