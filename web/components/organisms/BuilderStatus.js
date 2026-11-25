// @ts-check
import { formatDateTime } from '../../core/format.js';
import { ago, formatBytes, gitlabState } from '../../core/graphs.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { KeyValueList } from '../molecules/KeyValueList.js';

/** @typedef {import('../../core/types.js').BuilderOverview} BuilderOverview */

/**
 * The graph builder as its last report left it: whether it lives, which graphify it runs, whether GitLab
 * answers it (never the credential), its disk, what waits and how often it looks. The webhook is not active
 * until SC-2026-005, which waits for TI to allow GitLab to call the server.
 * @param {{ builder: BuilderOverview, now: number }} props
 */
export function BuilderStatus({ builder, now }) {
  const gitlab = gitlabState(builder.gitlab, now);
  const heartbeat = builder.latido
    ? html`${ago(builder.latido, now)} <span class="kb-muted">(${formatDateTime(builder.latido)})</span>`
    : html`<span class="kb-muted">nunca informó</span>`;
  const { constructor: settings } = builder;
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
      { label: 'GitLab', value: html`<${Badge} tone=${gitlab.tone} dot>${gitlab.label}<//> <span class="kb-muted">${gitlab.detail}</span>` },
      { label: 'graphify', value: builder.graphify ?? '—' },
      { label: 'Espejos', value: formatBytes(builder.espejos_bytes) },
      { label: 'Disco libre', value: formatBytes(builder.disco_libre_bytes) },
      { label: 'En cola', value: String(builder.cola.length) },
      {
        label: 'Frecuencia',
        value: `pregunta a GitLab cada ${settings.intervaloMinutos} min, ${settings.paralelo} a la vez; de cero cada ${settings.reconstruirCadaDias} días desde las ${settings.horaReconstruccion} h`,
      },
      { label: 'Webhook de GitLab', value: html`<span class="kb-muted">Sin activar: espera que TI permita a GitLab llamar al servidor (SC-2026-005).</span>` },
    ]}
  />`;
}
