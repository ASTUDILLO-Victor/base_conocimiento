// @ts-check
import { html } from '../../core/html.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { Heading } from '../atoms/Heading.js';
import { KeyValueList } from '../molecules/KeyValueList.js';
import { EntryTable } from './EntryTable.js';
import { fieldValue } from './EntryFacts.js';

/** @typedef {import('../../core/types.js').ProjectOverview} ProjectOverview */

/** @param {unknown} value */
function list(value) {
  return Array.isArray(value) && value.length
    ? html`<ul class="grid gap-1 m-0 p-0 list-none">${value.map((item) => html`<li key=${String(item)}><code class="wrap-anywhere">${String(item)}</code></li>`)}</ul>`
    : '—';
}

/**
 * The card of a project: what it is, its technologies and repositories, who is responsible, the work
 * pending, and its latest changes and decisions.
 * @param {{ overview: ProjectOverview }} props
 */
export function ProjectFacts({ overview }) {
  const { frontmatter } = overview.ficha;
  return html`<div class="p-6 border border-line rounded-card bg-surface">
      <${KeyValueList}
        items=${[
          { label: 'Ficha', value: html`<${EntryRef} id=${overview.ficha.id} />` },
          { label: 'Descripción', value: fieldValue('descripcion', frontmatter['descripcion']) },
          { label: 'Estado', value: fieldValue('estado_proyecto', frontmatter['estado_proyecto']) },
          { label: 'Familia', value: fieldValue('familia', frontmatter['familia']) },
          { label: 'Tecnologías', value: fieldValue('tecnologias', frontmatter['tecnologias']) },
          { label: 'Repositorios', value: list(frontmatter['repositorios']) },
          { label: 'Rama principal', value: fieldValue('rama_principal', frontmatter['rama_principal']) },
          { label: 'Responsables', value: fieldValue('responsables', frontmatter['responsables']) },
          { label: 'Por verificar', value: String(overview.pendientes_de_verificacion) },
        ]}
      />
    </div>
    <section class="grid gap-3 [:where(&>*)]:my-0" aria-labelledby="proyecto-cambios">
      <${Heading} level=${2} id="proyecto-cambios">Cambios recientes<//>
      <${EntryTable} entries=${overview.cambios_recientes} caption="Cambios recientes" empty="Todavía no hay fixes ni funcionalidades." />
    </section>
    <section class="grid gap-3 [:where(&>*)]:my-0" aria-labelledby="proyecto-decisiones">
      <${Heading} level=${2} id="proyecto-decisiones">Decisiones vigentes<//>
      <${EntryTable} entries=${overview.decisiones_vigentes} caption="Decisiones vigentes" empty="Todavía no hay decisiones aceptadas." />
    </section>`;
}
