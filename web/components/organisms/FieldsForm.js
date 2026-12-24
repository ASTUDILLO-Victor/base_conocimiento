// @ts-check
import { addableLinks, fieldDraft, fieldLabel, fieldOperations, fieldProblems, linkAlias, linkedId, wikilinkTo } from '../../core/entries.js';
import { html, useState } from '../../core/html.js';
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

/**
 * @typedef {import('../../core/entries.js').EditableField} EditableField
 * @typedef {import('../../core/entries.js').FieldDraft} FieldDraft
 * @typedef {import('../../core/entries.js').EntryOperation} EntryOperation
 * @typedef {{ operaciones: EntryOperation[], motivo: string }} EntryChange
 * @typedef {import('../../hooks/useEntrySearch.js').EntrySearch} EntrySearch
 * @typedef {{ campo: string, destino: string }} NewRelation A relation added here, sent as `add_relation`.
 */

export const MAX_REASON = 500;
/** Asked before leaving a form with changes that were not saved. */
export const LEAVE = 'Hay cambios sin guardar: si sale ahora, se pierden. ¿Salir de todos modos?';
const HINTS = {
  list: 'Uno por línea.',
  links: 'Desmarque los enlaces que quiera quitar; para agregar uno, use «Agregar un enlace».',
};
/** No search: what the form uses when the page passes none. @type {EntrySearch} */
const NO_SEARCH = { query: '', results: undefined, busy: false, onQuery: () => {}, onSearch: () => {} };

/** @param {string} name */
const controlId = (name) => `campo-${name}`;

/**
 * The fields of a note, to change them: each with the control of its kind, an empty one removes the
 * field, and only what changed is sent (one `set_field` each). «Agregar un enlace» adds relations and people found
 * with a search (`EntryPicker`, SC-2026-027), never typing an ID. The
 * title, the ID and what the server fills are not here: they are not changed this way. What is typed
 * survives the end of the session under `draftKey`, which names the version of the note: a draft of
 * another version is not read, since it would undo what changed since.
 * @param {{
 *   fields: EditableField[],
 *   draftKey: string,
 *   entryId?: string,
 *   search?: EntrySearch,
 *   busy: boolean,
 *   error: { title: string, detail?: string, problems?: string[], requestId?: string, action?: { label: string, onClick: () => void } } | null,
 *   onSubmit: (change: EntryChange) => void,
 *   onCancel: () => void,
 * }} props
 */
