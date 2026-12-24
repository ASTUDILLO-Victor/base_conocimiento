// @ts-check
import { Avatar, Monogram } from '../atoms/Avatar.js';
import { Button } from '../atoms/Button.js';
import { Icon } from '../atoms/Icon.js';
import { BrandMark } from '../atoms/BrandMark.js';
import { NewMark } from '../atoms/NewMark.js';
import { html } from '../../core/html.js';
import { PANEL_HREF, linkTo } from '../../core/router.js';

/**
 * The navy navigation: the brand, the sections by group with what waits in each, and who is signed in at its foot.
 * The shell shows it beside the page on a wide screen and inside the menu panel on a narrow one (SC-2026-039), so
 * the ids of its groups carry a prefix of their own. Beside the page it may be folded to its icons (`folded`,
 * `onFold`), and under the sections go the projects pinned to it (SC-2026-042); what the person chose comes from the
 * shell, so the menu only shows it.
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
 *   folded?: boolean,
 *   onFold?: () => void,
 *   pinned?: import('../../core/preferences.js').PinnedProject[],
 * }} props
 */
export function SideNav({
  idPrefix,
  groups,
  counts = {},
  isCurrent,
  userName,
  userId,
  roleName,
  onSignOut,
  onAccount,
  onClose,
  folded = false,
  onFold,
  pinned = [],
}) {
  // Folded, the menu says so to what is inside it (only beside the page: the panel of a narrow screen never folds).
  return html`<div class="group/side flex flex-col gap-3 min-h-full px-2.5 pt-3 pb-2.5 text-nav-texto [&_:focus-visible]:outline-sol" data-plegado=${folded ? '' : undefined}>
    <div class="flex items-center justify-between gap-2 px-1.5 group-[[data-plegado]]/side:flex-col group-[[data-plegado]]/side:px-0">
      <p class="flex items-center gap-2.5 min-w-0">
        <${BrandMark} />
        <span class="group-[[data-plegado]]/side:hidden"><span class="block leading-4.5 font-titulo text-[0.9375rem] text-nav-fuerte">Base de conocimiento</span><span class="block text-nota leading-4 text-nav-texto">Administración</span></span>
      </p>
      ${
        onClose
          ? html`<button type="button" class="inline-flex items-center justify-center w-8 h-8 border-0 rounded-lg bg-transparent text-nav-texto hover:bg-nav-pasa hover:text-nav-fuerte" aria-label="Cerrar el menú" onClick=${onClose}>
              <${Icon} name="cerrar" size=${20} />
            </button>`
          : html`<button type="button" class="inline-flex items-center justify-center w-8 h-8 border-0 rounded-lg bg-transparent text-nav-texto max-[59.99rem]:hidden hover:bg-nav-pasa hover:text-nav-fuerte" aria-label=${folded ? 'Mostrar los nombres del menú' : 'Plegar el menú'} title=${folded ? 'Mostrar los nombres' : 'Plegar'} onClick=${onFold}><${Icon} name=${folded ? 'desplegar' : 'plegar'} /></button>`
      }
    </div>
    <nav class="grid flex-1 content-start gap-3 [grid-template-columns:minmax(0,_1fr)] [&_ul]:grid [&_ul]:gap-0.5 [&_ul]:p-0 [&_ul]:list-none [&_ul]:[grid-template-columns:minmax(0,_1fr)]" aria-label="Secciones">
      ${groups.map(
        (group, index) => html`<div class="" key=${group.group ?? `grupo-${index}`}>
          ${group.group ? html`<p class="mb-1 px-2.5 text-nota font-medium text-sol group-[[data-plegado]]/side:h-px group-[[data-plegado]]/side:mx-2 group-[[data-plegado]]/side:mb-1 group-[[data-plegado]]/side:p-0 group-[[data-plegado]]/side:overflow-hidden group-[[data-plegado]]/side:text-transparent group-[[data-plegado]]/side:[background-color:rgb(255_255_255_/_16%)]" id=${`${idPrefix}-grupo-${index}`}>${group.group}</p>` : null}
          <ul aria-labelledby=${group.group ? `${idPrefix}-grupo-${index}` : undefined}>
            ${group.items.map((item) => {
              const count = counts[item.path];
              return html`<li key=${item.path}>
                <a
                  class="group/shell-link relative flex items-center gap-2.5 min-h-8 px-2.5 py-1 rounded-lg text-nav-texto no-underline transition-colors duration-200 group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:min-h-9 group-[[data-plegado]]/side:px-0 hover:bg-nav-pasa hover:text-nav-fuerte [&[aria-current=page]]:font-semibold [&[aria-current=page]]:text-nav-fuerte [&[aria-current=page]]:[background-color:var(--nav-activo)]"
                  data-seccion=${item.path.slice(1) || 'inicio'}
                  href=${PANEL_HREF}
                  title=${folded ? item.label : undefined}
                  onClick=${linkTo(item.path)}
                  aria-current=${isCurrent(item.path) ? 'page' : undefined}
                  aria-label=${count ? `${item.label}, ${count.text}` : undefined}
                >
                  ${item.icon ? html`<${Icon} name=${item.icon} />` : null}
                  <span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap group-[[data-plegado]]/side:hidden">${item.label}</span>
                  ${count && count.value > 0 ? html`<span key=${count.value} class="min-w-5 px-1.5 rounded-full bg-marca text-nota font-semibold tabular-nums text-center text-marca-tinta animate-salta group-[[data-plegado]]/side:absolute group-[[data-plegado]]/side:-top-0.5 group-[[data-plegado]]/side:right-0 group-[[data-plegado]]/side:min-w-4 group-[[data-plegado]]/side:px-1 group-[[data-plegado]]/side:leading-4 group-[[data-plegado]]/side:text-[0.6875rem]" aria-hidden="true">${count.value}</span>` : null}
                  ${count?.second ? html`<span class="min-w-5 px-1.5 rounded-full border border-current/30 bg-transparent text-nota tabular-nums text-center font-normal text-inherit animate-salta group-[[data-plegado]]/side:absolute group-[[data-plegado]]/side:-top-0.5 group-[[data-plegado]]/side:right-0 group-[[data-plegado]]/side:hidden group-[[data-plegado]]/side:min-w-4 group-[[data-plegado]]/side:px-1 group-[[data-plegado]]/side:leading-4 group-[[data-plegado]]/side:text-[0.6875rem]" aria-hidden="true">${count.second}</span>` : null}
                </a>
              </li>`;
            })}
          </ul>
        </div>`,
      )}
      ${
        pinned.length && groups.length
          ? html`<div class="group-[[data-plegado]]/side:hidden">
              <p class="mb-1 px-2.5 text-nota font-medium text-sol group-[[data-plegado]]/side:h-px group-[[data-plegado]]/side:mx-2 group-[[data-plegado]]/side:mb-1 group-[[data-plegado]]/side:p-0 group-[[data-plegado]]/side:overflow-hidden group-[[data-plegado]]/side:text-transparent group-[[data-plegado]]/side:[background-color:rgb(255_255_255_/_16%)]" id=${`${idPrefix}-fijados`}>Proyectos fijados<${NewMark} /></p>
              <ul aria-labelledby=${`${idPrefix}-fijados`}>
                ${pinned
                  .slice(0, 6)
                  .map(
                    (project) =>
                      html`<li key=${project.codigo}><a class="group/shell-link relative flex items-center gap-2.5 min-h-8 px-2.5 py-1 rounded-lg text-nav-texto no-underline transition-colors duration-200 group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:min-h-9 group-[[data-plegado]]/side:px-0 hover:bg-nav-pasa hover:text-nav-fuerte [&[aria-current=page]]:font-semibold [&[aria-current=page]]:text-nav-fuerte [&[aria-current=page]]:[background-color:var(--nav-activo)]" href=${PANEL_HREF} onClick=${linkTo(`/proyectos/${project.codigo}`)} title=${project.titulo}><${Monogram} code=${project.codigo} family=${project.familia} size="sm" /><span class="flex-1 min-w-0 overflow-hidden text-ellipsis whitespace-nowrap group-[[data-plegado]]/side:hidden">${project.titulo}</span></a></li>`,
                  )}
              </ul>
            </div>`
          : null
      }
    </nav>
    <div class="group/shell-user flex flex-wrap items-center gap-x-2 gap-y-1 px-1.5 pt-2.5 border-t [border-color:rgb(255_255_255_/_16%)] group-[[data-plegado]]/side:justify-center group-[[data-plegado]]/side:px-0">
      <${Avatar} name=${userName} user=${userId} />
      <span class="grid flex-1 min-w-0 group-[[data-plegado]]/side:hidden">
        <span class="overflow-hidden text-cuerpo font-semibold text-ellipsis whitespace-nowrap text-nav-fuerte">${userName}</span>
        <span class="overflow-hidden text-nota text-ellipsis whitespace-nowrap text-nav-texto">${roleName}, ${userId}</span>
      </span>
      <span class="flex gap-1 w-full group-[[data-plegado]]/side:hidden">${onAccount ? html`<${Button} variant="ghost" onClick=${onAccount}>Mi cuenta<//>` : null}
      <${Button} variant="ghost" onClick=${onSignOut}>Salir<//></span>
    </div>
  </div>`;
}
