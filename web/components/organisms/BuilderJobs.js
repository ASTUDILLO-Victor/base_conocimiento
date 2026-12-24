// @ts-check
import { formatDateTime, shortSha } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { DataTable } from './DataTable.js';

/** @typedef {import('../../core/types.js').BuilderJob} BuilderJob */

const RESULTS = /** @type {const} */ ({
  construido: { label: 'Construido', tone: 'ok' },
  sin_cambios: { label: 'Sin cambios', tone: 'neutral' },
  error: { label: 'Error', tone: 'danger' },
});
const ORIGINS = { sondeo: 'Sondeo', panel: 'Panel', webhook: 'Webhook' };

/**
 * The builder's last jobs, the newest first: when, which repository and branch, why (its poll, the panel,
 * GitLab's webhook), how it ended and how long it took; a failed one with its message, already without secrets.
 * @param {{ jobs: BuilderJob[] }} props
 */
export function BuilderJobs({ jobs }) {
  /** @type {Array<import('./DataTable.js').Column<BuilderJob>>} */
  const columns = [
    { key: 'inicio', label: 'Inicio', nowrap: true, render: (job) => formatDateTime(job.inicio) },
    {
      key: 'repositorio',
      label: 'Repositorio',
      render: (job) =>
        html`<span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${job.proyecto} · ${job.repo}</span>
          <span class="block text-nota text-tenue">${job.rama}${job.commit ? html` · <code>${shortSha(job.commit)}</code>` : null}</span>`,
    },
    { key: 'origen', label: 'Origen', nowrap: true, render: (job) => ORIGINS[job.origen] ?? job.origen },
    {
      key: 'resultado',
      label: 'Resultado',
      render: (job) => {
        const result = RESULTS[job.resultado] ?? { label: job.resultado, tone: 'neutral' };
        return html`<${Badge} tone=${result.tone} dot>${result.label}<//>${job.de_cero ? html`<span class="block text-nota text-tenue">de cero</span>` : null}
          ${job.error ? html`<span class="block text-nota text-tenue">${job.error}</span>` : null}`;
      },
    },
    { key: 'duracion', label: 'Duración', nowrap: true, render: (job) => `${(job.duracion_ms / 1000).toLocaleString('es', { maximumFractionDigits: 1 })} s` },
  ];
  return html`<${DataTable}
    caption="Últimos trabajos del constructor"
    columns=${columns}
    rows=${jobs}
    rowKey=${(/** @type {BuilderJob} */ job) => `${job.proyecto}/${job.repo}@${job.rama}:${job.inicio}`}
    empty="El constructor todavía no informó trabajos."
  />`;
}
