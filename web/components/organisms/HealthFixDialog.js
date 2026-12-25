// @ts-check
import { api } from '../../core/api.js';
import { html, useEffect, useState } from '../../core/html.js';
import { useAction } from '../../hooks/useAction.js';
import { useApi } from '../../hooks/useApi.js';
import { Input } from '../atoms/Input.js';
import { Select } from '../atoms/Select.js';
import { Textarea } from '../atoms/Textarea.js';
import { ConfirmDialog } from '../molecules/ConfirmDialog.js';
import { Field } from '../molecules/Field.js';

/**
 * @typedef {Extract<import('../../core/health.js').HealthAction, { kind: 'enlace' | 'campo' | 'evidencia' | 'devolver' | 'descartar' }>} HealthFix
 * @typedef {{ id: string, version: string, frontmatter: Record<string, unknown> }} EntryView
 * @typedef {{ enlace: string, sugerencias: Array<{ id: string, titulo: string, tipo: string }> }} LinkSuggestions
 */

/** Where the repairs of Salud are sent (the same as `REPAIRS` of the page). */
const REPAIRS = '/health/repairs';
/** An ID of the base, as the server takes it. */
const ENTRY_ID = /^[A-Z]{3}-[A-Za-z0-9][A-Za-z0-9._-]{1,86}$/;
/** What a reason of a verdict takes (VERDICT_NOTE in the server). */
const MIN_NOTE = 20;

