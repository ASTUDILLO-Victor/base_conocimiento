// @ts-check
import { html } from '../../core/html.js';

/**
 * The changes of fields a proposal applies (SC-2026-022), one per row: the field, its value now, when the entry is in view,
 * and the value proposed.
 * @param {{ rows: Array<{ field: string, before?: string, after: string }>, caption: string }} props
 */
export function FieldChanges({ rows, caption }) {
  const withBefore = rows.some((row) => row.before !== undefined);
  return html`<div class="relative overflow-x-auto border border-line rounded-card [background:linear-gradient(to_right,var(--kb-surface)_30%,transparent)_left_/_2.5rem_100%_no-repeat_local,linear-gradient(to_left,var(--kb-surface)_30%,transparent)_right_/_2.5rem_100%_no-repeat_local,radial-gradient(farthest-side_at_0_50%,var(--kb-edge),transparent)_left_/_0.75rem_100%_no-repeat_scroll,radial-gradient(farthest-side_at_100%_50%,var(--kb-edge),transparent)_right_/_0.75rem_100%_no-repeat_scroll,var(--kb-surface)] [--kb-edge:color-mix(in_srgb,var(--kb-ink)_14%,transparent)] group-aria-busy/results:cursor-progress group-aria-busy/results:opacity-60">
    <table class="w-full border-collapse text-md [:where(&)_td]:h-row [:where(&)_th]:p-3 [:where(&)_td]:p-3 [:where(&)_th]:py-2 [:where(&)_th]:border-b [:where(&)_th]:border-b-line [:where(&)_td]:border-b [:where(&)_td]:border-b-line [:where(&)_tbody_tr:last-child_td]:border-b-0 [:where(&)_th]:bg-sunken [:where(&)_tbody_tr:hover]:bg-page [:where(&)_th]:text-left [:where(&)_td]:text-left [:where(&)_th]:text-ink-muted [:where(&)_th]:text-caption [:where(&)_th]:font-semibold [:where(&)_th]:whitespace-nowrap [:where(&)_th]:align-middle [:where(&)_td]:align-middle">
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
