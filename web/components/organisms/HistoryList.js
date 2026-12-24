// @ts-check
import { formatDateTime, shortSha } from '../../core/format.js';
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { DataTable } from './DataTable.js';

/**
 * @typedef {import('../../core/types.js').CommitInfo} CommitInfo
 * @typedef {{ commit: CommitInfo, index: number }} HistoryRow
 */

/**
 * The commits that changed a note, newest first. «Ver cambios» shows what a commit changed in it
 * (against the previous one of the list, so not for the oldest shown); «Volver a esta versión»
 * leaves the note as that commit left it (not for the newest: it is the current one).
 * @param {{
 *   commits: CommitInfo[],
 *   shown?: string,
 *   onShowDiff?: (index: number) => void,
 *   onRestore?: (commit: CommitInfo) => void,
 * }} props
 */
export function HistoryList({ commits, shown, onShowDiff, onRestore }) {
  /** @type {Array<import('./DataTable.js').Column<HistoryRow>>} */
  const columns = [
    { key: 'date', label: 'Fecha', nowrap: true, render: ({ commit }) => formatDateTime(commit.date) },
    { key: 'author', label: 'Autor', nowrap: true, render: ({ commit }) => commit.author },
    { key: 'operation', label: 'Operación', nowrap: true, render: ({ commit }) => (commit.operation ? html`<code>${commit.operation}</code>` : '—') },
    { key: 'subject', label: 'Descripción', render: ({ commit }) => commit.subject },
    { key: 'sha', label: 'Commit', nowrap: true, render: ({ commit }) => html`<code>${shortSha(commit.sha)}</code>` },
  ];
  if (onShowDiff || onRestore) {
    columns.push({
      key: 'actions',
      label: 'Acciones',
      nowrap: true,
      render: ({
        commit,
        index,
      }) => html`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
        ${
          onShowDiff && index < commits.length - 1
            ? html`<${Button} variant=${shown === commit.sha ? 'primary' : 'secondary'} onClick=${() => onShowDiff(index)}>Ver cambios<//>`
            : null
        }
        ${onRestore && index > 0 ? html`<${Button} variant="secondary" onClick=${() => onRestore(commit)}>Volver a esta versión<//>` : null}
      </span>`,
    });
  }
  return html`<${DataTable}
    caption="Historial de cambios"
    columns=${columns}
    rows=${commits.map((commit, index) => ({ commit, index }))}
    rowKey=${(/** @type {HistoryRow} */ row) => row.commit.sha}
    empty="No hay commits para esta nota."
  />`;
}
