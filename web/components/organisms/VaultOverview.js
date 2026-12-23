// @ts-check
import { html } from '../../core/html.js';
import { StatTile } from '../molecules/StatTile.js';

/** @typedef {import('../../core/types.js').VaultReport} VaultReport */

/** @param {number} count @param {'warn' | 'danger'} tone */
function toneFor(count, tone) {
  return count ? tone : 'ok';
}

/**
 * What the server serves, in figures: entries, the work that waits for a person (resolved changes
 * among it: unverified for too long, or without a commit), the edits not yet committed and the notes it
 * could not load. The commit it serves is under «Servidor», whole (SC-2026-039).
 * @param {{ report: VaultReport }} props
 */
export function VaultOverview({ report }) {
  const notLoaded = report.problemas_de_carga.length;
  return html`<div class="grid gap-0 grid-cols-[repeat(2,minmax(0,1fr))] overflow-hidden border border-line rounded-card bg-surface has-[>*:only-child]:grid-cols-[minmax(12rem,max-content)] @min-[51rem]:grid-cols-[repeat(4,minmax(0,1fr))] @max-[25rem]:grid-cols-[1fr] has-[>*:only-child]:w-fit">
    <${StatTile} label="Entradas" value=${report.entradas} />
    <${StatTile} label="Propuestas pendientes" value=${report.propuestas_pendientes} tone=${toneFor(report.propuestas_pendientes, 'warn')} to="/propuestas" />
    <${StatTile}
      label="Conocimiento por verificar"
      value=${report.conocimiento_por_verificar ?? report.pendientes_de_verificacion}
      tone=${toneFor(report.conocimiento_por_verificar ?? report.pendientes_de_verificacion, 'warn')}
      hint="Se abre y se verifica de a una entrada."
      to="/verificacion"
    />
    <${StatTile}
      label="Catálogo por aceptar"
      value=${report.catalogo_por_aceptar ?? 0}
      hint="Proyectos, módulos, opciones y documentos: se aceptan por grupo."
      to="/verificacion"
    />
    <${StatTile}
      label="Resueltos sin verificar"
      value=${report.resueltos_sin_verificar}
      tone=${toneFor(report.resueltos_sin_verificar, 'warn')}
      hint=${report.resueltos_sin_verificar ? 'Hace más de 14 días; la cola los muestra con los demás resueltos.' : undefined}
      to="/verificacion?estado=resuelto"
    />
    <${StatTile}
      label="Resueltos sin evidencia"
      value=${report.resueltos_sin_evidencia}
      tone=${toneFor(report.resueltos_sin_evidencia, 'warn')}
      to=${report.resueltos_sin_evidencia ? '/salud' : undefined}
    />
    <${StatTile}
      label="Ediciones sin confirmar"
      value=${report.cambios_sin_commit}
      tone=${toneFor(report.cambios_sin_commit, 'warn')}
      hint=${report.cambios_sin_commit ? 'Se confirman solas tras el período de calma, o ya con «Sincronizar».' : undefined}
    />
    <${StatTile} label="Notas que no cargaron" value=${notLoaded} tone=${toneFor(notLoaded, 'danger')} to=${notLoaded ? '/salud' : undefined} />
  </div>`;
}
