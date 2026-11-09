// @ts-check
import { ENTRY_ID, fieldDraft, fieldLabel, fieldOperations, fieldProblems, linkAlias, linkedId, RELATIONS } from '../../core/entries.js';
import { html, useState } from '../../core/html.js';
import { useDraft } from '../../hooks/useDraft.js';
import { useFocusLater } from '../../hooks/useFocusLater.js';
import { useLeaveGuard } from '../../hooks/useLeaveGuard.js';
import { Button } from '../atoms/Button.js';
import { Checkbox } from '../atoms/Checkbox.js';
import { Input } from '../atoms/Input.js';
import { Select } from '../atoms/Select.js';
import { Textarea } from '../atoms/Textarea.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';
import { Field } from '../molecules/Field.js';

/**
 * @typedef {import('../../core/entries.js').EditableField} EditableField
 * @typedef {import('../../core/entries.js').FieldDraft} FieldDraft
 * @typedef {import('../../core/entries.js').EntryOperation} EntryOperation
 * @typedef {{ operaciones: EntryOperation[], motivo: string }} EntryChange
 */

export const MAX_REASON = 500;
/** Asked before leaving a form with changes that were not saved. */
export const LEAVE = 'Hay cambios sin guardar: si sale ahora, se pierden. ¿Salir de todos modos?';
const RELATION_OPTIONS = RELATIONS.map((value) => ({ value, label: fieldLabel(value) }));
const HINTS = {
  list: 'Uno por línea.',
  links: 'Desmarque los enlaces que quiera quitar.',
};

/** @param {string} name */
const controlId = (name) => `campo-${name}`;

/**
 * The fields of a note, to change them: each with the control of its kind, an empty one removes the
 * field, and only what changed is sent (one `set_field` each). It can also add a relation by ID. The
 * title, the ID and what the server fills are not here: they are not changed this way. What is typed
 * survives the end of the session under `draftKey`, which names the version of the note: a draft of
 * another version is not read, since it would undo what changed since.
 * @param {{
 *   fields: EditableField[],
 *   draftKey: string,
 *   busy: boolean,
 *   error: { title: string, detail?: string, problems?: string[], requestId?: string, action?: { label: string, onClick: () => void } } | null,
 *   onSubmit: (change: EntryChange) => void,
 *   onCancel: () => void,
 * }} props
 */
