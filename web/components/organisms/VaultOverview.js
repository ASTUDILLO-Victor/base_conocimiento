// @ts-check
import { StatTile } from '../molecules/StatTile.js';
import { html } from '../../core/html.js';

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
  return html`<div class="group/tiles-vivas grid grid-cols-2 gap-2.5 overflow-visible border-linea border-0 rounded-none bg-transparent [grid-template-columns:repeat(auto-fill,_minmax(max(10rem,_25%),_1fr))] shadow-none @min-[40rem]:grid-cols-4 [&:has(>_:only-child)]:w-fit [&:has(>_:only-child)]:[grid-template-columns:minmax(12rem,_max-content)]">
    <${StatTile} label="Entradas" icon="entradas" section="entradas" value=${report.entradas} />
    <${StatTile} label="Propuestas pendientes" icon="propuestas" section="propuestas" value=${report.propuestas_pendientes} tone=${toneFor(report.propuestas_pendientes, 'warn')} to="/propuestas" />
    <${StatTile}
      label="Conocimiento por verificar" icon="verificacion" section="verificacion"
      value=${report.conocimiento_por_verificar ?? report.pendientes_de_verificacion}
      tone=${toneFor(report.conocimiento_por_verificar ?? report.pendientes_de_verificacion, 'warn')}
      hint="Se abre y se verifica de a una entrada."
      to="/verificacion"
    />
    <${StatTile}
      label="Catálogo por aceptar" icon="caja" section="proyectos"
      value=${report.catalogo_por_aceptar ?? 0}
      hint="Proyectos, módulos, opciones y documentos: se aceptan por grupo."
      to="/verificacion"
    />
    <${StatTile}
      label="Resueltos sin verificar" icon="reloj" section="documentos"
      value=${report.resueltos_sin_verificar}
      tone=${toneFor(report.resueltos_sin_verificar, 'warn')}
      hint=${report.resueltos_sin_verificar ? 'Hace más de 14 días; la cola los muestra con los demás resueltos.' : undefined}
      to="/verificacion?estado=resuelto"
    />
    <${StatTile}
      label="Resueltos sin evidencia" icon="ojo" section="salud"
      value=${report.resueltos_sin_evidencia}
      tone=${toneFor(report.resueltos_sin_evidencia, 'warn')}
      to=${report.resueltos_sin_evidencia ? '/salud' : undefined}
    />
    <${StatTile}
      label="Ediciones sin confirmar" icon="servidor" section="servidor"
      value=${report.cambios_sin_commit}
      tone=${toneFor(report.cambios_sin_commit, 'warn')}
      hint=${report.cambios_sin_commit ? 'Se confirman solas tras el período de calma, o ya con «Sincronizar».' : undefined}
    />
    <${StatTile} label="Notas que no cargaron" icon="alerta" section="usuarios" value=${notLoaded} tone=${toneFor(notLoaded, 'danger')} to=${notLoaded ? '/salud' : undefined} />
  </div>`;
}
