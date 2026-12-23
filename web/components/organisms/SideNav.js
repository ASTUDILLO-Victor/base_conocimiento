// @ts-check
import { PANEL_HREF, linkTo } from '../../core/router.js';
import { html } from '../../core/html.js';
import { initials } from '../../core/shell.js';
import { Button } from '../atoms/Button.js';
import { Icon } from '../atoms/Icon.js';

/**
 * The navy navigation: the brand, the sections by group with what waits in each, and who is signed in at its foot.
 * The shell shows it beside the page on a wide screen and inside the menu panel on a narrow one (SC-2026-039), so
 * the ids of its groups carry a prefix of their own.
 * @param {{
 *   idPrefix: string,
 *   groups: Array<{ group?: string, items: import('../../routes.js').NavItem[] }>,
 *   counts?: Record<string, { value: number, second?: number, text: string }>,
 *   isCurrent: (path: string) => boolean,
 *   userName: string,
 *   userId: string,
 *   roleName: string,
 *   onSignOut: () => void,
 *   onAccount?: () => void,
 *   onClose?: () => void,
 * }} props
 */
export function SideNav({ idPrefix, groups, counts = {}, isCurrent, userName, userId, roleName, onSignOut, onAccount, onClose }) {
  return html`<div class="flex flex-col gap-6 min-h-full pt-5 px-3 pb-4 text-nav-ink-muted [&_:focus-visible]:outline-nav-ink">
    <div class="items-start flex gap-2 justify-between">
      <p class="grid m-0 py-0 px-3">
        <span class="text-nav-ink text-lg font-bold">Viamatica</span>
        <span class="text-nav-ink-muted text-caption">Base de conocimiento</span>
      </p>
      ${
        onClose
          ? html`<button type="button" class="items-center inline-flex justify-center h-control w-control border-0 rounded-control bg-transparent text-nav-ink cursor-pointer hover:bg-nav-raised" aria-label="Cerrar el menú" onClick=${onClose}>
              <${Icon} name="cerrar" size=${20} />
            </button>`
          : null
      }
    </div>
    <nav class="content-start grid flex-1 gap-5 [&_ul]:grid [&_ul]:gap-1 [&_ul]:m-0 [&_ul]:p-0 [&_ul]:list-none" aria-label="Secciones">
      ${groups.map(
        (group, index) => html`<div key=${group.group ?? `grupo-${index}`}>
          ${group.group ? html`<p class="mt-0 mx-0 mb-2 py-0 px-3 text-nav-ink-muted text-caption font-semibold" id=${`${idPrefix}-grupo-${index}`}>${group.group}</p>` : null}
          <ul aria-labelledby=${group.group ? `${idPrefix}-grupo-${index}` : undefined}>
            ${group.items.map((item) => {
              const count = counts[item.path];
              return html`<li key=${item.path}>
                <a
                  class="group/link relative items-center flex gap-3 min-h-control py-2 px-3 rounded-control text-nav-ink-muted no-underline transition-[background-color,color] aria-[current=page]:before:[inset:var(--kb-space-2)_auto_var(--kb-space-2)_0] aria-[current=page]:before:absolute aria-[current=page]:before:w-[3px] aria-[current=page]:before:rounded-pill hover:bg-nav-raised aria-[current=page]:bg-nav-active aria-[current=page]:before:bg-accent hover:text-nav-ink aria-[current=page]:text-nav-ink aria-[current=page]:font-semibold"
                  href=${PANEL_HREF}
                  onClick=${linkTo(item.path)}
                  aria-current=${isCurrent(item.path) ? 'page' : undefined}
                  aria-label=${count ? `${item.label}, ${count.text}` : undefined}
                >
                  ${item.icon ? html`<${Icon} name=${item.icon} />` : null}
                  <span class="flex-1">${item.label}</span>
                  ${count && count.value > 0 ? html`<span class="min-w-6 py-[2px] px-2 rounded-pill bg-nav-active text-nav-ink text-caption tabular-nums font-semibold text-center group-aria-[current=page]/link:bg-nav" aria-hidden="true">${count.value}</span>` : null}
                  ${count?.second ? html`<span class="min-w-6 py-[2px] px-2 rounded-pill border border-nav-active bg-transparent text-caption tabular-nums text-center text-nav-ink font-normal group-aria-[current=page]/link:bg-nav" aria-hidden="true">${count.second}</span>` : null}
                </a>
              </li>`;
            })}
          </ul>
        </div>`,
      )}
    </nav>
    <div class="items-center flex flex-wrap gap-y-2 gap-x-3 p-3 rounded-card bg-nav-raised">
      <span class="items-center inline-flex flex-none justify-center h-8 w-8 rounded-pill bg-nav-active text-nav-ink text-(length:--kb-size-caption) font-bold" aria-hidden="true">${initials(userName, userId)}</span>
      <span class="grid [flex:1_1_8rem] min-w-0">
        <span class="overflow-hidden text-ellipsis whitespace-nowrap text-nav-ink text-sm font-semibold">${userName}</span>
        <span class="overflow-hidden text-ellipsis whitespace-nowrap text-nav-ink-muted text-caption">${roleName}, ${userId}</span>
      </span>
      ${onAccount ? html`<${Button} variant="nav" onClick=${onAccount}>Mi cuenta<//>` : null}
      <${Button} variant="nav" onClick=${onSignOut}>Salir<//>
    </div>
  </div>`;
}
