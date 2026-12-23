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
  return html`<div class="grid gap-6 [:where(&>*)]:my-0">
    ${groups.map((group, index) => {
      const ready = sampleSeen(group, seen);
      const opened = group.muestra.filter((one) => seen.includes(one.id)).length;
      const heading = `catalogo-grupo-${index}`;
      return html`<section class="grid gap-3 p-6 border border-line rounded-card bg-surface [:where(&>*)]:my-0" key=${group.grupo} aria-labelledby=${heading}>
        <${Heading} level=${3} id=${heading}>${groupPlace(group)} · ${group.autor || 'sin autor'} · ${formatDay(group.dia)}<//>
        <p class="text-ink-muted">
          ${sampleLine(group, opened, ready)}
        </p>
        <ul class="grid gap-1 m-0 p-0 list-none">
          ${group.muestra.map(
            (one) => html`<li key=${one.id}>
              <${Button} variant="ghost" size="sm" busy=${opening === one.id} onClick=${() => onOpen(one.id)}>
                ${seen.includes(one.id) ? 'Abierta' : 'Abrir'}
              <//>
              ${one.titulo} <span class="text-ink-muted">${one.id}</span>
              ${preview?.id === one.id ? html`<pre class="m-0 p-4 wrap-anywhere border border-line rounded-control bg-surface font-mono text-(length:--kb-size-sm) whitespace-pre-wrap" tabindex="0" aria-label=${`Contenido de ${one.id}`}>${preview.cuerpo}</pre>` : null}
            </li>`,
          )}
        </ul>
        <div class="items-center flex flex-wrap gap-2">
          <${Button} busy=${accepting === group.grupo} disabled=${!ready} onClick=${() => onAccept(group)}>Aceptar el grupo<//>
        </div>
      </section>`;
    })}
  </div>`;
}
