// @ts-check
import { html, useEffect, useState } from '../../core/html.js';
import { repositoryLabel, validateModule } from '../../core/projects.js';
import { useDraft } from '../../hooks/useDraft.js';
import { useFocusLater } from '../../hooks/useFocusLater.js';
import { Button } from '../atoms/Button.js';
import { Input } from '../atoms/Input.js';
import { Select } from '../atoms/Select.js';
import { Textarea } from '../atoms/Textarea.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';
import { Field } from '../molecules/Field.js';
import { SimilarEntries } from '../molecules/SimilarEntries.js';

/**
 * @typedef {import('../../core/projects.js').ModuleValues} ModuleValues
 * @typedef {import('../../core/projects.js').ModuleErrors} ModuleErrors
 */

const ORDER = /** @type {const} */ (['codigo', 'titulo', 'descripcion', 'repositorio', 'rama_principal']);
/** @type {Record<string, string>} */
const NO_ERRORS = {};

/**
 * The form of a new module of `project`: its code (the module's ID is MOD-<project>-<code>), its title
 * and what it does; in a project of several repositories, the one its code lives in, and its main branch.
 * If the server finds modules with a very similar title, they are listed to open one.
 * What is typed survives the end of the session under `draftKey`.
 * @param {{
 *   project: string,
 *   initial: ModuleValues,
 *   draftKey: string,
 *   busy: boolean,
 *   error: { title: string, detail?: string, problems?: string[], requestId?: string } | null,
 *   fieldErrors?: Record<string, string>,
 *   similar?: Array<{ id: string, titulo: string }>,
 *   maxBodyBytes?: number,
 *   repositories?: string[],
 *   onSubmit: (values: ModuleValues) => void,
 *   onCancel: () => void,
 * }} props
 */
export function ModuleForm({
  project,
  initial,
  draftKey,
  busy,
  error,
  fieldErrors = NO_ERRORS,
  similar = [],
  maxBodyBytes,
  repositories = [],
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useDraft(draftKey, initial);
  const [errors, setErrors] = useState(/** @type {ModuleErrors} */ ({}));
  const focusLater = useFocusLater();

  useEffect(() => {
    if (Object.keys(fieldErrors).length) setErrors((current) => ({ ...current, ...fieldErrors }));
  }, [fieldErrors]);

  /** @param {keyof ModuleValues} field @param {string} value */
  const change = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (busy) return;
    const found = validateModule(values, maxBodyBytes, repositories);
    setErrors(found);
    const first = ORDER.find((field) => found[field]);
    if (first) focusLater(`modulo-${first}`);
    else onSubmit(values);
  };

  /** @param {keyof ModuleValues} field @param {boolean} [hint] */
  const describedBy = (field, hint = false) =>
    [hint ? `modulo-${field}-hint` : '', errors[field] ? `modulo-${field}-error` : ''].filter(Boolean).join(' ') || undefined;

  return html`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${submit} noValidate>
    ${error ? html`<${ErrorBanner} ...${error} />` : null}
    <${SimilarEntries} label="Entradas parecidas" items=${similar} />
    <${Field}
      id="modulo-codigo"
      label="Código"
      hint=${`De 2 a 8 letras o números. El ID queda MOD-${project}-${values.codigo || 'CODIGO'} y no cambia después.`}
      error=${errors.codigo}
    >
      <${Input}
        id="modulo-codigo"
        value=${values.codigo}
        onInput=${(/** @type {string} */ value) => change('codigo', value.trim().toUpperCase())}
        placeholder="CXC"
        maxLength=${8}
        autocomplete="off"
        invalid=${Boolean(errors.codigo)}
        describedBy=${describedBy('codigo', true)}
        required
        autofocus
      />
    <//>
    <${Field} id="modulo-titulo" label="Título" error=${errors.titulo}>
      <${Input}
        id="modulo-titulo"
        value=${values.titulo}
        onInput=${(/** @type {string} */ value) => change('titulo', value)}
        placeholder="Cuentas por cobrar"
        maxLength=${120}
        autocomplete="off"
        invalid=${Boolean(errors.titulo)}
        describedBy=${describedBy('titulo')}
        required
      />
    <//>
    <${Field} id="modulo-descripcion" label="Descripción (opcional)" hint="Qué hace el módulo. En Markdown; se puede completar después." error=${errors.descripcion}>
      <${Textarea}
        id="modulo-descripcion"
        value=${values.descripcion}
        onInput=${(/** @type {string} */ value) => change('descripcion', value)}
        rows=${5}
        invalid=${Boolean(errors.descripcion)}
        describedBy=${describedBy('descripcion', true)}
      />
    <//>
    ${
      repositories.length > 1
        ? html`<${Field}
            id="modulo-repositorio"
            label="Repositorio (opcional)"
            hint="El repositorio donde vive el código del módulo. Un agente que trabaja en él encuentra este módulo."
            error=${errors.repositorio}
          >
            <${Select}
              id="modulo-repositorio"
              value=${values.repositorio}
              onChange=${(/** @type {string} */ value) => change('repositorio', value)}
              options=${[{ value: '', label: 'Ninguno en particular' }, ...repositories.map((value) => ({ value, label: repositoryLabel(value) }))]}
              invalid=${Boolean(errors.repositorio)}
              describedBy=${describedBy('repositorio', true)}
            />
          <//>`
        : null
    }
    <${Field}
      id="modulo-rama_principal"
      label="Rama principal (opcional)"
      hint="Donde se integra el código del módulo, como master o development; sin espacios."
      error=${errors.rama_principal}
    >
      <${Input}
        id="modulo-rama_principal"
        value=${values.rama_principal}
        onInput=${(/** @type {string} */ value) => change('rama_principal', value)}
        maxLength=${120}
        autocomplete="off"
        invalid=${Boolean(errors.rama_principal)}
        describedBy=${describedBy('rama_principal', true)}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} type="submit" busy=${busy}>Crear módulo<//>
      <${Button} variant="secondary" disabled=${busy} onClick=${onCancel}>Cancelar<//>
    </div>
  </form>`;
}