export function FieldsForm({ fields, draftKey, entryId, search = NO_SEARCH, busy, error, onSubmit, onCancel }) {
  const [initial] = useState(() => /** @type {Record<string, FieldDraft>} */ (Object.fromEntries(fields.map((field) => [field.name, fieldDraft(field)]))));
  const [drafts, setDrafts] = useDraft(`${draftKey}:valores`, initial);
  const targets = addableLinks(fields);
  const [target, setTarget] = useDraft(`${draftKey}:enlace`, targets[0]?.name ?? 'afecta');
  const [relations, setRelations] = useDraft(`${draftKey}:relaciones`, /** @type {NewRelation[]} */ ([]));
  const [motivo, setMotivo] = useDraft(`${draftKey}:motivo`, '');
  const [problems, setProblems] = useState(/** @type {Record<string, string | undefined>} */ ({}));
  const focusLater = useFocusLater();
  useLeaveGuard(fieldOperations(fields, initial, drafts).length > 0 || relations.length > 0, LEAVE);
  const chosen = targets.find((option) => option.name === target) ?? targets[0];
  /** What the field chosen already links, so the search does not offer it again. */
  const linked = [
    ...(Array.isArray(drafts[target]) ? /** @type {string[]} */ (drafts[target]) : []).map((link) => linkedId(link) ?? link),
    ...relations.filter((added) => added.campo === target).map((added) => added.destino),
    ...(entryId ? [entryId] : []),
  ];

  /** @param {string} id */
  const pick = (id) => {
    if (!chosen) return;
    if (!chosen.people) {
      setRelations((current) => [...current, { campo: chosen.name, destino: id }]);
      return;
    }
    const link = wikilinkTo(id);
    setDrafts((current) => {
      const kept = Array.isArray(current[chosen.name]) ? /** @type {string[]} */ (current[chosen.name]) : [];
      return { ...current, [chosen.name]: chosen.single ? [link] : [...kept, link] };
    });
  };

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
    if (motivo.trim().length > MAX_REASON) found['motivo'] = `Escriba hasta ${MAX_REASON} caracteres.`;
    setProblems(found);
    const first = [...fields.map((field) => field.name), 'motivo'].find((name) => found[name]);
    if (first) {
      focusLater(controlId(first));
      return;
    }
    /** @type {EntryOperation[]} */
    const added = relations.map(({ campo, destino }) => ({ op: /** @type {const} */ ('add_relation'), campo, destino_id: destino }));
    onSubmit({ operaciones: [...fieldOperations(fields, initial, drafts), ...added], motivo: motivo.trim() });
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
    if (field.kind === 'links' || field.kind === 'link') {
      const kept = /** @type {string[]} */ (draft);
      const before = /** @type {string[]} */ (initial[field.name]);
      // What it had and what «Agregar un enlace» put in it; a single link shows the one it has now first.
      const all = field.kind === 'link' ? [...new Set([...kept, ...before])] : [...new Set([...before, ...kept])];
      return html`<fieldset key=${field.name} class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo aria-describedby=${`${id}-hint`}>
        <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">${field.label}</legend>
        ${
          all.length
            ? html`<div class="grid gap-1 pl-0">
                ${all.map(
                  (link, index) => html`<${Checkbox}
                    key=${link}
                    id=${index ? `${id}-${index}` : id}
                    checked=${kept.includes(link)}
                    onChange=${(/** @type {boolean} */ keep) =>
                      change(field.name, field.kind === 'link' ? (keep ? [link] : []) : all.filter((other) => (other === link ? keep : kept.includes(other))))}
                    label=${html`<code>${linkedId(link) ?? link}</code>${linkAlias(link) ? ` ${linkAlias(link)}` : ''}`}
                  />`,
                )}
              </div>`
            : html`<p class="wrap-anywhere text-nota text-tenue">${field.kind === 'link' && field.value === 'desconocido' ? 'Desconocido.' : 'Sin enlaces.'}</p>`
        }
        <p id=${`${id}-hint`} class="wrap-anywhere text-nota text-tenue">${HINTS.links}</p>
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

  return html`<form class="grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]" onSubmit=${submit} noValidate>
    ${error ? html`<${ErrorBanner} ...${error} />` : null}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">
      Un campo vacío se quita de la nota. Renombrar la entrada, moverla a otro módulo o archivarla se hace con «Proponer un cambio»: lo aprueba otro revisor o administrador.
    </p>
    ${fields.map(control)}
    <fieldset class="grid content-start gap-1 min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" data-campo data-grupo>
      <legend class="text-nota font-semibold group-[&]/progress:[grid-column:1_/_-1]">Agregar un enlace</legend>
      <div class="group/filters grid items-start gap-3 p-3.5 [grid-template-columns:repeat(auto-fill,_minmax(min(10.5rem,_100%),_1fr))] [&>button]:self-end [&>label]:self-end [&>button]:min-h-8.5 [&>label]:min-h-8.5">
        <${Field} id="enlace-campo" label="Campo">
          <${Select}
            id="enlace-campo"
            value=${target}
            onChange=${(/** @type {string} */ name) => {
              setTarget(name);
              search.onQuery('');
            }}
            options=${targets.map((option) => ({ value: option.name, label: option.label }))}
          />
        <//>
        <${Field} id=${controlId('enlace')} label=${chosen?.people ? 'Buscar a la persona' : 'Buscar la entrada'}>
          <${EntryPicker}
            id=${controlId('enlace')}
            query=${search.query}
            results=${search.results}
            exclude=${linked}
            busy=${search.busy}
            placeholder=${chosen?.people ? 'nombre o usuario' : 'título o ID'}
            notFound=${chosen?.people ? 'La búsqueda no encontró personas con ese nombre.' : undefined}
            onQuery=${search.onQuery}
            onSearch=${() => search.onSearch(chosen?.people ? { tipo: 'usuario' } : {})}
            onPick=${pick}
          />
        <//>
      </div>
      ${
        relations.length
          ? html`<ul class="grid gap-1 p-0 list-none" aria-label="Relaciones que se agregan">
              ${relations.map(
                (added, index) => html`<li key=${`${added.campo}:${added.destino}`}>
                  ${fieldLabel(added.campo)}: <code>${added.destino}</code>
                  <${Button} variant="ghost" size="sm" onClick=${() => setRelations((current) => current.filter((_, other) => other !== index))}>Quitar<//>
                </li>`,
              )}
            </ul>`
          : null
      }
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
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} type="submit" busy=${busy}>Guardar cambios<//>
      <${Button} variant="secondary" disabled=${busy} onClick=${onCancel}>Cancelar<//>
    </div>
  </form>`;
}
