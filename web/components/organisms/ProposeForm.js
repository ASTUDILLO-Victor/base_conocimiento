// @ts-check
import { html, useState } from '../../core/html.js';
import { changeLabel, COMPLIANCE_FLAGS, MAX_REASON_PROPOSAL, MAX_TITLE, operationRows, validateProposal } from '../../core/proposals.js';
import { useDraft } from '../../hooks/useDraft.js';
import { useFocusLater } from '../../hooks/useFocusLater.js';
import { useLeaveGuard } from '../../hooks/useLeaveGuard.js';
import { Button } from '../atoms/Button.js';
import { Checkbox } from '../atoms/Checkbox.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { Input } from '../atoms/Input.js';
import { Select } from '../atoms/Select.js';
import { Textarea } from '../atoms/Textarea.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';
import { Field } from '../molecules/Field.js';
import { FieldChanges } from '../molecules/FieldChanges.js';
import { fieldValue } from './EntryFacts.js';
import { LEAVE } from './FieldsForm.js';
import { ReplacementPicker } from './ReplacementPicker.js';

/**
 * @typedef {import('../../core/proposals.js').ProposalValues} ProposalValues
 * @typedef {import('../../core/proposals.js').ProposalTarget} ProposalTarget
 * @typedef {import('../../core/types.js').ModuleSummary} ModuleSummary
 * @typedef {import('../../core/types.js').SearchHit} SearchHit
 * @typedef {keyof ProposalValues} ProposalField
 * @typedef {{ query: string, results: SearchHit[] | undefined, busy: boolean, onQuery: (query: string) => void, onSearch: () => void }} ReplacementSearch
 *   The search for the entry that replaces a retired one, which the page runs.
 */

/** The order in which the form looks for the first field with a problem. */
const FIELDS = /** @type {ProposalField[]} */ ([
  'tipo',
  'nuevo_titulo',
  'destino_modulo',
  'contenido_propuesto',
  'operaciones',
  'reemplazada_por',
  'restringida',
  'motivo',
]);

/** @param {ProposalField} name */
const controlId = (name) => `propuesta-${name.replaceAll('_', '-')}`;

/** No search yet: what the form shows when the page passes none. @type {ReplacementSearch} */
const NO_SEARCH = { query: '', results: undefined, busy: false, onQuery: () => {}, onSearch: () => {} };

/**
 * A proposal of a change on one entry, for another reviewer or administrator to approve: renaming it, moving it to
 * another module of its project, retiring it (with the entry that replaces it, if there is one), reactivating it,
 * archiving it, restricting it, deleting it, replacing its body or changing its fields. Approving it applies it
 * (SC-2026-022); the entry does not change before. What is typed survives the end of the session under `draftKey`.
 * «Cambiar campos» is offered only with the changes typed in the fields form.
 * @param {{
 *   kinds: string[],
 *   initial: ProposalValues,
 *   target: ProposalTarget,
 *   state: unknown,
 *   incoming: string[],
 *   modules: ModuleSummary[] | undefined,
 *   replacement?: ReplacementSearch,
 *   draftKey: string,
 *   busy: boolean,
 *   error: { title: string, detail?: string, problems?: string[], requestId?: string } | null,
 *   serverFields?: Record<string, string>,
 *   onSubmit: (values: ProposalValues) => void,
 *   onCancel: () => void,
 * }} props
 */
