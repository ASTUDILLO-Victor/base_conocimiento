// @ts-check
import { html } from '../../core/html.js';
import { Button } from '../atoms/Button.js';
import { Select } from '../atoms/Select.js';
import { Spinner } from '../atoms/Spinner.js';
import { Field } from '../molecules/Field.js';

/** @typedef {import('../../core/wizard.js').WizardRow} WizardRow */

/**
 * The wizard's second step: the branch of each marked repository, among the ones GitLab has (the default one marked), and
 * one choice for every repository that has that branch.
 * @param {{ rows: WizardRow[], loading: boolean, onChange: (rows: WizardRow[]) => void }} props
 */
export function BranchPicker({ rows, loading, onChange }) {
  const marked = rows.filter((row) => row.marcado);
  /** @param {string} repositorio @param {string} rama */
  const choose = (repositorio, rama) => onChange(rows.map((row) => (row.repositorio === repositorio ? { ...row, rama } : row)));
  /** Every marked repository that has `rama` takes it. @param {string} rama */
  const everywhere = (rama) => onChange(rows.map((row) => (row.marcado && row.ramas?.ramas.includes(rama) ? { ...row, rama } : row)));

  return html`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0">
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Las ramas salen de GitLab. Viene elegida development cuando el repositorio la tiene; si no, la que GitLab usa por omisión.</p>
    ${loading ? html`<${Spinner} label="Preguntando las ramas a GitLab" />` : null}
    ${marked.map((row, index) => {
      const id = `asistente-rama-${index}`;
      const options = (row.ramas?.ramas ?? []).map((rama) => ({
        value: rama,
        label: rama === row.ramas?.por_omision ? `${rama} (la de GitLab por omisión)` : rama,
      }));
      return html`<${Field} key=${row.repositorio} id=${id} label=${row.nombre} hint=${row.ramas ? `${row.ramas.ramas.length} ramas en GitLab` : 'Todavía sin ramas'}>
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${Select}
            id=${id}
            value=${row.rama}
            options=${row.ramas?.ramas.includes(row.rama) ? options : [{ value: '', label: 'Elija una rama' }, ...options]}
            onChange=${(/** @type {string} */ rama) => choose(row.repositorio, rama)}
            disabled=${!row.ramas}
            describedBy=${`${id}-hint`}
          />
          ${
            marked.length > 1 && row.rama
              ? html`<${Button} variant="ghost" size="sm" onClick=${() => everywhere(row.rama)}>Usar ${row.rama} en todos los que la tengan<//>`
              : null
          }
        </div>
      <//>`;
    })}
  </div>`;
}
