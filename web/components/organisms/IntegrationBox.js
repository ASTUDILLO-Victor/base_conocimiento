// @ts-check
import { formatDate } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { Button } from '../atoms/Button.js';

/**
 * @typedef {{ estado: string, faltan?: string[], equivalentes?: Array<{ commit: string, en: string }>, motivo?: string, comprobada_en?: string }} Integration
 */

/** @type {Record<string, { tone: import('../atoms/Badge.js').Tone, label: string }>} */
const STATES = {
  integrada: { tone: 'ok', label: 'En la rama principal' },
  pendiente: { tone: 'warn', label: 'Todavía no está en la rama principal' },
  'sin-rama-principal': { tone: 'warn', label: 'La ficha no dice su rama principal' },
  'sin-acceso': { tone: 'warn', label: 'Sin acceso al repositorio' },
  'sin-comprobar': { tone: 'neutral', label: 'Sin comprobar todavía' },
};

/**
 * The state of a verified change's integration, as a badge (SC-2026-045).
 * @param {Integration | undefined} integration
 */
export function integrationBadge(integration) {
  if (!integration) return null;
  const state = STATES[integration.estado] ?? { tone: 'neutral', label: 'Sin comprobar todavía' };
  return html`<${Badge} tone=${state.tone} dot=${true}>${state.label}<//>`;
}

/**
 * Whether a verified change reached the main branch (SC-2026-045), next to its evidence: what the server found, the
 * commits still missing, the ones recognised as another commit (a cherry-pick or a rebase), and «Comprobar ahora».
 * @param {{ integration?: Integration, busy?: boolean, onCheck: () => void }} props
 */
export function IntegrationBox({ integration, busy = false, onCheck }) {
  if (!integration) return null;
  return html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-rail:p-3.5" aria-labelledby="entrada-integracion">
    <h2 id="entrada-integracion" class="m-0 leading-6 font-titulo text-[1.0625rem] [text-wrap:balance]">Integración</h2>
    <p>${integrationBadge(integration)}${integration.comprobada_en ? ` Comprobada el ${formatDate(integration.comprobada_en)}.` : ''}</p>
    ${integration.faltan?.length ? html`<p>Faltan en la rama principal: ${integration.faltan.map((commit) => html`<code>${commit}</code> `)}</p>` : null}
    ${
      integration.equivalentes?.length
        ? html`<p class="text-suave">Llegaron como otro commit: ${integration.equivalentes.map((one) => html`<code>${one.commit.slice(0, 8)}</code> como <code>${one.en.slice(0, 8)}</code> `)}</p>`
        : null
    }
    ${integration.motivo ? html`<p class="text-suave">${integration.motivo}</p>` : null}
    <div class="group/actions flex flex-wrap items-center gap-2"><${Button} variant="secondary" busy=${busy} onClick=${onCheck}>Comprobar ahora<//></div>
  </section>`;
}
