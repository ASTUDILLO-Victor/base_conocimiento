// @ts-check
import { PROFILE_LABELS, REVISION_LABELS, validateRepos, validateRevision } from '../../core/graphs.js';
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
 * @typedef {import('../../core/graphs.js').RevisionValues} RevisionValues
 * @typedef {import('../../core/types.js').GraphProfile} GraphProfile
 */

/**
 * What the builder graphs of a project: first when it looks at it (SC-2026-013: every few minutes, or only when
 * someone asks from the panel), then one block per repository of its card: whether it graphs it, the branch
 * (empty: the module's or the project's), the profile of exclusions, whose lines are shown as they are, and the
 * exclusions added to it, one per line. Saving replaces the project's configuration whole.
 * @param {{
 *   initial: RepoValues[],
 *   initialRevision: RevisionValues,
 *   interval: number,
 *   profiles: Record<GraphProfile, string[]>,
 *   busy: boolean,
 *   error: { title: string, detail?: string, problems?: string[], requestId?: string } | null,
 *   onSubmit: (values: { rows: RepoValues[], revision: RevisionValues }) => void,
 * }} props
 */
export function GraphRepoForm({ initial, initialRevision, interval, profiles, busy, error, onSubmit }) {
  const [rows, setRows] = useState(initial);
  const [revision, setRevision] = useState(initialRevision);
  const [errors, setErrors] = useState(/** @type {Record<number, RepoErrors>} */ ({}));
  const [revisionError, setRevisionError] = useState(/** @type {string | undefined} */ (undefined));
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
    const wrongRevision = validateRevision(revision);
    setRevisionError(wrongRevision);
    if (wrongRevision) {
      focusLater('grafo-revision-minutos');
      return;
    }
    const found = validateRepos(rows);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first === undefined) onSubmit({ rows, revision });
    else focusLater(`grafo-${first}-${found[Number(first)]?.rama ? 'rama' : 'excluir'}`);
  };
  const options = Object.entries(PROFILE_LABELS).map(([value, label]) => ({ value, label }));
  const modes = Object.entries(REVISION_LABELS).map(([value, label]) => ({ value, label }));

  return html`<form class="grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${submit} noValidate>
    ${error ? html`<${ErrorBanner} ...${error} />` : null}
    <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
      <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Cuándo se revisa</legend>
      <${Field}
        id="grafo-revision-modo"
        label="Revisión"
        hint="El constructor pregunta a GitLab si cambió algo y construye solo lo que cambió. Siempre puede pedirse «Actualizar» a mano."
      >
        <${Select}
          id="grafo-revision-modo"
          value=${revision.modo}
          options=${modes}
          onChange=${(/** @type {string} */ modo) => {
            setRevision((current) => ({ ...current, modo: /** @type {RevisionValues['modo']} */ (modo) }));
            setRevisionError(undefined);
          }}
          describedBy="grafo-revision-modo-hint"
        />
      <//>
      ${
        revision.modo === 'periodica'
          ? html`<${Field} id="grafo-revision-minutos" label="Cada cuántos minutos" hint=${`Vacío: los ${interval} min del constructor.`} error=${revisionError}>
              <${Input}
                id="grafo-revision-minutos"
                type="number"
                min="1"
                max="1440"
                value=${revision.minutos}
                placeholder=${String(interval)}
                onInput=${(/** @type {string} */ minutos) => {
                  setRevision((current) => ({ ...current, minutos }));
                  setRevisionError(undefined);
                }}
                invalid=${Boolean(revisionError)}
                describedBy=${`grafo-revision-minutos-hint${revisionError ? ' grafo-revision-minutos-error' : ''}`}
              />
            <//>`
          : html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">El constructor no lo mira por su cuenta: solo cuando alguien aprieta «Actualizar» o «Reconstruir de cero».</p>`
      }
    </fieldset>
    ${rows.map((row, index) => {
      const id = `grafo-${index}`;
      const lines = profiles[row.perfil] ?? [];
      return html`<fieldset key=${row.repositorio} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${repositoryLabel(row.repositorio)}</legend>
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
    <div class="group/actions flex flex-wrap items-center gap-2 justify-end group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} type="submit" busy=${busy}>Guardar<//>
    </div>
  </form>`;
}
