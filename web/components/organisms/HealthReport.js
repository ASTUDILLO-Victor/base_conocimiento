// @ts-check
import { plural } from '../../core/format.js';
import { healthChecks, problemCount } from '../../core/health.js';
import { html } from '../../core/html.js';
import { Heading } from '../atoms/Heading.js';
import { HealthCheckResult } from '../molecules/HealthCheckResult.js';

/**
 * @typedef {import('../../core/types.js').HealthData} HealthData
 * @typedef {import('../../core/health.js').HealthKind} HealthKind
 */

/** The groups of the report, in order. */
const GROUPS = /** @type {Array<{ kind: HealthKind, title: string }>} */ ([
  { kind: 'problem', title: 'Problemas' },
  { kind: 'warning', title: 'Avisos' },
  { kind: 'pending', title: 'Trabajo pendiente' },
]);

/**
 * The full consistency report of the vault: every check with what it found, the problems first.
 * @param {{ report: HealthData }} props
 */
export function HealthReport({ report }) {
  const checks = healthChecks(report);
  const problems = problemCount(report);
  return html`<div class="kb-stack">
    <p class=${problems ? 'kb-summary kb-summary--danger' : 'kb-summary kb-summary--ok'}>
      ${problems ? plural(problems, 'problema', 'problemas') : 'Sin problemas'} en ${plural(report.entradas, 'entrada revisada', 'entradas revisadas')}.
    </p>
    ${GROUPS.map(
      (group) => html`<section key=${group.kind} class="kb-stack" aria-labelledby=${`salud-${group.kind}`}>
        <${Heading} level=${2} id=${`salud-${group.kind}`}>${group.title}<//>
        ${checks.filter((check) => check.kind === group.kind).map((check) => html`<${HealthCheckResult} key=${check.key} check=${check} />`)}
      </section>`,
    )}
  </div>`;
}
