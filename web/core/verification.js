// @ts-check
import { formatDay, plural } from './format.js';
import { hasRole } from './roles.js';

/**
 * The verification queue of the panel (SC-2026-018): knowledge, opened one by one, the oldest first; the catalog,
 * accepted by group once its sample was opened. The same classes as the server (`src/knowledge/types.ts`).
 */

export const KNOWLEDGE_TYPES = ['fix', 'funcionalidad', 'decision', 'conocimiento', 'opcion-nueva', 'arquitectura'];
export const CATALOG_TYPES = ['proyecto', 'modulo', 'opcion', 'documento'];
export const VERIFIABLE_TYPES = [...KNOWLEDGE_TYPES, ...CATALOG_TYPES];
/** The waits a reviewer filters by, in days: more than a week, two, a month. */
export const WAIT_STEPS = [7, 14, 30];
export const QUEUE_PAGE_SIZE = 50;

/**
 * What Inicio counts can be asked of the queue too (SC-2026-050): the changes whose commits are not on their branch,
 * and the wait counted from the day a change was resolved instead of the day it entered the base.
 */
export const EVIDENCE_FILTERS = [{ value: 'no-encontrada', label: 'Commits fuera de su rama' }];
export const WAIT_FROM = [
  { value: '', label: 'La creación' },
  { value: 'resolucion', label: 'La resolución' },
];

/**
 * @typedef {{ proyecto: string, modulo: string, autor: string, tipo: string, estado: string, espera: string, evidencia: string, espera_desde: string, orden: string }} KnowledgeFilters
 * @typedef {{ grupo: string, proyecto?: string, modulo?: string, autor: string, dia: string, total: number, muestra: Array<{ id: string, titulo: string }> }} CatalogGroup
 */

/** @type {KnowledgeFilters} */
export const NO_KNOWLEDGE_FILTERS = { proyecto: '', modulo: '', autor: '', tipo: '', estado: '', espera: '', evidencia: '', espera_desde: '', orden: '' };

/** The orders of the knowledge queue (SC-2026-062): by priority, or the oldest first as before. */
export const QUEUE_ORDERS = [
  { value: '', label: 'Por prioridad' },
  { value: 'antiguedad', label: 'Más antiguas primero' },
];

/** Why a row of the queue is up there: «crítica · 12 lecturas · 1 reporte abierto». @param {{ motivo?: string[] }} row */
export function priorityReason(row) {
  return row.motivo?.length ? row.motivo.join(' · ') : '';
}

/**
 * The address of a page of the knowledge queue.
 * @param {KnowledgeFilters} filters
 * @param {number} offset
 */
export function knowledgeQueuePath(filters, offset) {
  const query = new URLSearchParams({ clase: 'conocimiento', limit: String(QUEUE_PAGE_SIZE) });
  if (offset) query.set('cursor', String(offset));
  if (filters.proyecto) query.set('project', filters.proyecto);
  if (filters.modulo) query.set('modulo', filters.modulo);
  if (filters.autor) query.set('autor', filters.autor);
  if (filters.tipo) query.set('tipo', filters.tipo);
  if (filters.estado) query.set('estado', filters.estado);
  if (filters.espera) query.set('espera_min', filters.espera);
  if (filters.evidencia) query.set('evidencia', filters.evidencia);
  if (filters.espera_desde) query.set('espera_desde', filters.espera_desde);
  if (filters.orden) query.set('orden', filters.orden);
  return `/verification/queue?${query}`;
}

/** The groups of the catalog, of a project or of all. @param {string} project */
export function groupsPath(project) {
  return project ? `/verification/groups?${new URLSearchParams({ project })}` : '/verification/groups';
}

/** Whether every entry of the sample of a group was opened: only then the group can be accepted. @param {CatalogGroup} group @param {string[]} seen */
export function sampleSeen(group, seen) {
  return group.muestra.every((one) => seen.includes(one.id));
}

/**
 * The body of `POST /verification/groups/accept`: the group as it was read, and the entries of its sample opened.
 * @param {CatalogGroup} group
 * @param {string[]} seen
 */
export function acceptBody(group, seen) {
  return { grupo: group.grupo, vistas: group.muestra.map((one) => one.id).filter((id) => seen.includes(id)) };
}

/** «ERP / MOD-ERP-CXC», or the project alone, or «Sin proyecto». @param {CatalogGroup} group */
export function groupPlace(group) {
  return [group.proyecto, group.modulo].filter(Boolean).join(' / ') || 'Sin proyecto';
}

/** The verdicts of a reviewer (SC-2026-019), as the server takes them, each with what its note says. */
export const VERDICT_CHOICES = [
  { value: 'verificado', label: 'Verificada: qué se comprobó' },
  { value: 'devuelta', label: 'Devuelta al autor: qué está mal o qué falta' },
  { value: 'no-verificable', label: 'No verificable: por qué no se puede comprobar' },
];
/** The note of a verdict: enough to say what was checked. */
export const VERDICT_NOTE_MIN = 20;

/** The answers to a point of the checklist (SC-2026-062). */
export const CONTROL_CHOICES = [
  { value: 'si', label: 'Sí' },
  { value: 'no', label: 'No' },
  { value: 'no_aplica', label: 'No aplica' },
];

