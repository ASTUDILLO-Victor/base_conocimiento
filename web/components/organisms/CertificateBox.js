// @ts-check
import { formatDate } from '../../core/format.js';
import { html } from '../../core/html.js';
import { daysUntil } from '../../core/server.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { FileDrop } from '../molecules/FileDrop.js';
import { KeyValueList } from '../molecules/KeyValueList.js';

/** @typedef {import('../../core/server.js').CertificateView} CertificateView */

/** Until when a certificate is valid, with the days left. @param {CertificateView} certificate @param {number} now */
function expiry(certificate, now) {
  const days = daysUntil(certificate.vence, now);
  const when = formatDate(certificate.vence);
  return days < 0 ? `Venció el ${when}` : `${when} (${days === 0 ? 'hoy' : `en ${days} día(s)`})`;
}

/**
 * The TLS certificate (SC-2026-024): the one the server runs with, the new one it takes on restarting if there is one,
 * and «Cambiar el certificado», which takes the certificate TI hands in for the installed key (never the private key)
 * and keeps it in a new file. Without TLS there is no certificate to change: it is set up with the installation.
 * @param {{
 *   current?: CertificateView,
 *   next?: CertificateView,
 *   file: File | null,
 *   error?: string,
 *   busy: boolean,
 *   now: number,
 *   onFile: (file: File | null) => void,
 *   onSubmit: () => void,
 * }} props
 */
export function CertificateBox({ current, next, file, error, busy, now, onFile, onSubmit }) {
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (!busy && file) onSubmit();
  };
  if (!current) {
    return html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="config-certificado">
      <${Heading} level=${2} id="config-certificado">Certificado TLS<//>
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El servidor no usa TLS: el certificado se configura al instalarlo (guía 1).</p>
    </section>`;
  }
  const items = [
    { label: 'Vence', value: expiry(current, now) },
    { label: 'Emitido para', value: current.sujeto },
    ...(next ? [{ label: 'Al reiniciar', value: `Toma el certificado nuevo, que vence el ${formatDate(next.vence)}` }] : []),
  ];
  return html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="config-certificado">
    <${Heading} level=${2} id="config-certificado">Certificado TLS<//>
    <${KeyValueList} items=${items} />
    <form class="group/stack grid gap-4 max-w-3xl @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${submit} noValidate>
      <${FileDrop}
        id="config-certificado-archivo"
        label="Certificado nuevo"
        file=${file}
        onChange=${onFile}
        accept=".pem,.crt,.cer"
        hint="El que entrega TI para la clave privada instalada, en PEM y con su cadena. La clave privada no se envía: queda en la máquina del servidor."
        error=${error}
        disabled=${busy}
      />
      <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        <${Button} type="submit" variant="secondary" busy=${busy} disabled=${!file}>Cambiar el certificado<//>
      </div>
    </form>
  </section>`;
}