export function FieldsForm({ fields, draftKey, busy, error, onSubmit, onCancel }) {
  const [initial] = useState(() => /** @type {Record<string, FieldDraft>} */ (Object.fromEntries(fields.map((field) => [field.name, fieldDraft(field)]))));
  const [drafts, setDrafts] = useDraft(`${draftKey}:valores`, initial);
  const [relation, setRelation] = useDraft(`${draftKey}:relacion`, { campo: RELATIONS[0] ?? 'afecta', destino: '' });
  const [motivo, setMotivo] = useDraft(`${draftKey}:motivo`, '');
  const [problems, setProblems] = useState(/** @type {Record<string, string | undefined>} */ ({}));
  const focusLater = useFocusLater();
  useLeaveGuard(fieldOperations(fields, initial, drafts).length > 0 || relation.destino.trim() !== '', LEAVE);

  /** @param {string} name @param {FieldDraft} value */
  const change = (name, value) => {
    setDrafts((current) => ({ ...current, [name]: value }));
    setProblems((current) => (current[name] ? { ...current, [name]: undefined } : current));
  };

  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (busy) return;
    /** @type {Record<string, string | undefined>} */
    const found = fieldProblems(fields, drafts);
    const destino = relation.destino.trim();
    if (destino && !ENTRY_ID.test(destino)) found['relacion'] = 'Escriba el ID de una entrada, como MOD-ERP-CXC.';
    if (motivo.trim().length > MAX_REASON) found['motivo'] = `Escriba hasta ${MAX_REASON} caracteres.`;
    setProblems(found);
    const first = [...fields.map((field) => field.name), 'relacion', 'motivo'].find((name) => found[name]);
    if (first) {
      focusLater(controlId(first));
      return;
    }
    /** @type {EntryOperation[]} */
    const relations = destino ? [{ op: 'add_relation', campo: relation.campo, destino_id: destino }] : [];
    onSubmit({ operaciones: [...fieldOperations(fields, initial, drafts), ...relations], motivo: motivo.trim() });
  };

  /** @param {string} name @param {boolean} [hint] */
  const describedBy = (name, hint = false) =>
    [hint ? `${controlId(name)}-hint` : '', problems[name] ? `${controlId(name)}-error` : ''].filter(Boolean).join(' ') || undefined;

  /** @param {EditableField} field */
  const control = (field) => {
    const id = controlId(field.name);
    const draft = drafts[field.name];
    const invalid = Boolean(problems[field.name]);
    if (field.kind === 'boolean') {
      return html`<${Checkbox} key=${field.name} id=${id} checked=${draft === true} onChange=${(/** @type {boolean} */ value) => change(field.name, value)} label=${field.label} />`;
    }
    if (field.kind === 'links') {
      const all = /** @type {string[]} */ (initial[field.name]);
      const kept = /** @type {string[]} */ (draft);
      return html`<fieldset key=${field.name} class="kb-field kb-fieldset" aria-describedby=${`${id}-hint`}>
        <legend class="kb-field__label">${field.label}</legend>
        ${
          all.length
            ? html`<div class="kb-checks kb-checks--flat">
                ${all.map(
                  (link, index) => html`<${Checkbox}
                    key=${link}
                    id=${index ? `${id}-${index}` : id}
                    checked=${kept.includes(link)}
                    onChange=${(/** @type {boolean} */ keep) =>
                      change(
                        field.name,
                        all.filter((other) => (other === link ? keep : kept.includes(other))),
                      )}
                    label=${html`<code>${linkedId(link) ?? link}</code>${linkAlias(link) ? ` ${linkAlias(link)}` : ''}`}
                  />`,
                )}
              </div>`
            : html`<p class="kb-field__hint">Sin enlaces.</p>`
        }
        <p id=${`${id}-hint`} class="kb-field__hint">${HINTS.links}${RELATIONS.includes(field.name) ? ' Para agregar uno, use «Agregar una relación».' : ''}</p>
      </fieldset>`;
    }
    const text = /** @type {string} */ (draft);
    const onInput = (/** @type {string} */ value) => change(field.name, value);
    let input;
    if (field.kind === 'choice') {
      const options = (field.options ?? []).map((value) => ({ value, label: value || '(sin valor)' }));
      input = html`<${Select} id=${id} value=${text} onChange=${onInput} options=${options} invalid=${invalid} describedBy=${describedBy(field.name)} />`;
    } else if (field.kind === 'longtext' || field.kind === 'list') {
      input = html`<${Textarea}
        id=${id}
        value=${text}
        onInput=${onInput}
        rows=${field.kind === 'list' ? 3 : 4}
        invalid=${invalid}
        describedBy=${describedBy(field.name, field.kind === 'list')}
      />`;
    } else {
      // Numbers and days go in text fields: a number or date input gives '' for what it cannot read yet,
      // which would remove the field instead of showing what is wrong.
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
    return html`<${Field} key=${field.name} id=${id} label=${field.label} hint=${field.kind === 'list' ? HINTS.list : undefined} error=${problems[field.name]}>
      ${input}
    <//>`;
  };

  return html`<form class="kb-card kb-form" onSubmit=${submit} noValidate>
    ${error ? html`<${ErrorBanner} ...${error} />` : null}
    <p class="kb-muted">
      Un campo vacío se quita de la nota. Renombrar la entrada, moverla a otro módulo o archivarla se hace con «Proponer un cambio»: lo aprueba otro revisor o administrador.
    </p>
    ${fields.map(control)}
    <fieldset class="kb-field kb-fieldset">
      <legend class="kb-field__label">Agregar una relación</legend>
      <div class="kb-filters">
        <${Field} id="relacion-campo" label="Relación">
          <${Select} id="relacion-campo" value=${relation.campo} onChange=${(/** @type {string} */ campo) => setRelation({ ...relation, campo })} options=${RELATION_OPTIONS} />
        <//>
        <${Field} id=${controlId('relacion')} label="ID de la entrada" error=${problems['relacion']}>
          <${Input}
            id=${controlId('relacion')}
            value=${relation.destino}
            onInput=${(/** @type {string} */ destino) => {
              setRelation({ ...relation, destino });
              setProblems((current) => ({ ...current, relacion: undefined }));
            }}
            placeholder="MOD-ERP-CXC"
            autocomplete="off"
            maxLength=${90}
            invalid=${Boolean(problems['relacion'])}
            describedBy=${describedBy('relacion')}
          />
        <//>
      </div>
    </fieldset>
    <${Field} id=${controlId('motivo')} label="Motivo (opcional)" hint="Queda en el historial, con el cambio." error=${problems['motivo']}>
      <${Input}
        id=${controlId('motivo')}
        value=${motivo}
        onInput=${(/** @type {string} */ value) => {
          setMotivo(value);
          setProblems((current) => ({ ...current, motivo: undefined }));
        }}
        maxLength=${MAX_REASON}
        autocomplete="off"
        invalid=${Boolean(problems['motivo'])}
        describedBy=${describedBy('motivo', true)}
      />
    <//>
    <div class="kb-actions">
      <${Button} type="submit" busy=${busy}>Guardar cambios<//>
      <${Button} variant="secondary" disabled=${busy} onClick=${onCancel}>Cancelar<//>
    </div>
  </form>`;
}
