// @ts-check
import { html } from '../../core/html.js';

/**
 * The changes of fields a proposal applies (SC-2026-022), one per row: the field, its value now, when the entry is in view,
 * and the value proposed.
 * @param {{ rows: Array<{ field: string, before?: string, after: string }>, caption: string }} props
 */
export function FieldChanges({ rows, caption }) {
  const withBefore = rows.some((row) => row.before !== undefined);
  return html`<div class="relative overflow-x-auto border rounded-xl border-linea/70 [background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_var(--tinta),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_var(--tinta),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] shadow-suave group-[&]/listing:border-0 group-[&]/listing:border-t group-[&]/listing:rounded-none group-[&]/listing:border-linea supports-[color:color-mix(in_lab,_red,_red)]:[background:linear-gradient(to_right,_var(--superficie)_30%,_transparent)_left_/_2.5rem_100%_no-repeat_local,_linear-gradient(to_left,_var(--superficie)_30%,_transparent)_right_/_2.5rem_100%_no-repeat_local,_radial-gradient(farthest-side_at_0_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_left_/_0.7rem_100%_no-repeat_scroll,_radial-gradient(farthest-side_at_100%_50%,_color-mix(in_srgb,_var(--tinta)_20%,_transparent),_transparent)_right_/_0.7rem_100%_no-repeat_scroll,_var(--superficie)] group-[&]/listing:shadow-none group-[[aria-busy=true]]/results:[cursor:progress] group-[[aria-busy=true]]/results:opacity-60">
    <table class="group/table w-full border-collapse [&_td]:h-11 [&_th]:px-2.5 [&_th]:first:pl-3.5 [&_th]:last:pr-3.5 [&_td]:px-2.5 [&_td]:first:pl-3.5 [&_td]:last:pr-3.5 [&_th]:py-2 [&_td]:py-1.5 [&_th]:border-b [&_th]:border-linea [&_td]:border-b [&_td]:border-linea [&_tbody_tr:last-child_td]:border-b-0 [&_th]:bg-hundido [&_tbody_tr]:hover:bg-accion-tenue/55 [&_th]:text-left [&_td]:text-left [&_th]:text-nota [&_th]:font-semibold [&_th]:whitespace-nowrap [&_th]:text-suave [&_th]:align-middle [&_td]:align-middle [&_tbody_tr]:transition-colors">
      <caption class="sr-only">${caption}</caption>
      <thead>
        <tr>
          <th scope="col">Campo</th>
          ${withBefore ? html`<th scope="col">Ahora</th>` : null}
          <th scope="col">Propuesto</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map(
          (row, index) => html`<tr key=${index}>
            <th scope="row">${row.field}</th>
            ${withBefore ? html`<td>${row.before ?? '—'}</td>` : null}
            <td>${row.after}</td>
          </tr>`,
        )}
      </tbody>
    </table>
  </div>`;
}
