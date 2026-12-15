// @ts-check
import { html } from '../../core/html.js';

/**
 * The way an entry has come (SC-2026-039), at the head of its page: its steps in order, the one it is on marked, and
 * the verification as a green seal at the end when a reviewer gave it. What each step is (done, current, still to
 * come) is said in words too, not only by the drawing. Without steps it shows nothing.
 * @param {{ steps: import('../../core/status.js').Step[] | undefined }} props
 */
export function LifecycleTrail({ steps }) {
  if (!steps?.length) return null;
  const said = { done: ' (hecho)', current: ' (actual)', todo: ' (falta)' };
  return html`<ol class="kb-trail" aria-label="Recorrido del estado">
    ${steps.map(
      (step) => html`<li
        key=${step.key}
        class=${`kb-trail__step kb-trail__step--${step.state}${step.tone ? ` kb-trail__step--${step.tone}` : ''}`}
        aria-current=${step.state === 'current' ? 'step' : undefined}
      >
        <span class="kb-trail__mark" aria-hidden="true"></span>
        <span class="kb-trail__label">${step.label}<span class="kb-visually-hidden">${said[step.state]}</span></span>
      </li>`,
    )}
  </ol>`;
}
