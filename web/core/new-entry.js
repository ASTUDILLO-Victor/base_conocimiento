// @ts-check
import { editableFields, ENTRY_ID, fieldDraft, fieldProblems, MAX_SECTION, PEOPLE_FIELDS } from './entries.js';
import { PROJECT_CODE } from './projects.js';

/**
 * A new entry from the panel: what each type asks for, what is wrong before sending it, and the body
 * of `POST /entries` or, when the server finds it sensitive, of a proposal to create it. The rules
 * repeat the server's (src/service/entries.ts, `composeEntry`, and policy/frontmatter.schema.json):
 * the server has the last word.
 *
 * @typedef {import('./entries.js').EditableField} EditableField
 * @typedef {import('./entries.js').FieldDraft} FieldDraft
 * @typedef {{
 *   proyecto: string,
 *   tipo: string,
 *   titulo: string,
 *   modulo: string,
 *   opcion: string,
 *   estado: string,
 *   afecta: string,
 *   relacionados: string,
 *   campos: Record<string, FieldDraft>,
 *   secciones: Record<string, string>,
 *   allow_similar: boolean,
 *   parecida?: string,
 *   distinta_porque?: string,
 * }} NewEntryValues What the form holds: lists of IDs as text, one per line. To create it despite similar entries
 * (SC-2026-035), `parecida` is the one it relates to, or `distinta` with why in `distinta_porque`.
 * @typedef {{ id: string, titulo: string, proyecto?: string, estado?: string, motivos?: string[] }} SimilarCandidate
 * @typedef {{ modulo: 'required' | 'optional' | 'none', estado?: 'estado_cambio' | 'estado_decision', afecta: boolean, opcion: boolean }} TypeNeeds
 */

export const MIN_TITLE = 5;
export const MAX_TITLE = 120;
export const MAX_LINKS = 30;

/** The field `estado` goes to for each type that has one (`STATE_FIELD` in src/knowledge/types.ts). */
const STATE_FIELD = /** @type {Record<string, 'estado_cambio' | 'estado_decision'>} */ ({
  fix: 'estado_cambio',
  funcionalidad: 'estado_cambio',
  decision: 'estado_decision',
});
/** The values of each state. None is preselected: the person who records it says how far it got (ADR-017). */
export const STATES = {
  estado_cambio: ['reportado', 'en-analisis', 'resuelto', 'descartado'],
  estado_decision: ['propuesta', 'aceptada', 'reemplazada', 'rechazada'],
};
/** What backs a change declared resolved (ADR-020), and what the form says when one is missing. */
const EVIDENCE = {
  repositorio: 'Escriba la URL del repositorio: un cambio resuelto lleva su evidencia.',
  rama: 'Escriba la rama en la que está el commit.',
  commits: 'Escriba al menos un commit, uno por línea; sin un commit subido, el estado real es en-analisis.',
};
/** A change links at least one module or option (`cambioVinculado` in the schema). */
const LINKED = ['fix', 'funcionalidad', 'opcion-nueva'];
/** What a new note of each type starts with in the fields the server fills when nobody says. */
const FIELD_DEFAULTS = /** @type {Record<string, Record<string, string>>} */ ({ conocimiento: { subtipo: 'hallazgo' } });

/**
 * The types the panel creates: those the server lets an author create, except modules, which have
 * their own page under the project.
 * @param {string[]} creatable `tipos_creables` of `GET /config`.
 */
export function entryTypes(creatable) {
  return creatable.filter((type) => type !== 'modulo');
}

/**
 * What a new entry of `type` asks for: an option needs its module, a new option takes it from the
 * option it names, a change or a decision states how far it got, and a change names what it affects.
 * @param {string} type
 * @returns {TypeNeeds}
 */
export function typeNeeds(type) {
  return {
    modulo: type === 'opcion' ? 'required' : type === 'opcion-nueva' ? 'none' : 'optional',
    ...(STATE_FIELD[type] ? { estado: STATE_FIELD[type] } : {}),
    afecta: LINKED.includes(type),
    opcion: type === 'opcion-nueva',
  };
}

/**
 * The fields of the type a new entry offers, with the same controls as «Editar campos»:
 * confidentiality (internal unless chosen), the type's own fields and the tags. The people responsible are chosen
 * afterwards, in «Editar campos», with the search of users (SC-2026-027).
 * @param {string} type
 * @returns {EditableField[]}
 */
export function newEntryFields(type) {
  return editableFields(type, { confidencialidad: 'interna', ...(FIELD_DEFAULTS[type] ?? {}) }).filter((field) => !PEOPLE_FIELDS.includes(field.name));
}

