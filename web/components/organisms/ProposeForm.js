// @ts-check
import { html, useState } from '../../core/html.js';
import { changeLabel, MAX_REASON_PROPOSAL, MAX_TITLE, validateProposal } from '../../core/proposals.js';
import { useDraft } from '../../hooks/useDraft.js';
import { useFocusLater } from '../../hooks/useFocusLater.js';
import { useLeaveGuard } from '../../hooks/useLeaveGuard.js';
import { Button } from '../atoms/Button.js';
import { EntryRef } from '../atoms/EntryRef.js';
import { Input } from '../atoms/Input.js';
import { Select } from '../atoms/Select.js';
import { Textarea } from '../atoms/Textarea.js';
import { ErrorBanner } from '../molecules/ErrorBanner.js';
import { Field } from '../molecules/Field.js';
import { fieldValue } from './EntryFacts.js';
import { LEAVE } from './FieldsForm.js';

/**
 * @typedef {import('../../core/proposals.js').ProposalValues} ProposalValues
 * @typedef {import('../../core/proposals.js').ProposalTarget} ProposalTarget
 * @typedef {import('../../core/types.js').ModuleSummary} ModuleSummary
 * @typedef {keyof ProposalValues} ProposalField
 */

/** The order in which the form looks for the first field with a problem. */
const FIELDS = /** @type {ProposalField[]} */ (['tipo', 'nuevo_titulo', 'destino_modulo', 'contenido_propuesto', 'motivo']);

/** @param {ProposalField} name */
const controlId = (name) => `propuesta-${name.replaceAll('_', '-')}`;

/**
 * A proposal of a change on one entry, for another reviewer or administrator to approve: renaming it,
 * moving it to another module of its project, archiving it, deleting it, replacing its body or another
 * change described in words. The entry does not change until someone else approves it. What is typed
 * survives the end of the session under `draftKey`.
 * @param {{
 *   kinds: string[],
 *   initial: ProposalValues,
 *   target: ProposalTarget,
 *   state: unknown,
 *   incoming: string[],
 *   modules: ModuleSummary[] | undefined,
 *   draftKey: string,
 *   busy: boolean,
 *   error: { title: string, detail?: string, problems?: string[], requestId?: string } | null,
 *   serverFields?: Record<string, string>,
 *   onSubmit: (values: ProposalValues) => void,
 *   onCancel: () => void,
 * }} props
 */
export function ProposeForm({ kinds, initial, target, state, incoming, modules, draftKey, busy, error, serverFields = {}, onSubmit, onCancel }) {
  const [values, setValues] = useDraft(`${draftKey}:valores`, initial);
  const [problems, setProblems] = useState(/** @type {Partial<Record<ProposalField, string>>} */ ({}));
  const focusLater = useFocusLater();
  useLeaveGuard(JSON.stringify(values) !== JSON.stringify(initial), LEAVE);

  /** A body replacement starts from the current body. @param {ProposalField} name @param {string} value */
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
    details = html`<p class="kb-banner kb-banner--warn">
      Estado actual: ${fieldValue('estado', state)}. Al aprobarla queda archivada: sale de las búsquedas y las listas, y sigue en el vault y en el panel.
    </p>`;
  } else if (values.tipo === 'eliminar') {
    details = html`<p class="kb-banner kb-banner--warn">Al aprobarla, la entrada se borra del vault; si es un documento, también su archivo. El historial de git conserva los dos.</p>
      ${
        incoming.length
          ? html`<p class="kb-banner kb-banner--warn">
                ${incoming.length === 1 ? 'Una entrada enlaza' : `${incoming.length} entradas enlazan`} a esta: al eliminarla, sus enlaces quedan rotos. Archivarla la retira sin
                romperlos.
              </p>
              <p><span class="kb-refs">${incoming.map((id) => html`<span key=${id}><${EntryRef} id=${id} /></span>`)}</span></p>`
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
  } else if (values.tipo === 'otro') {
    details = html`<p class="kb-muted">Al aprobarla no cambia ninguna nota: el motivo dice qué hacer, y quien la aprueba hace el cambio en Obsidian.</p>`;
  }

  return html`<form class=${values.tipo === 'reemplazar_cuerpo' ? 'kb-card kb-form kb-form--wide' : 'kb-card kb-form'} onSubmit=${submit} noValidate>
    ${error ? html`<${ErrorBanner} ...${error} />` : null}
    <p class="kb-muted">La entrada no cambia hasta que otro revisor o administrador apruebe la propuesta.</p>
    <${Field} id=${controlId('tipo')} label="Tipo de cambio" error=${problem('tipo')}>
      <${Select}
        id=${controlId('tipo')}
        value=${values.tipo}
        onChange=${(/** @type {string} */ value) => change('tipo', value)}
        options=${[...(values.tipo ? [] : [{ value: '', label: 'Elija el cambio' }]), ...kinds.map((kind) => ({ value: kind, label: changeLabel(kind) }))]}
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
    <div class="kb-actions">
      <${Button} type="submit" busy=${busy}>Enviar la propuesta<//>
      <${Button} variant="secondary" disabled=${busy} onClick=${onCancel}>Cancelar<//>
    </div>
  </form>`;
}
