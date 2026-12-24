// @ts-check
import { formatDateTime } from '../../core/format.js';
import { ago, builderFrequency, formatBytes, gitlabState, queueReason, runningText } from '../../core/graphs.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { KeyValueList } from '../molecules/KeyValueList.js';

/** @typedef {import('../../core/types.js').BuilderOverview} BuilderOverview */

/**
 * The graph builder as its last report left it: whether it lives, what it builds now and what waits in its queue
 * (SC-2026-013), which graphify it runs, whether GitLab answers it (never the credential), its disk and how it works.
 * The webhook is not active until SC-2026-005, which waits for TI to allow GitLab to call the server.
 * @param {{ builder: BuilderOverview, now: number }} props
 */
export function BuilderStatus({ builder, now }) {
  const gitlab = gitlabState(builder.gitlab, now);
  const heartbeat = builder.latido
    ? html`${ago(builder.latido, now)} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${formatDateTime(builder.latido)})</span>`
    : html`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nunca informó</span>`;
  const { constructor: settings } = builder;
  const building = (builder.en_curso ?? []).filter((one) => one.fase === 'construir');
  const waiting = builder.en_espera ?? [];
  return html`<${KeyValueList}
    items=${[
      {
        label: 'Último informe',
        value: builder.sin_latido
          ? html`<${Badge} tone="danger" dot>Sin latido<//> ${heartbeat}`
          : builder.esperado
            ? html`<${Badge} tone="ok" dot>Vivo<//> ${heartbeat}`
            : heartbeat,
      },
      {
        label: 'Construyendo',
        value: building.length
          ? html`<ul class="grid gap-1 p-0 list-none">
              ${building.map((one) => html`<li key=${`${one.proyecto}/${one.repo}`}><strong>${one.proyecto}/${one.repo}</strong>: ${runningText(one, now)}</li>`)}
            </ul>`
          : html`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nada en este momento</span>`,
      },
      {
        label: 'En espera',
        value: waiting.length
          ? html`<ul class="grid gap-1 p-0 list-none">
              ${waiting.map((one) => html`<li key=${`${one.proyecto}/${one.repo}`}>${one.proyecto}/${one.repo} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">(${queueReason(one.motivo)})</span></li>`)}
            </ul>`
          : html`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">nada</span>`,
      },
      { label: 'Pedidos del panel', value: String(builder.cola.length) },
      {
        label: 'GitLab',
        value: html`<${Badge} tone=${gitlab.tone} dot>${gitlab.label}<//> <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${gitlab.detail}</span>`,
      },
      { label: 'graphify', value: builder.graphify ?? '—' },
      { label: 'Espejos', value: formatBytes(builder.espejos_bytes) },
      { label: 'Disco libre', value: formatBytes(builder.disco_libre_bytes) },
      { label: 'Cómo trabaja', value: builderFrequency(settings) },
      {
        label: 'Webhook de GitLab',
        value: html`<span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Sin activar: espera que TI permita a GitLab llamar al servidor (SC-2026-005).</span>`,
      },
    ]}
  />`;
}