/**
 * A new entry of `tipo`, in `proyecto` and, if given, `modulo`, with the defaults of its type.
 * @param {string} proyecto
 * @param {string} tipo
 * @param {string} [modulo]
 * @returns {NewEntryValues}
 */
export function entryValues(proyecto, tipo, modulo = '') {
  return {
    proyecto,
    tipo,
    titulo: '',
    modulo,
    opcion: '',
    estado: '',
    // A change in a module affects it: the list starts with it.
    afecta: LINKED.includes(tipo) ? modulo : '',
    relacionados: '',
    campos: Object.fromEntries(newEntryFields(tipo).map((field) => [field.name, fieldDraft(field)])),
    secciones: {},
    allow_similar: false,
    parecida: '',
    distinta_porque: '',
  };
}

/**
 * The same entry as another type: its state and fields start again from that type's; the rest stays.
 * @param {NewEntryValues} values
 * @param {string} tipo
 * @returns {NewEntryValues}
 */
export function withType(values, tipo) {
  const fresh = entryValues(values.proyecto, tipo);
  return { ...values, tipo, estado: fresh.estado, campos: fresh.campos };
}

/** The IDs of a list typed one per line, without blanks. @param {string} text */
export function idsOf(text) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

/** What is wrong with a list of IDs, if anything. @param {string[]} ids */
function linksProblem(ids) {
  if (ids.length > MAX_LINKS) return `Escriba hasta ${MAX_LINKS} IDs.`;
  const wrong = ids.find((id) => !ENTRY_ID.test(id));
  return wrong ? `«${wrong}» no es el ID de una entrada: escriba uno por línea, como MOD-ERP-CXC.` : undefined;
}

/**
 * What is wrong with a new entry before it is sent, by field (`campos` by the name of each field;
 * `secciones` for the text of any section): the same limits and requirements the server checks.
 * @param {NewEntryValues} values
 * @param {{ types: string[], sections: string[], maxBodyBytes?: number, similar?: SimilarCandidate[] }} context
 * @returns {Record<string, string>}
 */
export function validateNewEntry(values, { types, sections, maxBodyBytes, similar = [] }) {
  /** @type {Record<string, string>} */
  const problems = {};
  const needs = typeNeeds(values.tipo);
  if (!PROJECT_CODE.test(values.proyecto)) problems['proyecto'] = 'Elija el proyecto.';
  if (!types.includes(values.tipo)) problems['tipo'] = 'Elija el tipo de entrada.';
  const title = values.titulo.trim();
  if (title.length < MIN_TITLE || title.length > MAX_TITLE) problems['titulo'] = `Escriba un título de ${MIN_TITLE} a ${MAX_TITLE} caracteres.`;
  if (needs.modulo === 'required' && !values.modulo) problems['modulo'] = 'Elija el módulo: una opción pertenece a uno.';
  const option = values.opcion.trim();
  if (needs.opcion && !(option.startsWith('OPC-') && ENTRY_ID.test(option))) problems['opcion'] = 'Escriba el ID de la opción, como OPC-ERP-CXC-ANTICIPOS.';
  if (needs.estado && !STATES[needs.estado].includes(values.estado)) problems['estado'] = 'Elija el estado.';
  if (needs.estado === 'estado_cambio' && values.estado === 'resuelto') {
    for (const [name, message] of Object.entries(EVIDENCE)) {
      const draft = values.campos[name];
      if (typeof draft !== 'string' || !draft.trim()) problems[name] = message;
    }
  }
  const branch = values.campos['rama'];
  if (typeof branch === 'string' && /\s/.test(branch.trim())) problems['rama'] = 'La rama se escribe sin espacios, como master o feature/cobros.';
  const affects = idsOf(values.afecta);
  const affectsProblem = linksProblem(affects);
  if (affectsProblem) problems['afecta'] = affectsProblem;
  else if (needs.afecta && !affects.length) problems['afecta'] = 'Escriba al menos un módulo u opción que afecta, como MOD-ERP-CXC.';
  const relatedProblem = linksProblem(idsOf(values.relacionados));
  if (relatedProblem) problems['relacionados'] = relatedProblem;
  Object.assign(problems, fieldProblems(newEntryFields(values.tipo), values.campos));
  for (const name of sections) {
    const text = values.secciones[name] ?? '';
    const tooLong = text.length > MAX_SECTION || (maxBodyBytes !== undefined && new TextEncoder().encode(text).length > maxBodyBytes);
    if (tooLong) {
      problems['secciones'] = `«${name}» es demasiado larga: acórtela.`;
      break;
    }
  }
  Object.assign(problems, similarProblems(values, similar));
  return problems;
}

/** What the reason a new entry is not one of its similar ones takes at least, as the server. */
export const MIN_DIFFERENCE = 20;

