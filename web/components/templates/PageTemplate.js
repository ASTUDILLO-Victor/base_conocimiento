// @ts-check
import { html } from '../../core/html.js';
import { currentPath } from '../../core/router.js';
import { useTitle } from '../../hooks/useTitle.js';
import { Heading } from '../atoms/Heading.js';
import { Icon } from '../atoms/Icon.js';
import { Engraving } from '../molecules/Illustrations.js';

/** The id of the page's title, where a page moves the focus when the controls that had it disappear. */
export const PAGE_TITLE = 'pagina-titulo';

/** The sections whose own icon heads their pages (SC-2026-042); the account takes the people's, the rest Inicio's. @type {Set<string>} */
const DRAWN = new Set([
  'proyectos',
  'documentos',
  'entradas',
  'propuestas',
  'verificacion',
  'usuarios',
  'auditoria',
  'salud',
  'grafos',
  'indicadores',
  'servidor',
]);

/**
 * The layout of a page (the PageHeader of the design system): its title, with `badges` beside it (what the page is:
 * its type, its state) and a `meta` line under it (its identifier, the way it has come; SC-2026-039), a description,
 * «¿Cómo funciona esta sección?» with its steps on a section of the menu (SC-2026-036), the actions on the right
 * (the secondary first, the primary last; the rare ones in «Más acciones») and the content. The trail of the page goes
 * above, in the frame. The title also names the browser tab (the one effect of a template: it touches no data).
 * The header carries the icon of its section over the rings of an engraving (SC-2026-042); `mark` takes the icon's
 * place (the avatar of a person, the code of a project), and a `cover` drawing takes the place of both (Inicio).
 * @param {{
 *   title: string,
 *   description?: string,
 *   badges?: import('preact').ComponentChildren,
 *   meta?: import('preact').ComponentChildren,
 *   help?: string[],
 *   actions?: import('preact').ComponentChildren,
 *   mark?: import('preact').ComponentChildren,
 *   cover?: import('preact').ComponentChildren,
 *   children: import('preact').ComponentChildren,
 * }} props
 */
export function PageTemplate({ title, description, badges, meta, help, actions, mark, cover, children }) {
  useTitle(title);
  const section = currentPath().split('?')[0]?.split('/')[1] ?? '';
  const icon = /** @type {import('../atoms/Icon.js').IconName} */ (DRAWN.has(section) ? section : section === 'cuenta' ? 'usuarios' : 'inicio');
  return html`<section class="max-w-6xl mx-auto [container-type:inline-size] animate-[aparece_0.18s_var(--ease-suave)_both]">
    <header class=${cover ? 'group/page-header group/page-header-portada relative flex flex-wrap items-center gap-x-3.5 gap-y-3 min-h-38 mb-4 px-6 py-5 [overflow:clip] rounded-xl border-linea/70 border-0 [background:radial-gradient(26rem_16rem_at_84%_0,_var(--brillo),_transparent_74%),_linear-gradient(100deg,_var(--menu-1),_var(--menu-2))] text-white [box-shadow:var(--sombra)] [:where(&>*)]:relative supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(26rem_16rem_at_84%_0,_color-mix(in_oklab,_var(--brillo)_34%,_transparent),_transparent_74%),_linear-gradient(100deg,_var(--menu-1),_var(--menu-2))]' : 'group/page-header relative flex flex-wrap items-center gap-x-3.5 gap-y-3 mb-4 px-4.5 py-3.5 [overflow:clip] border rounded-xl border-linea/70 [background:linear-gradient(100deg,_var(--accion-tenue),_var(--superficie)_46%,_var(--compa))] [:where(&>*)]:relative'} data-portada=${cover ? '' : undefined}>
      ${cover ? null : html`<span class="top-0 right-0 h-full w-88 overflow-hidden text-marca pointer-events-none absolute! [max-width:60%] opacity-55 [mask-image:linear-gradient(to_left,_black_25%,_transparent)] [&_svg]:absolute [&_svg]:right-0 [&_svg]:bottom-0 [&_svg]:h-42.5 [&_svg]:w-95 [&_svg]:max-w-none" aria-hidden="true"><${Engraving} /></span>`}
      ${cover ? null : (mark ?? html`<span class="grid place-items-center self-start w-10.5 h-10.5 rounded-lg bg-s1 text-marfil shrink-0" aria-hidden="true"><${Icon} name=${icon} size=${22} /></span>`)}
      <div class="grid [flex:1_1_12rem] gap-0.5 min-w-0 sm:[flex:1_1_18rem] [&&]:group-[&]/page-header-portada:[flex:0_1_100%] [&&]:group-[&]/page-header-portada:sm:[padding-right:46%]">
        <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
          <${Heading} id=${PAGE_TITLE} focusable>${title}<//>
          ${badges ? html`<span class="inline-flex flex-wrap items-center gap-1.5">${badges}</span>` : null}
        </div>
        ${meta ? html`<div class="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-nota text-suave">${meta}</div>` : null}
        ${description ? html`<p class="text-suave [max-width:72ch] group-[&]/page-header-portada:text-white">${description}</p>` : null}
        ${
          help?.length
            ? html`<details class="text-nota text-suave [&_ol]:grid [&_ol]:gap-1 [&>summary]:w-fit [&_ol]:max-w-3xl [&_ol]:mt-1.5 [&_ol]:pl-5 [&_ol]:list-decimal group-[:not([data-portada])]/page-header:[&>summary]:text-accion-2 group-[&]/page-header-portada:text-white group-[&]/page-header-portada:[&>summary]:text-white [&>summary]:font-medium [&>summary]:text-accion [&_ol]:animate-cae">
                <summary>¿Cómo funciona esta sección?</summary>
                <ol>
                  ${help.map((step) => html`<li key=${step}>${step}</li>`)}
                </ol>
              </details>`
            : null
        }
      </div>
      ${actions ? html`<div class="group/actions flex flex-wrap items-center gap-2 flex-none max-w-full group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1] [&&]:group-[&]/page-header-portada:basis-full [&&]:group-[&]/page-header-portada:sm:[padding-right:46%] print:hidden!">${actions}</div>` : null}
      ${cover ?? null}
    </header>
    <div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">${children}</div>
  </section>`;
}
