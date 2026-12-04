// @ts-check
import { html } from '../../core/html.js';

/**
 * The changes of fields a proposal applies (SC-2026-022), one per row: the field, its value now, when the entry is in view,
 * and the value proposed.
 * @param {{ rows: Array<{ field: string, before?: string, after: string }>, caption: string }} props
 */
export function FieldChanges({ rows, caption }) {
  const withBefore = rows.some((row) => row.before !== undefined);
  return html`<div class="kb-table-wrap">
    <table class="kb-table">
      <caption class="kb-visually-hidden">${caption}</caption>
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
