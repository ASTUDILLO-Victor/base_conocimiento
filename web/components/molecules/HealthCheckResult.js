// @ts-check
import { html } from '../../core/html.js';
import { Badge } from '../atoms/Badge.js';
import { Button } from '../atoms/Button.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { Heading } from '../atoms/Heading.js';
import { Link } from '../atoms/Link.js';

/**
 * @typedef {import('../../core/health.js').HealthCheck} HealthCheck
 * @typedef {import('../../core/health.js').HealthFinding} HealthFinding
 * @typedef {import('../../core/health.js').HealthAction} HealthAction
 */

/** @type {Record<import('../../core/health.js').HealthKind, import('../atoms/Badge.js').Tone>} */
const TONE = { problem: 'danger', warning: 'warn', pending: 'warn' };

/**
 * What can be done about a finding (SC-2026-031): a link to where it is fixed, or a button that asks the page to do it.
 * @param {HealthAction[]} actions
 * @param {((action: HealthAction) => void) | undefined} onAction
 */
function findingActions(actions, onAction) {
  if (!actions.length) return null;
  return html`<span class="items-center flex flex-wrap gap-2">
    ${actions.map((action) =>
      action.kind === 'abrir'
        ? html`<${Link} key=${action.label} to=${action.to} variant="secondary">${action.label}<//>`
        : onAction
          ? html`<${Button} key=${action.label} variant="secondary" size="sm" onClick=${() => onAction(action)}>${action.label}<//>`
          : null,
    )}
  </span>`;
}

/**
 * One finding: each entry and file on its own (a file name may have spaces), then the detail and what to do.
 * @param {HealthFinding} finding
 * @param {number} index
 * @param {((action: HealthAction) => void) | undefined} onAction
 */
function findingItem(finding, index, onAction) {
  return html`<li key=${index} class="items-baseline flex flex-wrap gap-y-1 gap-x-2 pl-3 border-l-3 border-l-line [&_code]:py-0 [&_code]:px-1 [&_code]:border [&_code]:border-line [&_code]:rounded-badge [&_code]:bg-sunken">
    ${(finding.refs ?? []).map((id) => html`<${EntryRef} key=${id} id=${id} />`)}
    ${(finding.paths ?? []).map((path) => html`<code key=${path} class="wrap-anywhere">${path}</code>`)}
    ${finding.detail ? html`<span class="[flex-basis:100%] text-ink-muted">${finding.detail}</span>` : null}
    ${findingActions(finding.actions ?? [], onAction)}
  </li>`;
}

/**
 * One check of the vault's report: what it looks for, how many it found and which, each with what to do about it;
 * without `onAction` (Inicio), only the links.
 * @param {{ check: HealthCheck, onAction?: (action: HealthAction) => void }} props
 */
export function HealthCheckResult({ check, onAction }) {
  const id = `salud-${check.key}`;
  return html`<section class="grid gap-2 p-6 border border-line rounded-card bg-surface [&_p]:m-0" aria-labelledby=${id}>
    <header class="items-center flex gap-3 justify-between">
      <${Heading} level=${3} id=${id}>${check.label}<//>
      <${Badge} tone=${check.count ? TONE[check.kind] : 'ok'}>${check.count}<//>
    </header>
    <p class="text-ink-muted">${check.help}</p>
    ${check.findings.length ? html`<ul class="grid gap-2 m-0 p-0 list-none">${check.findings.map((finding, index) => findingItem(finding, index, onAction))}</ul>` : null}
  </section>`;
}