/**
 * Creating it despite similar entries that stop it (SC-2026-035) asks which one it relates to, or why it is not the
 * same: a plain «crearla igual» is not enough.
 * @param {NewEntryValues} values
 * @param {SimilarCandidate[]} similar
 * @returns {Record<string, string>}
 */
export function similarProblems(values, similar) {
  if (!values.allow_similar || !similar.some((candidate) => candidate.motivos?.length)) return {};
  const chosen = values.parecida ?? '';
  if (!chosen) return { parecida: 'Elija con cuál se relaciona, o diga que es distinta.' };
  if (chosen === 'distinta' && (values.distinta_porque ?? '').trim().length < MIN_DIFFERENCE) {
    return { distinta_porque: `Diga por qué no es la misma: ${MIN_DIFFERENCE} caracteres o más.` };
  }
  return {};
}

/**
 * What `allow_similar` sends (SC-2026-035): the entry it relates to, why it is distinct, or a plain yes when no similar
 * entry stopped it.
 * @param {NewEntryValues} values
 */
export function similarChoice(values) {
  const chosen = values.parecida ?? '';
  if (chosen === 'distinta') return { distinta_porque: (values.distinta_porque ?? '').trim() };
  if (ENTRY_ID.test(chosen)) return { relacionada_con: chosen };
  return true;
}

/** Why the server finds an entry similar, in words: «misma incidencia», «commits en común», «título parecido». @param {string[] | undefined} motives */
export function similarMotives(motives) {
  const words = { incidencia: 'misma incidencia', commits: 'commits en común', titulo: 'título parecido' };
  return (motives ?? []).map((motive) => words[/** @type {keyof typeof words} */ (motive)] ?? motive).join(', ');
}

/** What a field of the form sends: nothing when it is empty or unchecked. @param {EditableField} field @param {FieldDraft | undefined} draft */
function sent(field, draft) {
  if (typeof draft === 'boolean') return draft || undefined;
  if (field.kind === 'link') return Array.isArray(draft) ? draft[0] : undefined;
  if (draft === undefined || Array.isArray(draft)) return draft;
  if (field.kind === 'list') {
    const items = idsOf(draft);
    return items.length ? items : undefined;
  }
  return draft.trim() || undefined;
}

/**
 * The body of `POST /entries`: only what has a value, the state of a change or a decision, and the
 * sections of the type that were written.
 * @param {NewEntryValues} values
 * @param {string[]} sections The sections of the type, in order.
 */
export function toNewEntry(values, sections) {
  const needs = typeNeeds(values.tipo);
  /** @type {Record<string, unknown>} */
  const campos = {};
  for (const field of newEntryFields(values.tipo)) {
    const value = sent(field, values.campos[field.name]);
    if (value !== undefined) campos[field.name] = value;
  }
  if (needs.opcion) campos['opcion'] = values.opcion.trim();
  const secciones = Object.fromEntries(sections.flatMap((name) => (values.secciones[name]?.trim() ? [[name, values.secciones[name]]] : [])));
  const afecta = idsOf(values.afecta);
  const relacionados = idsOf(values.relacionados);
  return {
    project: values.proyecto,
    tipo: values.tipo,
    titulo: values.titulo.trim(),
    ...(needs.modulo !== 'none' && values.modulo ? { modulo: values.modulo } : {}),
    ...(needs.estado ? { estado: values.estado } : {}),
    ...(afecta.length ? { afecta } : {}),
    ...(relacionados.length ? { relacionados } : {}),
    ...(Object.keys(campos).length ? { campos } : {}),
    ...(Object.keys(secciones).length ? { secciones } : {}),
    ...(values.allow_similar ? { allow_similar: similarChoice(values) } : {}),
  };
}

/**
 * The body of `POST /proposals` that asks to create the entry, when the server answers that it is
 * sensitive (`proponer_crear`): the same entry, without the project, which the proposal names.
 * @param {NewEntryValues} values
 * @param {string[]} sections
 * @param {string} motivo
 */
export function toNewEntryProposal(values, sections, motivo) {
  const { project, ...entry } = toNewEntry(values, sections);
  return { project, tipo_cambio: 'crear', nueva_entrada: entry, motivo: motivo.trim() };
}

/**
 * The field of the form a problem of the server is about: `campos.severidad` → `severidad`,
 * `afecta.0` → `afecta`, and the state field of the type → `estado`.
 * @param {string} path
 */
export function formFieldOf(path) {
  const [first = '', second = ''] = path.split('.');
  if (first === 'campos' && second) return second;
  if (first === 'estado_cambio' || first === 'estado_decision') return 'estado';
  return first;
}
