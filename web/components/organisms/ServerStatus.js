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
  return html`<div class="p-6 border border-line rounded-card bg-surface"><${KeyValueList} items=${items} /></div>
    <section class="grid gap-3 [:where(&>*)]:my-0" aria-labelledby="servidor-reinicios">
      <${Heading} level=${2} id="servidor-reinicios">Reinicios de los últimos 7 días<//>
      ${
        view.reinicios.length
          ? html`<div class="relative overflow-x-auto border border-line rounded-card [background:linear-gradient(to_right,var(--kb-surface)_30%,transparent)_left_/_2.5rem_100%_no-repeat_local,linear-gradient(to_left,var(--kb-surface)_30%,transparent)_right_/_2.5rem_100%_no-repeat_local,radial-gradient(farthest-side_at_0_50%,var(--kb-edge),transparent)_left_/_0.75rem_100%_no-repeat_scroll,radial-gradient(farthest-side_at_100%_50%,var(--kb-edge),transparent)_right_/_0.75rem_100%_no-repeat_scroll,var(--kb-surface)] [--kb-edge:color-mix(in_srgb,var(--kb-ink)_14%,transparent)] group-aria-busy/results:cursor-progress group-aria-busy/results:opacity-60">
              <table class="w-full border-collapse text-md [:where(&)_td]:h-row [:where(&)_th]:p-3 [:where(&)_td]:p-3 [:where(&)_th]:py-2 [:where(&)_th]:border-b [:where(&)_th]:border-b-line [:where(&)_td]:border-b [:where(&)_td]:border-b-line [:where(&)_tbody_tr:last-child_td]:border-b-0 [:where(&)_th]:bg-sunken [:where(&)_tbody_tr:hover]:bg-page [:where(&)_th]:text-left [:where(&)_td]:text-left [:where(&)_th]:text-ink-muted [:where(&)_th]:text-caption [:where(&)_th]:font-semibold [:where(&)_th]:whitespace-nowrap [:where(&)_th]:align-middle [:where(&)_td]:align-middle">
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
                      <td class="whitespace-nowrap">${formatDateTime(restart.en)}</td>
                      <td class="whitespace-nowrap">${restartLabel(restart.causa)}</td>
                      <td>${restart.detalle ?? '—'}</td>
                    </tr>`,
                  )}
                </tbody>
              </table>
            </div>`
          : html`<p class="text-ink-muted">${view.supervisado ? 'Ninguno.' : 'Sin supervisor no se anotan.'}</p>`
      }
    </section>
    <section class="grid gap-3 [:where(&>*)]:my-0" aria-labelledby="servidor-registro">
      <${Heading} level=${2} id="servidor-registro">Últimas líneas del registro<//>
      ${
        view.registro.length
          ? html`<pre class="max-h-96 m-0 p-4 wrap-anywhere overflow-y-auto border border-line rounded-control bg-surface font-mono text-(length:--kb-size-sm) whitespace-pre-wrap" tabindex="0">${view.registro.join('\n')}</pre>`
          : html`<p class="text-ink-muted">${view.supervisado ? 'Todavía no hay líneas.' : 'Sin supervisor, el registro es la consola donde se lanzó.'}</p>`
      }
    </section>`;
}
