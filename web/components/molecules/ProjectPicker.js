// @ts-check
import { html } from '../../core/html.js';
import { Combobox } from '../atoms/Combobox.js';
import { Icon } from '../atoms/Icon.js';

/**
 * The projects a person reaches, chosen one by one (SC-2026-042): a field to write a project's name or code in, and
 * underneath the ones chosen, each with its button to take it away. Better than a box per project once they are many.
 * @param {{
 *   id: string,
 *   projects: Array<{ codigo: string, titulo: string }>,
 *   value: string[],
 *   onChange: (codes: string[]) => void,
 *   invalid?: boolean,
 *   describedBy?: string,
 * }} props
 */
export function ProjectPicker({ id, projects, value, onChange, invalid = false, describedBy }) {
  const names = new Map(projects.map((project) => [project.codigo, project.titulo]));
  const left = projects
    .filter((project) => !value.includes(project.codigo))
    .map((project) => ({ value: project.codigo, label: `${project.codigo} · ${project.titulo}` }));
  return html`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <${Combobox}
      id=${id}
      value=""
      options=${left}
      onChange=${(/** @type {string} */ code) => onChange([...value, code])}
      placeholder="Agregar un proyecto por nombre o código"
      invalid=${invalid}
      describedBy=${describedBy}
    />
    ${
      value.length
        ? html`<ul class="flex flex-wrap gap-1.5 p-0 list-none [&_li]:inline-flex [&_li]:items-center [&_li]:gap-1 [&_button]:inline-flex [&_button]:items-center [&_button]:justify-center [&_button]:w-5 [&_button]:h-5 [&_li]:py-0.5 [&_li]:pr-1 [&_li]:pl-2.5 [&_li]:rounded-full [&_button]:border-0 [&_button]:rounded-full [&_li]:bg-accion-tenue [&_button]:bg-transparent [&_button]:hover:bg-superficie [&_li]:text-nota [&_li]:text-accion-2 [&_button]:text-inherit" aria-label="Proyectos elegidos">
            ${value.map(
              (code) => html`<li key=${code}>
                ${code}${names.has(code) ? ` · ${names.get(code)}` : ''}
                <button type="button" aria-label=${`Quitar ${code}`} onClick=${() => onChange(value.filter((other) => other !== code))}><${Icon} name="cerrar" size=${12} /></button>
              </li>`,
            )}
          </ul>`
        : null
    }
  </div>`;
}
