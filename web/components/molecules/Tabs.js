// @ts-check
import { html } from '../../core/html.js';

/**
 * Parts of a page shown one at a time. Only the chosen tab is in the tab order: the arrows move
 * between the tabs and show each one, Home and End go to the first and the last, and Tab goes on to
 * the panel. A tab may carry how many items it holds (`count`), next to its name.
 * @param {{
 *   id: string,
 *   label: string,
 *   tabs: Array<{ key: string, label: string, count?: number }>,
 *   current: string,
 *   onChange: (key: string) => void,
 *   children: import('preact').ComponentChildren,
 * }} props
 */
export function Tabs({ id, label, tabs, current, onChange, children }) {
  const tabId = (/** @type {string} */ key) => `${id}-${key}`;
  const keyDown = (/** @type {KeyboardEvent} */ event) => {
    const index = tabs.findIndex((tab) => tab.key === current);
    const target = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const next = tabs[(target + tabs.length) % tabs.length];
    if (!next) return;
    onChange(next.key);
    document.getElementById(tabId(next.key))?.focus();
  };
  return html`<div class="grid gap-4">
    <div class="flex flex-wrap gap-1 border-b border-b-line" role="tablist" aria-label=${label} onKeyDown=${keyDown}>
      ${tabs.map(
        (tab) => html`<button
          key=${tab.key}
          type="button"
          role="tab"
          id=${tabId(tab.key)}
          class="group/tab items-center inline-flex gap-2 min-h-10 -mb-px py-2 px-3 border-0 border-b-2 border-b-transparent [background:none] text-ink-muted font-semibold cursor-pointer aria-selected:border-b-action hover:text-ink aria-selected:text-action"
          aria-selected=${tab.key === current ? 'true' : 'false'}
          aria-controls=${`${id}-panel`}
          tabindex=${tab.key === current ? '0' : '-1'}
          onClick=${() => onChange(tab.key)}
        >
          ${tab.label}${tab.count === undefined ? null : html` <span class="py-[2px] px-2 rounded-badge bg-sunken text-ink-muted text-caption tabular-nums font-medium group-aria-selected/tab:bg-action-tint group-aria-selected/tab:text-action">${tab.count}</span>`}
        </button>`,
      )}
    </div>
    <div id=${`${id}-panel`} class="grid gap-6 [:where(&>*)]:my-0" role="tabpanel" aria-labelledby=${tabId(current)} tabindex="0">${children}</div>
  </div>`;
}
