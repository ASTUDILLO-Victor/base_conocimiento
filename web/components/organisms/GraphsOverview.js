// @ts-check
import { formatDate, shortSha } from '../../core/format.js';
import { ago, graphState, runningText } from '../../core/graphs.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { Button } from '../atoms/Button.js';
import { DataTable } from './DataTable.js';

/** @typedef {import('../../core/types.js').GraphRow} GraphRow */

/** A row's identity, unique in the list. @param {GraphRow} row */
export const graphKey = (row) => `${row.proyecto}/${row.repo}@${row.rama}`;

/**
 * What the state of a row adds: what the builder does with it now (SC-2026-013), who asked, or why the last build failed.
 * @param {GraphRow} row
 * @param {number} now
 */
function stateDetail(row, now) {
  if (row.en_curso?.fase === 'construir') return runningText(row.en_curso, now, row.ultima_construccion_ms);
  if (row.pedido) {
    const what = row.pedido.modo === 'actualizar' ? 'actualización pedida' : 'reconstrucción pedida';
    return `${what} por ${row.pedido.pedido_por} ${ago(row.pedido.pedido_en, now)}`;
  }
  if (row.estado === 'en_cola') return 'espera un lugar para construcciones pesadas';
  if (row.estado === 'fallido' && row.ultimo_trabajo?.error) return row.ultimo_trabajo.error;
  if (!row.grafo) return 'todavía sin grafo';
  if (!row.activo) return 'fuera del plan del constructor';
  return undefined;
}

/**
 * The code graphs, one per row: repository and branch, the commit it describes, when its builder last sent
 * it, its size and its state. The actions (update or rebuild an active repository, remove a graph) appear only
 * when the page passes them, which it does for the administrator: a reviewer reads.
 * @param {{
 *   rows: GraphRow[],
 *   now: number,
 *   showProject?: boolean,
 *   busyKey?: string,
 *   onUpdate?: (row: GraphRow) => void,
 *   onRebuild?: (row: GraphRow) => void,
 *   onRemove?: (row: GraphRow) => void,
 *   empty?: string,
 * }} props
 */
export function GraphsOverview({ rows, now, showProject = true, busyKey, onUpdate, onRebuild, onRemove, empty = 'Todavía no hay grafos de código.' }) {
  /** @type {Array<import('./DataTable.js').Column<GraphRow>>} */
  const columns = [
    ...(showProject ? [{ key: 'proyecto', label: 'Proyecto', nowrap: true, render: (/** @type {GraphRow} */ row) => row.proyecto }] : []),
    {
      key: 'repositorio',
      label: 'Repositorio',
      render: (row) =>
        html`<span class="block font-medium group-[&]/row-link:font-semibold group-[&]/row-link:text-tinta group-[:hover]/row-link:text-accion group-[:hover]/row-link:underline">${row.repo === '_contratos' ? 'Contratos entre repositorios' : row.repo}</span>
          <span class="block text-nota text-tenue">${row.rama || 'rama por omisión'}</span>`,
    },
    {
      key: 'commit',
      label: 'Commit',
      nowrap: true,
      render: (row) =>
        row.grafo
          ? html`<code>${shortSha(row.grafo.commit)}</code>${row.grafo.fecha_commit ? html`<span class="block text-nota text-tenue">${formatDate(row.grafo.fecha_commit)}</span>` : null}`
          : '—',
    },
    { key: 'enviado', label: 'Enviado', nowrap: true, render: (row) => (row.grafo ? ago(row.grafo.enviado_en, now) : '—') },
    { key: 'nodos', label: 'Nodos', nowrap: true, render: (row) => (row.grafo ? row.grafo.nodos.toLocaleString('es') : '—') },
    {
      key: 'estado',
      label: 'Estado',
      render: (row) => {
        const { label, tone } = graphState(row.estado);
        const detail = stateDetail(row, now);
        return html`<${Badge} tone=${tone} dot>${label}<//>${detail ? html`<span class="block text-nota text-tenue">${detail}</span>` : null}`;
      },
    },
  ];
  if (onUpdate || onRebuild || onRemove) {
    columns.push({
      key: 'acciones',
      label: 'Acciones',
      nowrap: true,
      render: (row) => {
        const busy = busyKey === graphKey(row);
        const planned = row.activo && row.repo !== '_contratos';
        // An update waiting can still become a rebuild from scratch; a rebuild waiting covers both.
        const rebuilding = row.pedido !== undefined && row.pedido.modo !== 'actualizar';
        return html`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          ${
            onUpdate && planned
              ? html`<${Button} size="sm" variant="secondary" busy=${busy} disabled=${Boolean(row.pedido)} onClick=${() => onUpdate(row)}>Actualizar<//>`
              : null
          }
          ${
            onRebuild && planned
              ? html`<${Button} size="sm" variant="ghost" disabled=${busy || rebuilding} onClick=${() => onRebuild(row)}>Reconstruir de cero<//>`
              : null
          }
          ${onRemove && row.grafo ? html`<${Button} size="sm" variant="ghost" disabled=${busy} onClick=${() => onRemove(row)}>Borrar<//>` : null}
        </div>`;
      },
    });
  }
  return html`<${DataTable} caption="Grafos de código" columns=${columns} rows=${rows} rowKey=${graphKey} empty=${empty} />`;
}
