// @ts-check
import { typeLabel } from '../../core/entries.js';
import { html, useEffect, useState } from '../../core/html.js';
import { MAX_TITLE, newEntryFields, similarMotives, STATES, typeNeeds, validateNewEntry, withType } from '../../core/new-entry.js';
import { useDraft } from '../../hooks/useDraft.js';
import { useFocusLater } from '../../hooks/useFocusLater.js';
import { useLeaveGuard } from '../../hooks/useLeaveGuard.js';
import { Button } from '../atoms/Button.js';
import { Checkbox } from '../atoms/Checkbox.js';
import { Input } from '../atoms/Input.js';
import { Select } from '../atoms/Select.js';
import { Textarea } from '../atoms/Textarea.js';
import { EntryPicker } from '../molecules/EntryPicker.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';
import { Field } from '../molecules/Field.js';
import { SimilarEntries } from '../molecules/SimilarEntries.js';
import { LEAVE } from './FieldsForm.js';

/**
 * @typedef {import('../../core/new-entry.js').NewEntryValues} NewEntryValues
 * @typedef {import('../../core/entries.js').EditableField} EditableField
 * @typedef {import('../../core/entries.js').FieldDraft} FieldDraft
 * @typedef {import('../../core/types.js').ProjectSummary} ProjectSummary
 * @typedef {import('../../core/types.js').ModuleSummary} ModuleSummary
 * @typedef {import('../../hooks/useEntrySearch.js').EntrySearch} EntrySearch
 */

/** @type {Record<string, string>} */
const NO_ERRORS = {};
/** No search: what the form uses when the page passes none. @type {EntrySearch} */
const NO_SEARCH = { query: '', results: undefined, busy: false, onQuery: () => {}, onSearch: () => {} };
const STATE_HINTS = {
  estado_cambio:
    'Lo que se sabe hoy: reportado (sin arreglo), en-analisis (en curso o sin probar), resuelto (con commit subido y pruebas: pide repositorio, rama y commits) o descartado. Verificada la marca una persona en la cola de verificación.',
  estado_decision: 'Propuesta (en discusión), aceptada, reemplazada por otra o rechazada.',
};

/** The id of the control of a part of the form; the fields of the type go under their own name. @param {string} name */
const controlId = (name) =>
  ['proyecto', 'tipo', 'titulo', 'modulo', 'opcion', 'estado', 'afecta', 'relacionados', 'parecida', 'distinta_porque'].includes(name)
    ? `entrada-${name}`
    : `entrada-campo-${name}`;

/**
 * A new entry of a project: its type, title, module, state, what it affects, the fields of its type
 * and the text of its sections. The server names it, checks it and publishes it; if it finds entries
 * with a very similar title, they are listed, and the entry can still be created. What it affects, what it relates to
 * and the option it adds are found with a search (`EntryPicker`, SC-2026-027), not typed. What is typed survives the
 * end of the session under `draftKey`.
 * @param {{
 *   initial: NewEntryValues,
 *   draftKey: string,
 *   projects: ProjectSummary[],
 *   modules: ModuleSummary[] | undefined,
 *   types: string[],
 *   sectionsOf: Record<string, string[]>,
 *   maxBodyBytes?: number,
 *   busy: boolean,
 *   error: { title: string, detail?: string, problems?: string[], requestId?: string, action?: { label: string, onClick: () => void } } | null,
 *   fieldErrors?: Record<string, string>,
 *   similar?: import('../../core/new-entry.js').SimilarCandidate[],
 *   search?: EntrySearch,
 *   onProjectChange: (code: string) => void,
 *   onSubmit: (values: NewEntryValues) => void,
 *   onCancel: () => void,
 * }} props
 */
