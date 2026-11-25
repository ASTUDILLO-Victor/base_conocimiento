// @ts-check
import { PROFILE_LABELS, validateRepos } from '../../core/graphs.js';
import { html, useState } from '../../core/html.js';
import { repositoryLabel } from '../../core/projects.js';
import { useFocusLater } from '../../hooks/useFocusLater.js';
import { Button } from '../atoms/Button.js';
import { Checkbox } from '../atoms/Checkbox.js';
import { Input } from '../atoms/Input.js';
import { Select } from '../atoms/Select.js';
import { Textarea } from '../atoms/Textarea.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';
import { Field } from '../molecules/Field.js';

/**
 * @typedef {import('../../core/graphs.js').RepoValues} RepoValues
 * @typedef {import('../../core/graphs.js').RepoErrors} RepoErrors
 * @typedef {import('../../core/types.js').GraphProfile} GraphProfile
 */

/**
 * What the builder graphs of a project, one block per repository of its card: whether it graphs it, the
 * branch (empty: the module's or the project's), the profile of exclusions, whose lines are shown as they
 * are, and the exclusions added to it, one per line. Saving replaces the project's configuration whole.
 * @param {{
 *   initial: RepoValues[],
 *   profiles: Record<GraphProfile, string[]>,
 *   busy: boolean,
 *   error: { title: string, detail?: string, problems?: string[], requestId?: string } | null,
 *   onSubmit: (rows: RepoValues[]) => void,
 * }} props
 */
export function GraphRepoForm({ initial, profiles, busy, error, onSubmit }) {
  const [rows, setRows] = useState(initial);
  const [errors, setErrors] = useState(/** @type {Record<number, RepoErrors>} */ ({}));
  const focusLater = useFocusLater();

  /** @param {number} index @param {Partial<RepoValues>} change */
  const edit = (index, change) => {
    setRows((current) => current.map((row, at) => (at === index ? { ...row, ...change } : row)));
    setErrors((current) => {
      if (!current[index]) return current;
      const { [index]: _cleared, ...rest } = current;
      return rest;
    });
  };
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (busy) return;
    const found = validateRepos(rows);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first === undefined) onSubmit(rows);
    else focusLater(`grafo-${first}-${found[Number(first)]?.rama ? 'rama' : 'excluir'}`);
  };
  const options = Object.entries(PROFILE_LABELS).map(([value, label]) => ({ value, label }));

  return html`<form class="kb-card kb-form kb-form--wide" onSubmit=${submit} noValidate>
    ${error ? html`<${ErrorBanner} ...${error} />` : null}
    ${rows.map((row, index) => {
      const id = `grafo-${index}`;
      const lines = profiles[row.perfil] ?? [];
      return html`<fieldset key=${row.repositorio} class="kb-field kb-fieldset">
        <legend class="kb-field__label">${repositoryLabel(row.repositorio)}</legend>
        <${Checkbox}
          id=${`${id}-activo`}
          checked=${row.activo}
          onChange=${(/** @type {boolean} */ activo) => edit(index, { activo })}
          label="Graficar este repositorio"
        />
        <${Field}
          id=${`${id}-rama`}
          label="Rama"
          hint=${`Vacía: ${row.rama_efectiva ?? 'la rama por omisión del repositorio'}.`}
          error=${errors[index]?.rama}
        >
          <${Input}
            id=${`${id}-rama`}
            value=${row.rama}
            placeholder=${row.rama_efectiva ?? ''}
            onInput=${(/** @type {string} */ rama) => edit(index, { rama })}
            invalid=${Boolean(errors[index]?.rama)}
            describedBy=${`${id}-rama-hint${errors[index]?.rama ? ` ${id}-rama-error` : ''}`}
          />
        <//>
        <${Field}
          id=${`${id}-perfil`}
          label="Perfil"
          hint=${lines.length ? `Deja fuera: ${lines.join(', ')}` : 'No deja fuera nada por sí solo: valen las exclusiones extra.'}
        >
          <${Select}
            id=${`${id}-perfil`}
            value=${row.perfil}
            options=${options}
            onChange=${(/** @type {string} */ perfil) => edit(index, { perfil: /** @type {GraphProfile} */ (perfil) })}
            describedBy=${`${id}-perfil-hint`}
          />
        <//>
        <${Field} id=${`${id}-excluir`} label="Exclusiones extra" hint="Una por línea, como en un .graphifyignore." error=${errors[index]?.excluir}>
          <${Textarea}
            id=${`${id}-excluir`}
            value=${row.excluir}
            rows=${3}
            code
            onInput=${(/** @type {string} */ excluir) => edit(index, { excluir })}
            invalid=${Boolean(errors[index]?.excluir)}
            describedBy=${`${id}-excluir-hint${errors[index]?.excluir ? ` ${id}-excluir-error` : ''}`}
          />
        <//>
      </fieldset>`;
    })}
    <div class="kb-actions kb-actions--end">
      <${Button} type="submit" busy=${busy}>Guardar<//>
    </div>
  </form>`;
}
