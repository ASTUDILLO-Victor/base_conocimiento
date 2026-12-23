// @ts-check
import { html, useEffect, useState } from '../../core/html.js';
import { MAX_PROJECT_NAME, slugify, validateProject } from '../../core/projects.js';
import { useDraft } from '../../hooks/useDraft.js';
import { useFocusLater } from '../../hooks/useFocusLater.js';
import { Button } from '../atoms/Button.js';
import { Input } from '../atoms/Input.js';
import { Textarea } from '../atoms/Textarea.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';
import { Field } from '../molecules/Field.js';

/**
 * @typedef {import('../../core/projects.js').ProjectValues} ProjectValues
 * @typedef {import('../../core/projects.js').ProjectErrors} ProjectErrors
 */

const ORDER = /** @type {const} */ (['codigo', 'nombre', 'descripcion', 'slug', 'tecnologias', 'repositorios', 'rama_principal', 'familia']);
/** @type {Record<string, string>} */
const NO_ERRORS = {};

/**
 * The form of a new project: its code (which starts every ID of the project and cannot change), its
 * name and description, the folder of the vault, the technologies and the repositories that identify
 * it (an agent finds the project by the URL of its repository). What is typed survives the end of the
 * session under `draftKey`.
 * @param {{
 *   initial: ProjectValues,
 *   draftKey: string,
 *   busy: boolean,
 *   error: { title: string, detail?: string, problems?: string[], requestId?: string } | null,
 *   fieldErrors?: Record<string, string>,
 *   onSubmit: (values: ProjectValues) => void,
 *   onCancel: () => void,
 * }} props
 */
export function ProjectForm({ initial, draftKey, busy, error, fieldErrors = NO_ERRORS, onSubmit, onCancel }) {
  const [values, setValues] = useDraft(draftKey, initial);
  const [errors, setErrors] = useState(/** @type {ProjectErrors} */ ({}));
  const focusLater = useFocusLater();

  useEffect(() => {
    if (Object.keys(fieldErrors).length) setErrors((current) => ({ ...current, ...fieldErrors }));
  }, [fieldErrors]);

  /** @param {keyof ProjectValues} field @param {string} value */
  const change = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (busy) return;
    const found = validateProject(values);
    setErrors(found);
    const first = ORDER.find((field) => found[field]);
    if (first) focusLater(`proyecto-${first}`);
    else onSubmit(values);
  };

  /** @param {keyof ProjectValues} field @param {boolean} [hint] */
  const describedBy = (field, hint = false) =>
    [hint ? `proyecto-${field}-hint` : '', errors[field] ? `proyecto-${field}-error` : ''].filter(Boolean).join(' ') || undefined;
  /** @param {keyof ProjectValues} field */
  const onInput = (field) => (/** @type {string} */ value) => change(field, value);

  return html`<form class="grid gap-5 max-w-form p-6 border border-line rounded-card bg-surface" onSubmit=${submit} noValidate>
    ${error ? html`<${ErrorBanner} ...${error} />` : null}
    <${Field} id="proyecto-codigo" label="Código" hint="De 2 a 8 letras o números. Empieza cada ID del proyecto: no se puede cambiar después." error=${errors.codigo}>
      <${Input}
        id="proyecto-codigo"
        value=${values.codigo}
        onInput=${(/** @type {string} */ value) => change('codigo', value.trim().toUpperCase())}
        placeholder="ERP"
        maxLength=${8}
        autocomplete="off"
        invalid=${Boolean(errors.codigo)}
        describedBy=${describedBy('codigo', true)}
        required
        autofocus
      />
    <//>
    <${Field} id="proyecto-nombre" label="Nombre" error=${errors.nombre}>
      <${Input} id="proyecto-nombre" value=${values.nombre} onInput=${onInput('nombre')} maxLength=${MAX_PROJECT_NAME} autocomplete="off" invalid=${Boolean(errors.nombre)} describedBy=${describedBy('nombre')} required />
    <//>
    <${Field} id="proyecto-descripcion" label="Descripción" hint="Qué es y para qué sirve, en una o dos frases." error=${errors.descripcion}>
      <${Textarea}
        id="proyecto-descripcion"
        value=${values.descripcion}
        onInput=${onInput('descripcion')}
        rows=${3}
        maxLength=${2000}
        invalid=${Boolean(errors.descripcion)}
        describedBy=${describedBy('descripcion', true)}
        required
      />
    <//>
    <${Field}
      id="proyecto-slug"
      label="Carpeta en el vault (opcional)"
      hint=${`Bajo Proyectos/. Vacía, se usa «${slugify(values.nombre || 'nombre del proyecto')}».`}
      error=${errors.slug}
    >
      <${Input} id="proyecto-slug" value=${values.slug} onInput=${onInput('slug')} maxLength=${60} autocomplete="off" invalid=${Boolean(errors.slug)} describedBy=${describedBy('slug', true)} />
    <//>
    <${Field} id="proyecto-tecnologias" label="Tecnologías (opcional)" hint="Una por línea, como PHP 5.5." error=${errors.tecnologias}>
      <${Textarea}
        id="proyecto-tecnologias"
        value=${values.tecnologias}
        onInput=${onInput('tecnologias')}
        rows=${3}
        invalid=${Boolean(errors.tecnologias)}
        describedBy=${describedBy('tecnologias', true)}
      />
    <//>
    <${Field}
      id="proyecto-repositorios"
      label="Repositorios (opcional)"
      hint="Una dirección por línea. Un agente encuentra el proyecto por la URL de su repositorio."
      error=${errors.repositorios}
    >
      <${Textarea}
        id="proyecto-repositorios"
        value=${values.repositorios}
        onInput=${onInput('repositorios')}
        rows=${2}
        code
        invalid=${Boolean(errors.repositorios)}
        describedBy=${describedBy('repositorios', true)}
      />
    <//>
    <${Field}
      id="proyecto-rama_principal"
      label="Rama principal (opcional)"
      hint="Donde se integra el código, como master o development; sin espacios. Un módulo puede tener la suya."
      error=${errors.rama_principal}
    >
      <${Input}
        id="proyecto-rama_principal"
        value=${values.rama_principal}
        onInput=${onInput('rama_principal')}
        maxLength=${120}
        autocomplete="off"
        invalid=${Boolean(errors.rama_principal)}
        describedBy=${describedBy('rama_principal', true)}
      />
    <//>
    <${Field} id="proyecto-familia" label="Familia (opcional)" hint="Agrupa proyectos emparentados, como murano." error=${errors.familia}>
      <${Input}
        id="proyecto-familia"
        value=${values.familia}
        onInput=${onInput('familia')}
        maxLength=${60}
        autocomplete="off"
        invalid=${Boolean(errors.familia)}
        describedBy=${describedBy('familia', true)}
      />
    <//>
    <div class="items-center flex flex-wrap gap-2">
      <${Button} type="submit" busy=${busy}>Crear proyecto<//>
      <${Button} variant="secondary" disabled=${busy} onClick=${onCancel}>Cancelar<//>
    </div>
  </form>`;
}
