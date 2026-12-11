// @ts-check
import { plural } from '../../core/format.js';
import { html } from '../../core/html.js';
import { RowTitle } from '../molecules/RowTitle.js';
import { DataTable } from './DataTable.js';

/** @typedef {import('../../core/types.js').DatabaseTable} DatabaseTable */

/** @type {Array<import('./DataTable.js').Column<DatabaseTable>>} */
const COLUMNS = [
  { key: 'tabla', label: 'Tabla', render: (row) => html`<${RowTitle} to=${`/entradas/${row.id}`} title=${row.nombre} id=${row.id} />` },
  { key: 'clase', label: 'Clase', nowrap: true, render: (row) => row.clase },
  { key: 'prefijo', label: 'Prefijo', nowrap: true, render: (row) => (row.prefijo ? html`<code>${row.prefijo}</code>` : '—') },
  { key: 'columnas', label: 'Columnas', nowrap: true, render: (row) => String(row.columnas) },
  { key: 'descripcion', label: 'Descripción', nowrap: true, render: (row) => (row.descripcion ? 'Escrita' : 'Pendiente') },
  { key: 'nombrada', label: 'La nombran', nowrap: true, render: (row) => (row.nombrada_por ? plural(row.nombrada_por, 'entrada', 'entradas') : '—') },
];

/**
 * The tables of a project's map (SC-2026-030), each opening its entry, where «Descripción» and «Notas» are written: its
 * columns, keys and relations come from the database and are read only.
 * @param {{ tables: DatabaseTable[], empty?: string }} props
 */
export function DatabaseTables({ tables, empty = 'Ninguna tabla con esos filtros.' }) {
  return html`<${DataTable} caption="Tablas del mapa" columns=${COLUMNS} rows=${tables} rowKey=${(/** @type {DatabaseTable} */ row) => row.id} empty=${empty} />`;
}