export function EntryForm({
  initial,
  draftKey,
  projects,
  modules,
  types,
  sectionsOf,
  maxBodyBytes,
  busy,
  error,
  fieldErrors = NO_ERRORS,
  similar = [],
  search = NO_SEARCH,
  onProjectChange,
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useDraft(`${draftKey}:valores`, initial);
  const [section, setSection] = useDraft(`${draftKey}:seccion`, '');
  const [errors, setErrors] = useState(/** @type {Record<string, string | undefined>} */ ({}));
  // The three searches share one: the results show under the one being used.
  const [searching, setSearching] = useState('');
  const focusLater = useFocusLater();
  useLeaveGuard(JSON.stringify(values) !== JSON.stringify(initial), LEAVE);

  useEffect(() => {
    if (Object.keys(fieldErrors).length) setErrors((current) => ({ ...current, ...fieldErrors }));
  }, [fieldErrors]);

  const needs = typeNeeds(values.tipo);
  const fields = values.tipo ? newEntryFields(values.tipo) : [];
  const sections = sectionsOf[values.tipo] ?? [];
  const shownSection = sections.includes(section) ? section : (sections[0] ?? '');

  /** @param {string} name */
  const clear = (name) => setErrors((current) => (current[name] ? { ...current, [name]: undefined } : current));
  /** @template {keyof NewEntryValues} K @param {K} name @param {NewEntryValues[K]} value */
  const change = (name, value) => {
    setValues((current) => (name === 'tipo' ? withType(current, String(value)) : { ...current, [name]: value }));
    clear(name);
    if (name === 'proyecto') {
      setValues((current) => ({ ...current, modulo: '' }));
      onProjectChange(String(value));
    }
  };
  /** @param {string} name @param {FieldDraft} value */
  const changeField = (name, value) => {
    setValues((current) => ({ ...current, campos: { ...current.campos, [name]: value } }));
    clear(name);
  };

  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (busy) return;
    const found = validateNewEntry(values, { types, sections, maxBodyBytes, similar });
    setErrors(found);
    const order = [
      'parecida',
      'distinta_porque',
      'proyecto',
      'tipo',
      'titulo',
      'modulo',
      'opcion',
      'estado',
      'afecta',
      'relacionados',
      ...fields.map((field) => field.name),
    ];
    const first = order.find((name) => found[name]);
    if (first) focusLater(controlId(first));
    else if (found['secciones']) focusLater('entrada-seccion-contenido');
    else onSubmit(values);
  };

  /** @param {string} name @param {boolean} [hint] */
  const describedBy = (name, hint = false) =>
    [hint ? `${controlId(name)}-hint` : '', errors[name] ? `${controlId(name)}-error` : ''].filter(Boolean).join(' ') || undefined;

  /** @param {EditableField} field */
  const control = (field) => {
    const id = controlId(field.name);
    const draft = values.campos[field.name];
    if (field.kind === 'boolean') {
      return html`<${Checkbox} key=${field.name} id=${id} checked=${draft === true} onChange=${(/** @type {boolean} */ value) => changeField(field.name, value)} label=${field.label} />`;
    }
    const text = typeof draft === 'string' ? draft : '';
    const onInput = (/** @type {string} */ value) => changeField(field.name, value);
    const invalid = Boolean(errors[field.name]);
    let input;
    if (field.kind === 'choice') {
      const options = (field.options ?? []).map((value) => ({ value, label: value || '(sin valor)' }));
      input = html`<${Select} id=${id} value=${text} onChange=${onInput} options=${options} invalid=${invalid} describedBy=${describedBy(field.name)} />`;
    } else if (field.kind === 'list' || field.kind === 'longtext') {
      input = html`<${Textarea} id=${id} value=${text} onInput=${onInput} rows=${3} invalid=${invalid} describedBy=${describedBy(field.name, field.kind === 'list')} />`;
    } else {
      input = html`<${Input}
        id=${id}
        value=${text}
        onInput=${onInput}
        placeholder=${field.kind === 'date' ? 'AAAA-MM-DD' : undefined}
        autocomplete="off"
        invalid=${invalid}
        describedBy=${describedBy(field.name)}
      />`;
    }
    // Confidentiality and the subtype start with a value; the rest of the type's fields may stay empty.
    const label = field.value === undefined ? `${field.label} (opcional)` : field.label;
    return html`<${Field} key=${field.name} id=${id} label=${label} hint=${field.kind === 'list' ? 'Uno por línea.' : undefined} error=${errors[field.name]}>
      ${input}
    <//>`;
  };

  /**
   * The search of one of the three: what it found shows only under it. Within the project, and an option among options.
   * @param {'afecta' | 'relacionados' | 'opcion'} name @param {string[]} chosen @param {(id: string) => void} onPick
   */
  const picker = (name, chosen, onPick) => html`<${EntryPicker}
    id=${controlId(name)}
    query=${searching === name ? search.query : ''}
    results=${searching === name ? search.results : undefined}
    exclude=${chosen}
    busy=${searching === name && search.busy}
    placeholder="título o ID"
    invalid=${Boolean(errors[name])}
    describedBy=${describedBy(name, true)}
    onQuery=${(/** @type {string} */ text) => {
      setSearching(name);
      search.onQuery(text);
    }}
    onSearch=${() => search.onSearch({ ...(values.proyecto ? { project: values.proyecto } : {}), ...(name === 'opcion' ? { tipo: 'opcion' } : {}) })}
    onPick=${onPick}
  />`;

  /** @param {'afecta' | 'relacionados'} name @param {string} label @param {boolean} required */
  const links = (name, label, required) => {
    const chosen = values[name]
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    return html`<${Field} id=${controlId(name)} label=${required ? label : `${label} (opcional)`} hint="Búsquela por su título o su ID y elíjala." error=${errors[name]}>
      ${picker(name, chosen, (id) => change(name, [...chosen, id].join('\n')))}
      ${
        chosen.length
          ? html`<ul class="grid gap-1 p-0 list-none" aria-label=${label}>
              ${chosen.map(
                (id) => html`<li key=${id}>
                  <code>${id}</code>
                  <${Button} variant="ghost" size="sm" onClick=${() => change(name, chosen.filter((other) => other !== id).join('\n'))}>Quitar<//>
                </li>`,
              )}
            </ul>`
          : null
      }
    <//>`;
  };

  const moduleOptions = [
    {
      value: '',
      label: !values.proyecto
        ? 'Elija primero el proyecto'
        : !modules
          ? 'Cargando los módulos…'
          : needs.modulo === 'required'
            ? 'Elija el módulo'
            : 'Ninguno: es del proyecto',
    },
    ...(modules ?? []).map((module) => ({ value: module.id, label: `${module.codigo_modulo ?? module.id} · ${module.titulo}` })),
  ];
  const written = (/** @type {string} */ name) => Boolean(values.secciones[name]?.trim());

  return html`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${submit} noValidate>
    ${error ? html`<${ErrorBanner} ...${error} />` : null}
    <${SimilarEntries} label="Entradas parecidas" items=${similar} />
    ${
      similar.length || values.allow_similar
        ? html`<${Checkbox}
            id="entrada-parecidas"
            checked=${values.allow_similar}
            onChange=${(/** @type {boolean} */ checked) => change('allow_similar', checked)}
            label="Crearla aunque haya entradas parecidas"
          />`
        : null
    }
    ${
      values.allow_similar && similar.length
        ? html`<${Field} id="entrada-parecida" label="Cómo se relaciona con las parecidas" error=${errors['parecida']}>
            <${Select}
              id="entrada-parecida"
              value=${values.parecida ?? ''}
              onChange=${(/** @type {string} */ value) => change('parecida', value)}
              options=${[
                { value: '', label: 'Elija una' },
                ...similar.map((candidate) => ({
                  value: candidate.id,
                  label: `Se relaciona con ${candidate.id}${candidate.motivos?.length ? ` (${similarMotives(candidate.motivos)})` : ''}`,
                })),
                { value: 'distinta', label: 'Es distinta de todas' },
              ]}
              invalid=${Boolean(errors['parecida'])}
              describedBy=${describedBy('parecida')}
            />
          <//>`
        : null
    }
    ${
      values.allow_similar && values.parecida === 'distinta'
        ? html`<${Field} id="entrada-distinta_porque" label="Por qué no es la misma" hint="Queda en el historial de la entrada." error=${errors['distinta_porque']}>
            <${Textarea}
              id="entrada-distinta_porque"
              value=${values.distinta_porque ?? ''}
              onInput=${(/** @type {string} */ value) => change('distinta_porque', value)}
              rows=${2}
              invalid=${Boolean(errors['distinta_porque'])}
              describedBy=${describedBy('distinta_porque', true)}
            />
          <//>`
        : null
    }
    <${Field} id="entrada-proyecto" label="Proyecto" error=${errors['proyecto']}>
      <${Select}
        id="entrada-proyecto"
        value=${values.proyecto}
        onChange=${(/** @type {string} */ value) => change('proyecto', value)}
        options=${[{ value: '', label: 'Elija el proyecto' }, ...projects.map((project) => ({ value: project.codigo, label: `${project.codigo} · ${project.titulo}` }))]}
        invalid=${Boolean(errors['proyecto'])}
        describedBy=${describedBy('proyecto')}
      />
    <//>
    <${Field} id="entrada-tipo" label="Tipo" error=${errors['tipo']}>
      <${Select}
        id="entrada-tipo"
        value=${values.tipo}
        onChange=${(/** @type {string} */ value) => change('tipo', value)}
        options=${[...(values.tipo ? [] : [{ value: '', label: 'Elija el tipo' }]), ...types.map((type) => ({ value: type, label: typeLabel(type) }))]}
        invalid=${Boolean(errors['tipo'])}
        describedBy=${describedBy('tipo')}
      />
    <//>
    <${Field} id="entrada-titulo" label="Título" error=${errors['titulo']}>
      <${Input}
        id="entrada-titulo"
        value=${values.titulo}
        onInput=${(/** @type {string} */ value) => change('titulo', value)}
        maxLength=${MAX_TITLE}
        autocomplete="off"
        invalid=${Boolean(errors['titulo'])}
        describedBy=${describedBy('titulo')}
      />
    <//>
    ${
      values.tipo && needs.modulo !== 'none'
        ? html`<${Field} id="entrada-modulo" label=${needs.modulo === 'required' ? 'Módulo' : 'Módulo (opcional)'} error=${errors['modulo']}>
            <${Select}
              id="entrada-modulo"
              value=${values.modulo}
              onChange=${(/** @type {string} */ value) => change('modulo', value)}
              options=${moduleOptions}
              invalid=${Boolean(errors['modulo'])}
              describedBy=${describedBy('modulo')}
            />
          <//>`
        : null
    }
    ${
      needs.opcion
        ? html`<${Field} id="entrada-opcion" label="Opción" hint="La opción que se agrega: búsquela y elíjala; la nota toma su módulo." error=${errors['opcion']}>
            ${picker('opcion', values.opcion ? [values.opcion] : [], (id) => change('opcion', id))}
            ${
              values.opcion
                ? html`<p>Elegida: <code>${values.opcion}</code> <${Button} variant="ghost" size="sm" onClick=${() => change('opcion', '')}>Quitar<//></p>`
                : null
            }
          <//>`
        : null
    }
    ${
      needs.estado
        ? html`<${Field} id="entrada-estado" label="Estado" hint=${STATE_HINTS[needs.estado]} error=${errors['estado']}>
            <${Select}
              id="entrada-estado"
              value=${values.estado}
              onChange=${(/** @type {string} */ value) => change('estado', value)}
              options=${[{ value: '', label: 'Elija el estado' }, ...STATES[needs.estado].map((value) => ({ value, label: value }))]}
              invalid=${Boolean(errors['estado'])}
              describedBy=${describedBy('estado', true)}
            />
          <//>`
        : null
    }
    ${values.tipo ? links('afecta', 'Afecta', needs.afecta) : null} ${values.tipo ? links('relacionados', 'Relacionados', false) : null}
    ${fields.map(control)}
    ${
      sections.length
        ? html`<fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
            <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Secciones</legend>
            <${Field} id="entrada-seccion" label="Sección" hint="Las que quedan vacías se completan después.">
              <${Select}
                id="entrada-seccion"
                value=${shownSection}
                onChange=${setSection}
                options=${sections.map((name) => ({ value: name, label: written(name) ? `${name} (con texto)` : name }))}
                describedBy="entrada-seccion-hint"
              />
            <//>
            <${Field} id="entrada-seccion-contenido" label=${`Contenido de «${shownSection}»`} hint="En Markdown." error=${errors['secciones']}>
              <${Textarea}
                key=${shownSection}
                id="entrada-seccion-contenido"
                value=${values.secciones[shownSection] ?? ''}
                onInput=${(/** @type {string} */ value) => {
                  setValues((current) => ({ ...current, secciones: { ...current.secciones, [shownSection]: value } }));
                  clear('secciones');
                }}
                rows=${10}
                code
                invalid=${Boolean(errors['secciones'])}
                describedBy=${['entrada-seccion-contenido-hint', errors['secciones'] ? 'entrada-seccion-contenido-error' : ''].filter(Boolean).join(' ')}
              />
            <//>
          </fieldset>`
        : null
    }
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} type="submit" busy=${busy}>Crear la entrada<//>
      <${Button} variant="secondary" disabled=${busy} onClick=${onCancel}>Cancelar<//>
    </div>
  </form>`;
}
