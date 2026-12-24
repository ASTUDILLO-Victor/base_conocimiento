// @ts-check
import { formatDateTime, shortSha } from '../../core/format.js';
import { html } from '../../core/html.js';
import { restartLabel } from '../../core/server.js';
import { Heading } from '../atoms/Heading.js';
import { KeyValueList } from '../molecules/KeyValueList.js';

/** @typedef {import('../../core/server.js').ServerView} ServerView */

/** Which code runs, as `kb version` says it. @param {ServerView['codigo']} code */
function codeText(code) {
  if (!code) return '—';
  if (code.problema !== undefined) return `kb-mcp ${code.kb_mcp}, sin commit que mostrar (${code.problema})`;
  const where = code.rama ? `rama ${code.rama}` : 'sin rama';
  const loose = code.sin_confirmar ? `; ${code.sin_confirmar} archivo(s) sin confirmar en su carpeta` : '';
  return `kb-mcp ${code.kb_mcp}, commit ${shortSha(code.commit ?? '')} (${where})${loose}`;
}

/**
 * How the server runs (SC-2026-023): since when, which code, its process and memory, whether its supervisor started it,
 * the restarts of the last week with their cause, and the supervisor's last lines.
 * @param {{ view: ServerView }} props
 */
export function ServerStatus({ view }) {
  const items = [
    { label: 'En marcha desde', value: view.desde ? formatDateTime(view.desde) : '—' },
    { label: 'Código', value: codeText(view.codigo) },
    { label: 'Proceso', value: String(view.pid) },
    { label: 'Memoria', value: `${view.memoria_mb} MB` },
    {
      label: 'Supervisor',
      value: view.supervisado
        ? `Sí${view.supervisor_desde ? `, desde ${formatDateTime(view.supervisor_desde)}` : ''}: si el servidor se cae, lo vuelve a arrancar`
        : 'No: este servidor se lanzó a mano',
    },
  ];
  return html`<div class="kb-card"><${KeyValueList} items=${items} /></div>
    <section class="kb-stack kb-stack--tight" aria-labelledby="servidor-reinicios">
      <${Heading} level=${2} id="servidor-reinicios">Reinicios de los últimos 7 días<//>
      ${
        view.reinicios.length
          ? html`<div class="kb-table-wrap">
              <table class="kb-table">
                <thead>
                  <tr>
                    <th scope="col">Cuándo</th>
                    <th scope="col">Causa</th>
                    <th scope="col">Detalle</th>
                  </tr>
                </thead>
                <tbody>
                  ${[...view.reinicios].reverse().map(
                    (restart, index) => html`<tr key=${index}>
                      <td class="kb-nowrap">${formatDateTime(restart.en)}</td>
                      <td class="kb-nowrap">${restartLabel(restart.causa)}</td>
                      <td>${restart.detalle ?? '—'}</td>
                    </tr>`,
                  )}
                </tbody>
              </table>
            </div>`
          : html`<p class="kb-muted">${view.supervisado ? 'Ninguno.' : 'Sin supervisor no se anotan.'}</p>`
      }
    </section>
    <section class="kb-stack kb-stack--tight" aria-labelledby="servidor-registro">
      <${Heading} level=${2} id="servidor-registro">Últimas líneas del registro<//>
      ${
        view.registro.length
          ? html`<pre class="kb-body kb-log" tabindex="0">${view.registro.join('\n')}</pre>`
          : html`<p class="kb-muted">${view.supervisado ? 'Todavía no hay líneas.' : 'Sin supervisor, el registro es la consola donde se lanzó.'}</p>`
      }
    </section>`;
}
