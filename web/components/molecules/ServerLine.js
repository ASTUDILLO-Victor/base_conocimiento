// @ts-check
import { codeSummary, formatDateTime } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Link } from '../atoms/Link.js';

/** @typedef {import('../../core/types.js').VaultReport} VaultReport */

/**
 * The server in one line, at the foot of Inicio (SC-2026-042, D3): since when it runs and which code. Its folders, the
 * commit it serves and its upkeep are in Sistema → Servidor, which the link opens for whoever administers it.
 * @param {{ report: VaultReport, toServer: boolean }} props
 */
export function ServerLine({ report, toServer }) {
  const code = codeSummary(report.codigo);
  return html`<p class="text-nota text-suave">
    Servidor en marcha desde el ${formatDateTime(report.iniciado)}${code === '—' ? '' : `, con ${code}`}.
    ${toServer ? html`<${Link} to="/servidor">Ver el servidor<//>` : null}
  </p>`;
}
