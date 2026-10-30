// @ts-check
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { Heading } from '../atoms/Heading.js';

/**
 * @typedef {import('../../core/health.js').HealthCheck} HealthCheck
 * @typedef {import('../../core/health.js').HealthFinding} HealthFinding
 */

/** @type {Record<import('../../core/health.js').HealthKind, import('../atoms/Badge.js').Tone>} */
const TONE = { problem: 'danger', warning: 'warn', pending: 'warn' };

/**
 * One finding: each entry and file on its own (a file name may have spaces), then the detail.
 * @param {HealthFinding} finding
 * @param {number} index
 */
function findingItem(finding, index) {
  return html`<li key=${index} class="kb-finding">
    ${(finding.refs ?? []).map((id) => html`<${EntryRef} key=${id} id=${id} />`)}
    ${(finding.paths ?? []).map((path) => html`<code key=${path} class="kb-path">${path}</code>`)}
    ${finding.detail ? html`<span class="kb-finding__detail">${finding.detail}</span>` : null}
  </li>`;
}

/**
 * One check of the vault's report: what it looks for, how many it found and which.
 * @param {{ check: HealthCheck }} props
 */
export function HealthCheckResult({ check }) {
  const id = `salud-${check.key}`;
  return html`<section class="kb-card kb-health-check" aria-labelledby=${id}>
    <header class="kb-health-check__header">
      <${Heading} level=${3} id=${id}>${check.label}<//>
      <${Badge} tone=${check.count ? TONE[check.kind] : 'ok'}>${check.count}<//>
    </header>
    <p class="kb-muted">${check.help}</p>
    ${check.findings.length ? html`<ul class="kb-findings">${check.findings.map(findingItem)}</ul>` : null}
  </section>`;
}
