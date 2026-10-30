// @ts-check
import { plural } from '../../core/format.js';
import { healthChecks, problemCount } from '../../core/health.js';
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { Heading } from '../atoms/Heading.js';
import { Link } from '../atoms/Link.js';

/** @typedef {import('../../core/types.js').HealthData} HealthData */

/**
 * The consistency of the vault at a glance: which checks found something, and the way to the full report.
 * @param {{ report: HealthData }} props
 */
export function HealthSummary({ report }) {
  const found = healthChecks(report).filter((check) => check.count > 0);
  const problems = problemCount(report);
  return html`<section class="kb-card kb-stack kb-stack--tight" aria-labelledby="inicio-salud">
    <${Heading} level=${2} id="inicio-salud">Salud del vault<//>
    <p class=${problems ? 'kb-summary kb-summary--danger' : 'kb-summary kb-summary--ok'}>
      ${problems ? `${plural(problems, 'problema', 'problemas')} de consistencia.` : 'Sin problemas de consistencia.'}
    </p>
    ${
      found.length
        ? html`<ul class="kb-counts">
            ${found.map(
              (check) => html`<li key=${check.key}>
                <span>${check.label}</span>
                <${Badge} tone=${check.kind === 'problem' ? 'danger' : 'warn'}>${check.count}<//>
              </li>`,
            )}
          </ul>`
        : null
    }
    <p><${Link} to="/salud">Ver el informe completo<//></p>
  </section>`;
}
