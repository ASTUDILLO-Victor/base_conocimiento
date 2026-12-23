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
    return html`<section class="grid gap-3 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0" aria-labelledby="config-certificado">
      <${Heading} level=${2} id="config-certificado">Certificado TLS<//>
      <p class="text-ink-muted">El servidor no usa TLS: el certificado se configura al instalarlo (guía 1).</p>
    </section>`;
  }
  const items = [
    { label: 'Vence', value: expiry(current, now) },
    { label: 'Emitido para', value: current.sujeto },
    ...(next ? [{ label: 'Al reiniciar', value: `Toma el certificado nuevo, que vence el ${formatDate(next.vence)}` }] : []),
  ];
  return html`<section class="grid gap-3 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0" aria-labelledby="config-certificado">
    <${Heading} level=${2} id="config-certificado">Certificado TLS<//>
    <${KeyValueList} items=${items} />
    <form class="grid gap-5 max-w-form [:where(&>*)]:my-0" onSubmit=${submit} noValidate>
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
      <div class="items-center flex flex-wrap gap-2">
        <${Button} type="submit" variant="secondary" busy=${busy} disabled=${!file}>Cambiar el certificado<//>
      </div>
    </form>
  </section>`;
}
