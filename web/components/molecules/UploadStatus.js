// @ts-check
import { formatBytes } from '../../core/documents.js';
import { html } from '../../core/html.js';
import { Link } from '../atoms/Link.js';
import { ProgressBar } from '../atoms/ProgressBar.js';
import { ErrorBanner } from './ErrorBanner.js';

/** @typedef {import('../../hooks/useUpload.js').UploadFailure} UploadFailure */

/**
 * Where an upload stands: how much went out while it runs, and if the server rejected it, why, with a
 * link to each document that already holds the same file.
 * @param {{ id: string, progress: { sent: number, total: number } | null, failure: UploadFailure | null }} props
 */
export function UploadStatus({ id, progress, failure }) {
  if (progress) {
    const percent = progress.total ? Math.round((progress.sent / progress.total) * 100) : 0;
    const text =
      progress.sent >= progress.total
        ? 'Enviado; el servidor lo está guardando…'
        : `${formatBytes(progress.sent)} de ${formatBytes(progress.total)} (${percent} %)`;
    return html`<${ProgressBar} id=${id} label="Enviando el archivo" value=${progress.sent} max=${progress.total} text=${text} />`;
  }
  if (!failure) return null;
  return html`<${ErrorBanner} ...${failure.error} />
    ${
      failure.similar.length
        ? html`<ul class="grid gap-1 m-0 p-0 list-none" aria-label="Documentos con el mismo archivo">
            ${failure.similar.map((item) => html`<li key=${item.id}><${Link} to=${`/documentos/${item.id}`}><code>${item.id}</code><//> ${item.titulo}</li>`)}
          </ul>`
        : null
    }`;
}
