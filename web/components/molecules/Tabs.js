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
  return html`<div class="grid gap-3.5 group-[&]/listing:gap-0">
    <div class="flex gap-1 overflow-x-auto border-b border-linea [scrollbar-width:none] group-[&]/listing:px-3 group-[&]/listing:pt-1" role="tablist" aria-label=${label} onKeyDown=${keyDown}>
      ${tabs.map(
        (tab) => html`<button
          key=${tab.key}
          type="button"
          role="tab"
          id=${tabId(tab.key)}
          class="group/tab inline-flex items-center gap-1.5 min-h-8.5 px-2.5 border-0 border-b-2 border-transparent bg-transparent font-medium whitespace-nowrap text-suave transition-colors [margin-bottom:-1px] aria-selected:border-accion focus-visible:-outline-offset-2 hover:text-tinta aria-selected:font-semibold aria-selected:text-accion"
          aria-selected=${tab.key === current ? 'true' : 'false'}
          aria-controls=${`${id}-panel`}
          tabindex=${tab.key === current ? '0' : '-1'}
          onClick=${() => onChange(tab.key)}
        >
          ${tab.label}${tab.count === undefined ? null : html` <span class="px-1.5 rounded-full bg-superficie text-nota font-normal tabular-nums text-suave group-[[aria-selected=true]]/tab:bg-accion-tenue group-[[aria-selected=true]]/tab:text-accion-2">${tab.count}</span>`}
        </button>`,
      )}
    </div>
    <div id=${`${id}-panel`} class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 outline-none animate-[aparece_0.18s_var(--ease-suave)_both]" role="tabpanel" aria-labelledby=${tabId(current)} tabindex="0">${children}</div>
  </div>`;
}