/** The lines of a text, without blanks. @param {string} text */
function lines(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

/** A frontmatter value as the form shows it: a list one per line. @param {unknown} value */
function shown(value) {
  if (Array.isArray(value)) return value.map(String).join('\n');
  return value === undefined || value === null ? '' : String(value);
}

/**
 * What the dialog sends for a fix (SC-2026-044): a repair of Salud, or an edit of the entry with the rules of any edit.
 * Returns the method, the address and the body, or the problem that stops it before sending.
 * @param {HealthFix} fix
 * @param {{ text: string, choice: string, repository: string, branch: string, commits: string }} values
 * @param {EntryView | undefined} entry
 * @returns {{ problem: string } | { method: 'post' | 'patch', path: string, body: Record<string, unknown> }}
 */
export function fixRequest(fix, values, entry) {
  if (fix.kind === 'enlace') {
    const destino = (values.choice || values.text).trim();
    if (!ENTRY_ID.test(destino)) return { problem: 'Elija una entrada sugerida, o escriba el ID de otra.' };
    return { method: 'post', path: REPAIRS, body: { tipo: 'enlace_roto', id: fix.id, enlace: fix.enlace, accion: 'reemplazar', destino } };
  }
  if (fix.kind === 'campo') {
    const list = Array.isArray(entry?.frontmatter[fix.campo]);
    const valor = list ? lines(values.text) : values.text.trim() || null;
    return { method: 'post', path: REPAIRS, body: { tipo: 'campo_invalido', id: fix.id, campo: fix.campo, valor } };
  }
  if (!entry) return { problem: 'Espere a que cargue la entrada.' };
  const base = { expected_version: entry.version };
  if (fix.kind === 'evidencia') {
    const commits = lines(values.commits);
    if (!values.repository.trim() || !values.branch.trim() || !commits.length) return { problem: 'Indique el repositorio, la rama y al menos un commit.' };
    return {
      method: 'patch',
      path: `/entries/${fix.id}`,
      body: {
        ...base,
        operaciones: [
          { op: 'set_field', campo: 'repositorio', valor: values.repository.trim() },
          { op: 'set_field', campo: 'rama', valor: values.branch.trim() },
          { op: 'set_field', campo: 'commits', valor: commits },
        ],
        motivo: 'Evidencia completada desde Salud',
      },
    };
  }
  const reason = values.text.trim();
  if (fix.kind === 'devolver') {
    if (reason.length < MIN_NOTE) return { problem: `Diga qué falta, en al menos ${MIN_NOTE} caracteres.` };
    return { method: 'patch', path: `/entries/${fix.id}`, body: { ...base, operaciones: [{ op: 'set_verdict', veredicto: 'devuelta', nota: reason }] } };
  }
  if (reason.length < 5) return { problem: 'Diga por qué se descarta, en al menos 5 caracteres.' };
  return {
    method: 'patch',
    path: `/entries/${fix.id}`,
    body: { ...base, operaciones: [{ op: 'set_field', campo: 'estado_cambio', valor: 'descartado' }], motivo: reason },
  };
}

/** The title, the description and the button of each fix. @param {HealthFix} fix */
function wording(fix) {
  switch (fix.kind) {
    case 'enlace':
      return {
        title: `El enlace [[${fix.enlace}]] de ${fix.id}`,
        description: 'Elija a qué entrada lleva: la nota se corrige sin abrirla, en un commit a su nombre.',
        confirm: 'Apuntar el enlace',
      };
    case 'campo':
      return {
        title: `${fix.campo} de ${fix.id}`,
        description: 'Corrija solo este campo: se guarda si la nota cumple entonces las reglas de cualquier escritura. Vacío, el campo se quita.',
        confirm: 'Guardar el campo',
      };
    case 'evidencia':
      return {
        title: `La evidencia de ${fix.id}`,
        description: 'El repositorio, la rama y los commits que contienen el cambio. Queda a su nombre en el historial.',
        confirm: 'Guardar la evidencia',
      };
    case 'devolver':
      return {
        title: `Devolver ${fix.id} a su autor`,
        description: 'Sale de la cola hasta que su autor la actualice; el motivo le llega en sus avisos.',
        confirm: 'Devolver',
      };
    default:
      return { title: `Descartar ${fix.id}`, description: 'El cambio queda descartado con su motivo, que va al historial.', confirm: 'Descartar' };
  }
}

/**
 * Fixing a finding of Salud in the page (SC-2026-044): pointing a broken link at another entry, one field that breaks
 * the rules, the evidence of a change resolved without it, returning a change to its author with the reason ready to
 * edit, or discarding a stalled change. What it writes leaves its commit and its line of audit.
 * @param {{ fix: HealthFix | null, onDone: (detail: string) => void, onCancel: () => void }} props
 */
export function HealthFixDialog({ fix, onDone, onCancel }) {
  const needsEntry = fix !== null && fix.kind !== 'enlace';
  /** @type {import('../../hooks/useApi.js').ApiState<EntryView>} */
  const entry = useApi(needsEntry && fix ? `/entries/${fix.id}` : null);
  /** @type {import('../../hooks/useApi.js').ApiState<LinkSuggestions>} */
  const suggestions = useApi(fix?.kind === 'enlace' ? `/health/links?${new URLSearchParams({ id: fix.id, enlace: fix.enlace })}` : null);
  const [values, setValues] = useState({ text: '', choice: '', repository: '', branch: '', commits: '' });
  const [problem, setProblem] = useState('');
  // What the form starts with: the reason written for it, or what the entry has now.
  useEffect(() => {
    const frontmatter = entry.data?.frontmatter ?? {};
    setProblem('');
    setValues({
      text: fix?.kind === 'devolver' ? fix.motivo : fix?.kind === 'campo' ? shown(frontmatter[fix.campo]) : '',
      choice: '',
      repository: shown(frontmatter['repositorio']),
      branch: shown(frontmatter['rama']),
      commits: shown(frontmatter['commits']),
    });
  }, [fix, entry.data]);
  const set = (/** @type {keyof typeof values} */ key) => (/** @type {string} */ value) => {
    setValues({ ...values, [key]: value });
    setProblem('');
  };
  const send = useAction(async () => {
    if (!fix) return;
    const request = fixRequest(fix, values, entry.data);
    if ('problem' in request) {
      setProblem(request.problem);
      return;
    }
    const result = /** @type {{ detalle?: string }} */ (
      request.method === 'post' ? await api.post(request.path, request.body) : await api.patch(request.path, request.body)
    );
    onDone(result?.detalle ?? `${fix.id} actualizada`);
  });
  if (!fix)
    return html`<${ConfirmDialog} id="salud-arreglo" open=${false} title="" description="" confirmLabel="" onConfirm=${() => {}} onCancel=${onCancel} />`;
  const words = wording(fix);
  const error = problem || undefined;
  return html`<${ConfirmDialog}
    id="salud-arreglo"
    open=${true}
    title=${words.title}
    description=${words.description}
    confirmLabel=${words.confirm}
    tone=${fix.kind === 'descartar' ? 'danger' : 'primary'}
    busy=${send.busy}
    onConfirm=${() => send.run()}
    onCancel=${onCancel}
  >
    ${fix.kind === 'enlace' ? linkFields(suggestions, values, set, error) : null}
    ${fix.kind === 'campo' ? fieldInput(fix, entry.data, values, set, error) : null}
    ${
      fix.kind === 'evidencia'
        ? html`<${Field} id="salud-repositorio" label="Repositorio" hint="Su dirección https, la de GitLab.">
              <${Input} id="salud-repositorio" value=${values.repository} onInput=${set('repository')} maxLength=${300} autocomplete="off" />
            <//>
            <${Field} id="salud-rama" label="Rama">
              <${Input} id="salud-rama" value=${values.branch} onInput=${set('branch')} maxLength=${120} autocomplete="off" />
            <//>
            <${Field} id="salud-commits" label="Commits" hint="Uno por línea, de 7 a 40 caracteres." error=${error}>
              <${Textarea} id="salud-commits" value=${values.commits} onInput=${set('commits')} rows=${3} maxLength=${2000} invalid=${Boolean(error)} />
            <//>`
        : null
    }
    ${
      fix.kind === 'devolver' || fix.kind === 'descartar'
        ? html`<${Field} id="salud-motivo" label="Motivo" error=${error}>
            <${Textarea} id="salud-motivo" value=${values.text} onInput=${set('text')} rows=${3} maxLength=${2000} invalid=${Boolean(error)} required />
          <//>`
        : null
    }
  <//>`;
}

