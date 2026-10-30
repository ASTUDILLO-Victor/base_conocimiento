// @ts-check
import { shortSha } from '../../core/format.js';
import { html } from '../../core/html.js';
import { StatTile } from '../molecules/StatTile.js';

/** @typedef {import('../../core/types.js').VaultReport} VaultReport */

/** @param {number} count @param {'warn' | 'danger'} tone */
function toneFor(count, tone) {
  return count ? tone : 'ok';
}

/**
 * What the server serves, in figures: entries, the work that waits for a person, the edits not yet
 * committed, the notes it could not load and the commit it serves.
 * @param {{ report: VaultReport }} props
 */
export function VaultOverview({ report }) {
  const notLoaded = report.problemas_de_carga.length;
  return html`<div class="kb-tiles">
    <${StatTile} label="Entradas" value=${report.entradas} />
    <${StatTile} label="Propuestas pendientes" value=${report.propuestas_pendientes} tone=${toneFor(report.propuestas_pendientes, 'warn')} to="/propuestas" />
    <${StatTile}
      label="Pendientes de verificación"
      value=${report.pendientes_de_verificacion}
      tone=${toneFor(report.pendientes_de_verificacion, 'warn')}
      hint=${report.pendientes_de_verificacion ? 'Cuenta también usuarios, propuestas e índices, que la cola no muestra.' : undefined}
      to="/verificacion"
    />
    <${StatTile}
      label="Ediciones sin confirmar"
      value=${report.cambios_sin_commit}
      tone=${toneFor(report.cambios_sin_commit, 'warn')}
      hint=${report.cambios_sin_commit ? 'Se confirman solas tras el período de calma, o ya con «Sincronizar».' : undefined}
    />
    <${StatTile} label="Notas que no cargaron" value=${notLoaded} tone=${toneFor(notLoaded, 'danger')} to=${notLoaded ? '/salud' : undefined} />
    <${StatTile} label="Commit servido" value=${html`<code>${shortSha(report.served_commit)}</code>`} />
  </div>`;
}
