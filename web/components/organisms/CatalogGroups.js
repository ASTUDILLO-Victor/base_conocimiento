// @ts-check
import { formatDay, plural } from '../../core/format.js';
import { html } from '../../core/html.js';
import { groupPlace, sampleSeen } from '../../core/verification.js';
import { Button } from '../atoms/Button.js';
import { Heading } from '../atoms/Heading.js';
import { EmptyState } from '../molecules/EmptyState.js';

/**
 * @typedef {import('../../core/verification.js').CatalogGroup} CatalogGroup
 * @typedef {{ id: string, titulo: string, tipo: string, cuerpo: string }} SamplePreview
 */

/**
 * «42 entradas; muestra de 5, abiertas 2. Abra cada una antes de aceptar el grupo.», in one text: two pieces of a
 * template lose the space between them.
 * @param {CatalogGroup} group
 * @param {number} opened
 * @param {boolean} ready
 */
export function sampleLine(group, opened, ready) {
  const counted = `${plural(group.total, 'entrada', 'entradas')}; muestra de ${group.muestra.length}, abiertas ${opened}.`;
  return ready ? counted : `${counted} Abra cada una antes de aceptar el grupo.`;
}

/**
 * The catalog that waits (SC-2026-018), by group: project, module, author and day of creation. Each group shows how
 * many entries it has and a sample the server chose; «Abrir» shows an entry of the sample here, and «Aceptar el grupo»
 * is enabled once every one of them was opened. Accepting writes the whole group in one commit.
 * @param {{
 *   groups: CatalogGroup[],
 *   seen: string[],
 *   opening?: string | undefined,
 *   preview?: SamplePreview | null,
 *   accepting?: string | undefined,
 *   onOpen: (id: string) => void,
 *   onAccept: (group: CatalogGroup) => void,
 * }} props
 */
export function CatalogGroups({ groups, seen, opening, preview = null, accepting, onOpen, onAccept }) {
  if (!groups.length) return html`<${EmptyState} title="No hay catálogo esperando aceptación." />`;
  return html`<div class="group/stack grid gap-4 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    ${groups.map((group, index) => {
      const ready = sampleSeen(group, seen);
      const opened = group.muestra.filter((one) => seen.includes(one.id)).length;
      const heading = `catalogo-grupo-${index}`;
      return html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" key=${group.grupo} aria-labelledby=${heading}>
        <${Heading} level=${3} id=${heading}>${groupPlace(group)} · ${group.autor || 'sin autor'} · ${formatDay(group.dia)}<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
          ${sampleLine(group, opened, ready)}
        </p>
        <ul class="grid gap-1 p-0 list-none">
          ${group.muestra.map(
            (one) => html`<li key=${one.id}>
              <${Button} variant="ghost" size="sm" busy=${opening === one.id} onClick=${() => onOpen(one.id)}>
                ${seen.includes(one.id) ? 'Abierta' : 'Abrir'}
              <//>
              ${one.titulo} <span class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${one.id}</span>
              ${preview?.id === one.id ? html`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap" tabindex="0" aria-label=${`Contenido de ${one.id}`}>${preview.cuerpo}</pre>` : null}
            </li>`,
          )}
        </ul>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${Button} busy=${accepting === group.grupo} disabled=${!ready} onClick=${() => onAccept(group)}>Aceptar el grupo<//>
        </div>
      </section>`;
    })}
  </div>`;
}
