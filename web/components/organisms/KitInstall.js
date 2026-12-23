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
  return html`<section class="grid gap-6 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0" aria-labelledby="kit-titulo">
    <h2 id="kit-titulo" class="m-0 text-lg font-semibold">Instalar en mi PC</h2>
    <p>
      El kit conecta Claude Code con la base: las skills /kb:contexto, /kb:cerrar y /kb:doc, y la conexión con el servidor.
      ${info ? html` Versión ${info.version}.` : null}
    </p>
    ${failure ? html`<${ErrorBanner} ...${failure} />` : null}
    ${
      info && !ready
        ? html`<p class="text-ink-muted">Todavía no se puede descargar: falta la dirección del servidor en su configuración. Avísele al administrador.</p>`
        : null
    }
    ${
      info && ready
        ? html`<ol class="grid list-decimal gap-3 pl-10 [:where(&>*)]:my-0">
            ${kitSteps(info.modo).map((step) => html`<li>${step}</li>`)}
          </ol>`
        : null
    }
    ${
      hostsLine
        ? html`<p class="text-ink-muted">
            Su PC todavía no encuentra el servidor por su nombre. Antes de instalar, agregue esta línea al archivo
            C:\\Windows\\System32\\drivers\\etc\\hosts (como administrador): <code>${hostsLine}</code>
          </p>`
        : null
    }
    <div class="items-center flex flex-wrap gap-2">
      <${Button} busy=${busy} disabled=${!ready} onClick=${onDownload}>${info ? `Descargar ${info.archivo}` : 'Descargar el kit'}<//>
    </div>
  </section>`;
}
