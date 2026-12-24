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
  return html`<span class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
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
  return html`<li key=${index} class="flex flex-wrap items-baseline gap-x-2 gap-y-1 px-3 py-2 rounded-lg bg-hundido [&_code]:px-1 [&_code]:[border-radius:0.25rem] [&_code]:bg-superficie">
    ${(finding.refs ?? []).map((id) => html`<${EntryRef} key=${id} id=${id} />`)}
    ${(finding.paths ?? []).map((path) => html`<code key=${path} class="wrap-anywhere">${path}</code>`)}
    ${finding.detail ? html`<span class="text-nota text-suave basis-full">${finding.detail}</span>` : null}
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
  return html`<section class="group/health-check grid content-start gap-1 p-4 px-3.5 py-2.5 border rounded-xl border-linea/70 bg-superficie shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 [&_p]:text-nota group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" data-limpio=${check.findings.length ? undefined : ''} aria-labelledby=${id}>
    <header class="flex items-center justify-between gap-3">
      <${Heading} level=${3} id=${id}>${check.label}<//>
      <${Badge} tone=${check.count ? TONE[check.kind] : 'ok'}>${check.count}<//>
    </header>
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${check.help}</p>
    ${check.findings.length ? html`<ul class="grid gap-1.5 p-0 list-none">${check.findings.map((finding, index) => findingItem(finding, index, onAction))}</ul>` : null}
  </section>`;
}