/**
 * Why the checklist does not let verify yet: a point without its answer, or one answered «No», which means the entry is
 * returned instead.
 * @param {string[]} list
 * @param {Record<string, string>} answers
 */
export function checklistProblem(list, answers) {
  if (list.some((point) => !answers[point])) return 'Responda cada punto de la lista de control.';
  if (list.some((point) => answers[point] === 'no')) return 'Un punto tiene «No»: así no se verifica. Devuélvala diciendo qué falta.';
  return undefined;
}

/**
 * Why the verdict cannot be sent yet, or undefined when it can: one chosen, a note of 20 characters or more and, to
 * verify, the checklist of its type answered without a «No» (SC-2026-062).
 * @param {string} choice
 * @param {string} note
 * @param {string[]} [list]
 * @param {Record<string, string>} [answers]
 */
export function verdictProblem(choice, note, list = [], answers = {}) {
  if (!VERDICT_CHOICES.some((one) => one.value === choice)) return 'Elija el veredicto.';
  if (note.trim().length < VERDICT_NOTE_MIN) return `La nota dice qué se comprobó: ${VERDICT_NOTE_MIN} caracteres o más.`;
  if (choice === 'verificado') return checklistProblem(list, answers);
  return undefined;
}

/**
 * The body of `PATCH /entries/:id` that records a reviewer's verdict and its note on an entry, at the version shown: if
 * someone changed it since, the server refuses it.
 * The points of the checklist answered go with it (SC-2026-062): the server keeps them in the note.
 * @param {{ version: string }} entry
 * @param {string} verdict
 * @param {string} note
 * @param {string[]} [list]
 * @param {Record<string, string>} [answers]
 */
export function verdictBody(entry, verdict, note, list = [], answers = {}) {
  const control = list.filter((point) => answers[point]).map((point) => ({ punto: point, respuesta: answers[point] }));
  return {
    expected_version: entry.version,
    operaciones: [{ op: 'set_verdict', veredicto: verdict, nota: note.trim(), ...(control.length ? { control } : {}) }],
  };
}

/**
 * Whether the page of an entry offers the verdict: to a reviewer, on an entry of the queue that waits for one, or on
 * verified knowledge whose day to be reviewed again came (SC-2026-035). The row of the queue no longer offers it: the
 * entry is opened first.
 * @param {Record<string, unknown>} frontmatter
 * @param {string} role
 * @param {boolean} [due] Whether the server says its review came due.
 */
export function awaitsVerdict(frontmatter, role, due = false) {
  return hasRole(role, 'revisor') && VERIFIABLE_TYPES.includes(String(frontmatter['tipo'])) && (frontmatter['verificacion'] === 'pendiente' || due);
}

/** The page of the review queue (SC-2026-035): of a project or of all. */
export const REVIEW_PAGE_SIZE = 50;

/**
 * The address of a page of «Para revisar de nuevo».
 * @param {string} project
 * @param {number} offset
 */
export function reviewQueuePath(project, offset) {
  const query = new URLSearchParams({ limit: String(REVIEW_PAGE_SIZE) });
  if (offset) query.set('cursor', String(offset));
  if (project) query.set('project', project);
  return `/verification/review?${query}`;
}

/**
 * What the page of verified knowledge says of its next review (SC-2026-035), or undefined for what never comes due.
 * @param {{ revisar_en?: string, revision_vencida?: boolean }} detail
 * @returns {{ due: boolean, text: string } | undefined}
 */
export function reviewNotice(detail) {
  if (!detail.revisar_en) return undefined;
  if (!detail.revision_vencida) return { due: false, text: `Se revisa de nuevo el ${formatDay(detail.revisar_en)}.` };
  return {
    due: true,
    text: `Le toca revisarse de nuevo desde el ${formatDay(detail.revisar_en)}: si sigue vigente, verifíquela otra vez con lo que comprobó; si no, devuélvala o proponga retirarla.`,
  };
}

/** How many full weeks the rhythm of the queue averages (SC-2026-036). */
export const RHYTHM_WEEKS = 4;

/**
 * The line of the rhythm over the queue (SC-2026-036): «12 entradas por verificar · 3 veredictos esta semana · a este
 * ritmo, unas 4 semanas». The rhythm is the mean of the last full weeks (the current one is still going); without
 * verdicts in them, it promises no date.
 * @param {number} pending The knowledge waiting for a verdict.
 * @param {Array<{ curacion: { veredictos: number } }>} weeks The weeks of `GET /indicators`, the oldest first.
 */
export function rhythmLine(pending, weeks) {
  const thisWeek = weeks.at(-1)?.curacion.veredictos ?? 0;
  const full = weeks.slice(0, -1).slice(-RHYTHM_WEEKS);
  const rate = full.length ? full.reduce((sum, week) => sum + week.curacion.veredictos, 0) / full.length : 0;
  const parts = [`${plural(pending, 'entrada', 'entradas')} por verificar`, `${plural(thisWeek, 'veredicto', 'veredictos')} esta semana`];
  if (pending > 0 && rate > 0) {
    const weeks = Math.ceil(pending / rate);
    parts.push(weeks === 1 ? 'a este ritmo, alrededor de 1 semana' : `a este ritmo, unas ${weeks} semanas`);
  } else if (pending > 0) parts.push('sin veredictos en las últimas semanas, no hay un plazo que estimar');
  return parts.join(' · ');
}