export function ProposeForm({
  kinds,
  initial,
  target,
  state,
  incoming,
  modules,
  replacement = NO_SEARCH,
  draftKey,
  busy,
  error,
  serverFields = {},
  onSubmit,
  onCancel,
}) {
  const [draft, setValues] = useDraft(`${draftKey}:valores`, initial);
  // A draft kept by an earlier version of the panel lacks the fields added since: they start as `initial` has them.
  const values = { ...initial, ...draft };
  const [problems, setProblems] = useState(/** @type {Partial<Record<ProposalField, string>>} */ ({}));
  const focusLater = useFocusLater();
  useLeaveGuard(JSON.stringify(values) !== JSON.stringify(initial), LEAVE);

  /** A body replacement starts from the current body. @param {ProposalField} name @param {unknown} value */
  const change = (name, value) => {
    setValues((current) => ({
      ...current,
      [name]: value,
      ...(name === 'tipo' && value === 'reemplazar_cuerpo' && !current.contenido_propuesto ? { contenido_propuesto: target.body } : {}),
    }));
    setProblems((current) => (current[name] ? { ...current, [name]: undefined } : current));
  };
  const submit = (/** @type {Event} */ event) => {
    event.preventDefault();
    if (busy) return;
    const found = validateProposal(values, target);
    setProblems(found);
    const first = FIELDS.find((name) => found[name]);
    if (first) focusLater(controlId(first));
    else onSubmit(values);
  };

  /** @param {ProposalField} name */
  const problem = (name) => problems[name] ?? serverFields[name];
  /** @param {ProposalField} name @param {boolean} [hint] */
  const describedBy = (name, hint = false) =>
    [hint ? `${controlId(name)}-hint` : '', problem(name) ? `${controlId(name)}-error` : ''].filter(Boolean).join(' ') || undefined;

  const moduleOptions = [
    { value: '', label: modules ? 'Elija un módulo' : 'Cargando los módulos…' },
    ...(modules ?? [])
      .filter((module) => module.id !== target.module)
      .map((module) => ({ value: module.id, label: `${module.codigo_modulo ?? module.id} · ${module.titulo}` })),
  ];

  let details = null;
  if (values.tipo === 'renombrar') {
    details = html`<${Field} id=${controlId('nuevo_titulo')} label="Nuevo título" hint="El archivo conserva su nombre; el título actual queda como alias." error=${problem('nuevo_titulo')}>
      <${Input}
        id=${controlId('nuevo_titulo')}
        value=${values.nuevo_titulo}
        onInput=${(/** @type {string} */ value) => change('nuevo_titulo', value)}
        maxLength=${MAX_TITLE}
        autocomplete="off"
        invalid=${Boolean(problem('nuevo_titulo'))}
        describedBy=${describedBy('nuevo_titulo', true)}
      />
    <//>`;
  } else if (values.tipo === 'mover') {
    details = html`<${Field} id=${controlId('destino_modulo')} label="Módulo de destino" hint="Un módulo del mismo proyecto." error=${problem('destino_modulo')}>
      <${Select}
        id=${controlId('destino_modulo')}
        value=${values.destino_modulo}
        onChange=${(/** @type {string} */ value) => change('destino_modulo', value)}
        options=${moduleOptions}
        invalid=${Boolean(problem('destino_modulo'))}
        describedBy=${describedBy('destino_modulo', true)}
      />
    <//>`;
  } else if (values.tipo === 'archivar') {
    details = html`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
      Estado actual: ${fieldValue('estado', state)}. Al aprobarla queda archivada: sale de las búsquedas y las listas, y sigue en el vault y en el panel.
    </p>`;
  } else if (values.tipo === 'eliminar') {
    details = html`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">Al aprobarla, la entrada se borra del vault; si es un documento, también su archivo. El historial de git conserva los dos.</p>
      ${
        incoming.length
          ? html`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
                ${incoming.length === 1 ? 'Una entrada enlaza' : `${incoming.length} entradas enlazan`} a esta: al eliminarla, sus enlaces quedan rotos. Archivarla la retira sin
                romperlos.
              </p>
              <p><span class="flex flex-wrap gap-x-2 gap-y-1">${incoming.map((id) => html`<span key=${id}><${EntryRef} id=${id} /></span>`)}</span></p>`
          : null
      }`;
  } else if (values.tipo === 'reemplazar_cuerpo') {
    details = html`<${Field}
      id=${controlId('contenido_propuesto')}
      label="Contenido propuesto"
      hint="La nota entera en Markdown, con su título: al aprobarla reemplaza el contenido actual."
      error=${problem('contenido_propuesto')}
    >
      <${Textarea}
        id=${controlId('contenido_propuesto')}
        value=${values.contenido_propuesto}
        onInput=${(/** @type {string} */ value) => change('contenido_propuesto', value)}
        rows=${14}
        code
        invalid=${Boolean(problem('contenido_propuesto'))}
        describedBy=${describedBy('contenido_propuesto', true)}
      />
    <//>`;
  } else if (values.tipo === 'cambiar_campos') {
    details = html`<div class="group/stack grid gap-2.5 [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" id=${controlId('operaciones')} tabindex="-1">
      ${
        values.operaciones.length
          ? html`<${FieldChanges} rows=${operationRows(values.operaciones, target.frontmatter)} caption="Cambios de campos propuestos" />`
          : null
      }
      ${problem('operaciones') ? html`<p class="text-nota font-medium text-error animate-cae" id=${`${controlId('operaciones')}-error`}>${problem('operaciones')}</p>` : null}
      <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Al aprobarla se aplican estos cambios sobre la versión de la entrada de ese momento.</p>
    </div>`;
  } else if (values.tipo === 'retirar') {
    details = html`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
        Al aprobarla, la entrada pasa a obsoleta: sale de las búsquedas y de las listas, y quien la pida por su ID lee cuál la reemplaza. Sigue en el
        vault y en el historial, y una propuesta de reactivar la devuelve.
      </p>
      <${Field}
        id=${controlId('reemplazada_por')}
        label="Entrada que la reemplaza (opcional)"
        hint="Al aprobarla, esa entrada la nombra en «Reemplaza a»."
        error=${problem('reemplazada_por')}
      >
        <${ReplacementPicker}
          id=${controlId('reemplazada_por')}
          query=${replacement.query}
          results=${replacement.results}
          selected=${values.reemplazada_por}
          exclude=${target.id}
          busy=${replacement.busy}
          invalid=${Boolean(problem('reemplazada_por'))}
          describedBy=${describedBy('reemplazada_por', true)}
          onQuery=${replacement.onQuery}
          onSearch=${replacement.onSearch}
          onPick=${(/** @type {string} */ id) => change('reemplazada_por', id)}
        />
      <//>`;
  } else if (values.tipo === 'reactivar') {
    details = html`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue">
      Estado actual: ${fieldValue('estado', state)}. Al aprobarla vuelve a vigente: aparece otra vez en las búsquedas y las listas, y la entrada que la
      reemplazaba deja de nombrarla.
    </p>`;
  } else if (values.tipo === 'marcar_restringida') {
    details = html`<fieldset class="min-w-0 m-0 p-0 border-0 [&>legend]:mb-1 [&>legend]:p-0" aria-describedby=${describedBy('restringida')}>
      <legend>Confidencialidad y cumplimiento</legend>
      <${Checkbox}
        id=${controlId('restringida')}
        checked=${values.restringida}
        onChange=${(/** @type {boolean} */ checked) => change('restringida', checked)}
        label="Restringida: sus lecturas quedan en la auditoría y cada cambio necesita una propuesta"
      />
      <div class="grid gap-1 pl-5">
        ${COMPLIANCE_FLAGS.map(
          (flag) => html`<${Checkbox}
            key=${flag.name}
            id=${`propuesta-cumplimiento-${flag.name}`}
            checked=${values.cumplimiento.includes(flag.name)}
            onChange=${(/** @type {boolean} */ checked) =>
              change('cumplimiento', checked ? [...values.cumplimiento, flag.name] : values.cumplimiento.filter((name) => name !== flag.name))}
            label=${flag.label}
          />`,
        )}
      </div>
      ${problem('restringida') ? html`<p class="text-nota font-medium text-error animate-cae" id=${`${controlId('restringida')}-error`}>${problem('restringida')}</p>` : null}
    </fieldset>`;
  }
  // «Cambiar campos» needs the changes typed in the fields form: without them it is not offered.
  const offered = kinds.filter((kind) => kind !== 'cambiar_campos' || values.operaciones.length > 0 || values.tipo === 'cambiar_campos');

  return html`<form class=${values.tipo === 'reemplazar_cuerpo' ? 'grid gap-4 max-w-none p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]' : 'grid gap-4 max-w-3xl p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave @min-[34rem]:[&:not(:has(>_section))]:grid-cols-2 @min-[34rem]:[&:not(:has(>_section))]:items-start group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none @min-[34rem]:[&:not(:has(>_section))>:not([data-campo]:not([data-grupo],_:has(textarea,_[data-drop],_[data-editor])))]:[grid-column:span_2_/_span_2]'} onSubmit=${submit} noValidate>
    ${error ? html`<${ErrorBanner} ...${error} />` : null}
    <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">La entrada no cambia hasta que otro revisor o administrador apruebe la propuesta; al aprobarla, el cambio se aplica solo.</p>
    <${Field} id=${controlId('tipo')} label="Tipo de cambio" error=${problem('tipo')}>
      <${Select}
        id=${controlId('tipo')}
        value=${values.tipo}
        onChange=${(/** @type {string} */ value) => change('tipo', value)}
        options=${[...(values.tipo ? [] : [{ value: '', label: 'Elija el cambio' }]), ...offered.map((kind) => ({ value: kind, label: changeLabel(kind) }))]}
        invalid=${Boolean(problem('tipo'))}
        describedBy=${describedBy('tipo')}
      />
    <//>
    ${details}
    <${Field} id=${controlId('motivo')} label="Motivo" hint="Lo lee quien revisa la propuesta, y queda en ella." error=${problem('motivo')}>
      <${Textarea}
        id=${controlId('motivo')}
        value=${values.motivo}
        onInput=${(/** @type {string} */ value) => change('motivo', value)}
        rows=${3}
        maxLength=${MAX_REASON_PROPOSAL}
        invalid=${Boolean(problem('motivo'))}
        describedBy=${describedBy('motivo', true)}
      />
    <//>
    <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
      <${Button} type="submit" busy=${busy}>Enviar la propuesta<//>
      <${Button} variant="secondary" disabled=${busy} onClick=${onCancel}>Cancelar<//>
    </div>
  </form>`;
}
