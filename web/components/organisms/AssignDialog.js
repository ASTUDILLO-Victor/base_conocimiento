// @ts-check
import { api } from '../../core/api.js';
import { html, useState } from '../../core/html.js';
import { useAction } from '../../hooks/useAction.js';
import { useApi } from '../../hooks/useApi.js';
import { showToast } from '../../hooks/useToast.js';
import { Select } from '../atoms/Select.js';
import { Textarea } from '../atoms/Textarea.js';
import { ConfirmDialog } from '../molecules/ConfirmDialog.js';
import { Field } from '../molecules/Field.js';

/**
 * @typedef {{ ids: string[], project: string, kind: 'revision' | 'autor', title: string }} AssignTarget What to reassign:
 * the elements, their project and whom they may go to (its reviewers, or anyone of the project for what stalled).
 */

/**
 * Reassigning elements of the queues or of Salud (SC-2026-052): to whom, among those the server offers for the project,
 * and why. The new assignee hears it; the audit trail keeps who and why.
 * @param {{ target: AssignTarget | null, onDone: () => void, onCancel: () => void }} props
 */
export function AssignDialog({ target, onDone, onCancel }) {
  /** @type {import('../../hooks/useApi.js').ApiState<Array<{ user: string, name: string }>>} */
  const people = useApi(target ? `/queue/assignees?project=${encodeURIComponent(target.project)}&para=${target.kind}` : null);
  const [person, setPerson] = useState('');
  const [reason, setReason] = useState('');
  const [problem, setProblem] = useState('');
  const assign = useAction(async () => {
    if (!target) return;
    if (!person) {
      setProblem('Elija a quién se lo asigna.');
      return;
    }
    if (reason.trim().length < 5) {
      setProblem('Diga por qué, en al menos 5 caracteres.');
      return;
    }
    await api.post('/queue/assign', { ids: target.ids, a: person, motivo: reason.trim() });
    showToast({ kind: 'ok', title: 'Reasignado', detail: `${person} lo ve en «Mi día» y en sus avisos.` });
    setPerson('');
    setReason('');
    setProblem('');
    onDone();
  });
  const options = [
    { value: '', label: people.loading ? 'Cargando…' : 'Elija a una persona' },
    ...(people.data ?? []).map((one) => ({ value: one.user, label: `${one.name} (${one.user})` })),
  ];
  return html`<${ConfirmDialog}
    id="reasignar"
    open=${target !== null}
    title=${target ? `Reasignar ${target.title}` : ''}
    description="Elija a quién se lo asigna y por qué: el plazo sigue siendo el mismo."
    confirmLabel="Reasignar"
    busy=${assign.busy}
    onConfirm=${() => assign.run()}
    onCancel=${onCancel}
  >
    <${Field} id="reasignar-a" label="A quién" error=${problem && !person ? problem : undefined}>
      <${Select} id="reasignar-a" value=${person} onChange=${(/** @type {string} */ value) => {
        setPerson(value);
        setProblem('');
      }} options=${options} />
    <//>
    <${Field} id="reasignar-motivo" label="Motivo" error=${problem && person ? problem : undefined}>
      <${Textarea} id="reasignar-motivo" value=${reason} onInput=${(/** @type {string} */ value) => {
        setReason(value);
        setProblem('');
      }} rows=${3} maxLength=${500} required />
    <//>
  <//>`;
}
