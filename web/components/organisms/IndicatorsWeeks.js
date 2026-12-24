// @ts-check
import { Badge } from '../atoms/Badge.js';
import { DataTable } from './DataTable.js';
import { formatDay } from '../../core/format.js';
import { html } from '../../core/html.js';
import { measureLabel, reportsLabel } from '../../core/indicators.js';

/** @typedef {import('../../core/indicators.js').IndicatorsWeek} IndicatorsWeek */

/**
 * The seconds between one verdict and the next: in red when a reviewer verifies faster than reading allows.
 * @param {IndicatorsWeek} week
 */
function pace(week) {
  const seconds = week.curacion.segundos_entre_veredictos;
  const label = measureLabel(seconds, 's');
  return week.curacion.apurado ? html`<${Badge} tone="danger" dot=${true}>${label}: apurado<//>` : label;
}
/** @type {Array<import('./DataTable.js').Column<IndicatorsWeek>>} */
const COLUMNS = [
  { key: 'semana', label: 'Semana', nowrap: true, render: (week) => `Desde el ${formatDay(week.semana)}` },
  { key: 'escribieron', label: 'Escribieron', render: (week) => String(week.adopcion.escribieron) },
  { key: 'leyeron', label: 'Leyeron', render: (week) => String(week.adopcion.leyeron) },
  { key: 'conocimiento', label: 'Conocimiento nuevo', render: (week) => String(week.adopcion.entradas_conocimiento) },
  { key: 'veredictos', label: 'Veredictos', render: (week) => `${week.curacion.veredictos} (${week.curacion.devueltas} devueltas)` },
  { key: 'ritmo', label: 'Entre veredictos', nowrap: true, render: pace },
  {
    key: 'uso',
    label: 'Búsquedas, lecturas y grafos',
    render: (week) => `${week.uso.busquedas} · ${week.uso.lecturas} · ${week.uso.consultas_grafos}`,
  },
  { key: 'reportes', label: 'Reportes', render: (week) => reportsLabel(week.uso.reportes) },
];

/** The two bars of a week in the charts of Inicio and Indicadores: the knowledge written and the verdicts given. @type {import('../molecules/Charts.js').Series[]} */
export const WEEK_SERIES = [
  { name: 'Entradas nuevas', color: 'var(--brillo)' },
  { name: 'Veredictos', color: 'var(--marca)' },
];

const SHORT_DAY = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short' });

/**
 * A week as the bars show it: the day it starts (at noon, so no time zone moves it to the day before) and its two values.
 * @param {IndicatorsWeek} week
 * @returns {import('../molecules/Charts.js').WeekRow}
 */
export function weekRow(week) {
  return {
    key: week.semana,
    label: SHORT_DAY.format(new Date(`${week.semana}T12:00:00`)),
    values: [week.adopcion.entradas_conocimiento, week.curacion.veredictos],
  };
}
/**
 * What happened each week (SC-2026-034): who wrote and who read, the verdicts and their pace, the uses and
 * the reports. The administrator also sees each reviewer, below.
 * @param {{ weeks: IndicatorsWeek[] }} props
 */
export function IndicatorsWeeks({ weeks }) {
  const reviewers = weeks.flatMap((week) =>
    Object.entries(week.curacion.por_revisor ?? {}).map(([reviewer, done]) => ({ week: week.semana, reviewer, ...done })),
  );
  return html`<${DataTable}
      caption="Por semana"
      columns=${COLUMNS}
      rows=${weeks}
      rowKey=${(/** @type {IndicatorsWeek} */ week) => week.semana}
      empty="No hay semanas en ese rango."
    />
    ${
      reviewers.length
        ? html`<${DataTable}
            caption="Veredictos por revisor"
            columns=${[
              { key: 'semana', label: 'Semana', nowrap: true, render: (/** @type {{ week: string }} */ row) => formatDay(row.week) },
              { key: 'revisor', label: 'Revisor', render: (/** @type {{ reviewer: string }} */ row) => row.reviewer },
              { key: 'veredictos', label: 'Veredictos', render: (/** @type {{ veredictos: number }} */ row) => String(row.veredictos) },
              {
                key: 'ritmo',
                label: 'Entre veredictos (mediana)',
                render: (/** @type {{ segundos_entre_veredictos: number | null }} */ row) => measureLabel(row.segundos_entre_veredictos, 's'),
              },
            ]}
            rows=${reviewers}
            rowKey=${(/** @type {{ week: string, reviewer: string }} */ row) => `${row.week}:${row.reviewer}`}
            empty=""
          />`
        : null
    }`;
}
