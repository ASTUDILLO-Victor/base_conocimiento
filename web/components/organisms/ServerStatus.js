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
  return html`<div class="p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none"><${KeyValueList} items=${items} /></div>
    <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-reinicios">
      <${Heading} level=${2} id="servidor-reinicios">Reinicios de los últimos 7 días<//>
      ${
        view.reinicios.length
          ? html`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60">
              <table class="group/table w-full border-collapse [&_td]:h-11 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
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
          : html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${view.supervisado ? 'Ninguno.' : 'Sin supervisor no se anotan.'}</p>`
      }
    </section>
    <section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" aria-labelledby="servidor-registro">
      <${Heading} level=${2} id="servidor-registro">Últimas líneas del registro<//>
      ${
        view.registro.length
          ? html`<pre class="max-h-80 m-0 p-3.5 wrap-anywhere overflow-y-auto border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap" tabindex="0">${view.registro.join('\n')}</pre>`
          : html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${view.supervisado ? 'Todavía no hay líneas.' : 'Sin supervisor, el registro es la consola donde se lanzó.'}</p>`
      }
    </section>`;
}