/**
 * The destinations the server suggests for a broken link, or another entry by its ID.
 * @param {import('../../hooks/useApi.js').ApiState<LinkSuggestions>} suggestions
 * @param {{ text: string, choice: string }} values
 * @param {(key: 'text' | 'choice') => (value: string) => void} set
 * @param {string | undefined} error
 */
function linkFields(suggestions, values, set, error) {
  const options = [
    { value: '', label: suggestions.loading ? 'Buscando…' : suggestions.data?.sugerencias.length ? 'Elija una entrada' : 'El servidor no sugiere ninguna' },
    ...(suggestions.data?.sugerencias ?? []).map((one) => ({ value: one.id, label: `${one.id} · ${one.titulo}` })),
  ];
  return html`<${Field} id="salud-destino" label="Entradas sugeridas">
      <${Select} id="salud-destino" value=${values.choice} onChange=${set('choice')} options=${options} />
    <//>
    <${Field} id="salud-otro-destino" label="U otra entrada, por su ID" error=${error}>
      <${Input} id="salud-otro-destino" value=${values.text} onInput=${set('text')} maxLength=${90} autocomplete="off" invalid=${Boolean(error)} disabled=${Boolean(values.choice)} />
    <//>`;
}

/**
 * The one field to correct: the options the schema allows, a list one per line, or a text.
 * @param {Extract<HealthFix, { kind: 'campo' }>} fix
 * @param {EntryView | undefined} entry
 * @param {{ text: string }} values
 * @param {(key: 'text') => (value: string) => void} set
 * @param {string | undefined} error
 */
function fieldInput(fix, entry, values, set, error) {
  const id = 'salud-campo';
  if (fix.opciones?.length) {
    return html`<${Field} id=${id} label=${fix.campo} error=${error}>
      <${Select} id=${id} value=${values.text} onChange=${set('text')} options=${[{ value: '', label: 'Elija uno' }, ...fix.opciones.map((one) => ({ value: one, label: one }))]} />
    <//>`;
  }
  if (Array.isArray(entry?.frontmatter[fix.campo])) {
    return html`<${Field} id=${id} label=${fix.campo} hint="Uno por línea." error=${error}>
      <${Textarea} id=${id} value=${values.text} onInput=${set('text')} rows=${4} maxLength=${2000} invalid=${Boolean(error)} />
    <//>`;
  }
  return html`<${Field} id=${id} label=${fix.campo} error=${error}>
    <${Input} id=${id} value=${values.text} onInput=${set('text')} maxLength=${2000} autocomplete="off" invalid=${Boolean(error)} />
  <//>`;
}
