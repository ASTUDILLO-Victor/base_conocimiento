// @ts-check
import { html } from '../../core/html.js';

/** A step, and the line that joins it to the one before, darker when that one is done. */
const STEP = 'inline-flex items-center gap-2 text-sm';
const LINE = 'before:mr-2 before:ml-1 before:h-0.5 before:w-6 before:rounded-pill';
const JOIN = { first: '', after: `${LINE} before:bg-line`, afterDone: `${LINE} before:bg-ink-muted` };

/** The color of the words of a step: the current one says its tone (a verified entry is green, a discarded one red). */
const WORDS = {
  done: 'text-ink-muted',
  todo: 'text-ink-subtle',
  current: 'font-semibold text-ink',
  'current-ok': 'font-semibold text-ok',
  'current-danger': 'font-semibold text-danger',
  'current-neutral': 'font-semibold text-ink',
};

/** The mark of a step: hollow while to come, filled when done, ringed in its tone where the entry is now. */
const MARK = 'inline-grid flex-none place-items-center rounded-pill border-2';
const MARKS = {
  done: `${MARK} size-3.5 border-ink-muted bg-ink-muted`,
  todo: `${MARK} size-3.5 border-line-control`,
  current: `${MARK} size-3.5 border-action bg-action [box-shadow:0_0_0_4px_var(--kb-action-tint)]`,
  'current-neutral': `${MARK} size-3.5 border-ink-muted bg-ink-muted [box-shadow:0_0_0_4px_var(--kb-sunken)]`,
  'current-danger': `${MARK} size-3.5 border-danger bg-danger [box-shadow:0_0_0_4px_var(--kb-danger-tint)]`,
  'current-ok': `${MARK} size-5 border-ok bg-ok [box-shadow:0_0_0_4px_var(--kb-ok-tint)] after:text-[0.75rem] after:leading-none after:font-extrabold after:text-surface after:content-['✓'_/_'']`,
};

/**
 * The way an entry has come (SC-2026-039), at the head of its page: its steps in order, the one it is on marked, and
 * the verification as a green seal at the end when a reviewer gave it. What each step is (done, current, still to
 * come) is said in words too, not only by the drawing. Without steps it shows nothing.
 * @param {{ steps: import('../../core/status.js').Step[] | undefined }} props
 */
export function LifecycleTrail({ steps }) {
  if (!steps?.length) return null;
  const said = { done: ' (hecho)', current: ' (actual)', todo: ' (falta)' };
  /** @param {import('../../core/status.js').Step} step */
  const look = (step) =>
    /** @type {keyof typeof MARKS} */ (step.state === 'current' && ['ok', 'danger', 'neutral'].includes(step.tone ?? '') ? `current-${step.tone}` : step.state);
  return html`<ol class="m-0 flex list-none flex-wrap items-center gap-x-0 gap-y-2 p-0" aria-label="Recorrido del estado">
    ${steps.map((step, index) => {
      const join = index === 0 ? JOIN.first : steps[index - 1]?.state === 'done' ? JOIN.afterDone : JOIN.after;
      return html`<li key=${step.key} class=${`${STEP} ${WORDS[look(step)] ?? WORDS.todo} ${join}`} aria-current=${step.state === 'current' ? 'step' : undefined}>
        <span class=${MARKS[look(step)] ?? MARKS.todo} aria-hidden="true"></span>
        <span>${step.label}<span class="sr-only">${said[step.state]}</span></span>
      </li>`;
    })}
  </ol>`;
}
