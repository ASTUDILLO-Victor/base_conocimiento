// @ts-check
import { formatDateTime, plural } from '../../core/format.js';
import { healthChecks, problemCount } from '../../core/health.js';
import { html } from '../../core/html.js';
import { Heading } from '../atoms/Heading.js';
import { HealthCheckResult } from '../molecules/HealthCheckResult.js';

/**
 * @typedef {import('../../core/types.js').HealthData} HealthData
 * @typedef {import('../../core/health.js').HealthKind} HealthKind
 * @typedef {import('../../core/health.js').HealthAction} HealthAction
 */

/** The groups of the report, in order. */
const GROUPS = /** @type {Array<{ kind: HealthKind, title: string }>} */ ([
  { kind: 'problem', title: 'Problemas' },
  { kind: 'warning', title: 'Avisos' },
  { kind: 'pending', title: 'Trabajo pendiente' },
]);

/**
 * The full consistency report of the vault and what the server says of itself: every check with what it found and
 * what to do about it (SC-2026-031), the problems first, and when the report was made.
 * @param {{ report: HealthData, onAction?: (action: HealthAction) => void }} props
 */
export function HealthReport({ report, onAction }) {
  const checks = healthChecks(report);
  const problems = problemCount(report);
  return html`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class=${problems ? 'px-3 py-2 rounded-lg bg-error-tenue font-medium text-error' : 'px-3 py-2 rounded-lg bg-ok-tenue font-medium text-ok'}>
      ${problems ? plural(problems, 'problema', 'problemas') : 'Sin problemas'} en ${plural(report.entradas, 'entrada revisada', 'entradas revisadas')}.
      ${report.calculado_en ? ` Revisado el ${formatDateTime(report.calculado_en)}.` : ''}
    </p>
    ${GROUPS.map(
      (
        group,
      ) => html`<section key=${group.kind} class="group/stack grid gap-4 @min-[40rem]:grid-cols-2 @min-[40rem]:gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 @min-[40rem]:[&>:not([data-limpio])]:[grid-column:span_2_/_span_2]" aria-labelledby=${`salud-${group.kind}`}>
        <${Heading} level=${2} id=${`salud-${group.kind}`}>${group.title}<//>
        ${checks.filter((check) => check.kind === group.kind).map((check) => html`<${HealthCheckResult} key=${check.key} check=${check} onAction=${onAction} />`)}
      </section>`,
    )}
  </div>`;
}
