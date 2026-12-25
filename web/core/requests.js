// @ts-check
import { hasRole } from './roles.js';

/**
 * «Preguntar a la base» and the requests of knowledge (SC-2026-058), as the panel shows them.
 * @typedef {{ id: string, titulo: string, tipo: string, proyecto?: string, fragmento: string, confianza: string, fecha_verificacion?: string, enlace: string }} Answer
 * @typedef {{ verificadas: Answer[], sin_verificar: Answer[], total: number, aviso?: string, puede_pedir?: boolean }} AskResult
 * @typedef {{ id: string, titulo: string, proyecto?: string, estado: string, solicitante: string, tomada_por?: string, respondida_por?: string, motivo_descarte?: string, creado: string, dias_abierta: number, version: string }} KnowledgeRequest
 */

/** What each state of a request is called. */
export const REQUEST_STATE_LABELS = /** @type {Record<string, string>} */ ({
  abierta: 'Abierta',
  tomada: 'Tomada',
  resuelta: 'Resuelta',
  descartada: 'Descartada',
});

/** Where a question asks: the question and, if chosen, the project; nothing under two letters. @param {string} question @param {string} project */
export function askPath(question, project) {
  const q = question.trim();
  if (q.length < 2) return null;
  return `/ask?${new URLSearchParams({ q, ...(project ? { proyecto: project } : {}) })}`;
}

/** Where the list asks, with its filters. @param {{ proyecto: string, estado: string }} filter */
export function requestsPath(filter) {
  const params = new URLSearchParams({ limit: '100' });
  if (filter.proyecto) params.set('proyecto', filter.proyecto);
  if (filter.estado) params.set('estado', filter.estado);
  return `/requests?${params}`;
}

/** Why a request cannot be sent yet: its project, and a title of 5 to 120 characters. @param {{ proyecto: string, titulo: string }} draft */
export function requestProblem(draft) {
  if (!draft.proyecto) return 'Elija el proyecto del tema.';
  const length = draft.titulo.trim().length;
  if (length < 5 || length > 120) return 'Diga qué necesita en 5 a 120 caracteres.';
  return undefined;
}

/** Whether the person may take a request: a contributor or more, on one still open. @param {KnowledgeRequest} request @param {string} role */
export function canTake(request, role) {
  return request.estado === 'abierta' && hasRole(role, 'contribuidor');
}

/**
 * Whether the person may resolve it: on one open or taken, whoever took it or, if nobody did, a contributor; a reviewer
 * always.
 * @param {KnowledgeRequest} request
 * @param {{ user: string, role: string }} who
 */
export function canResolve(request, who) {
  if (request.estado !== 'abierta' && request.estado !== 'tomada') return false;
  if (hasRole(who.role, 'revisor')) return true;
  return hasRole(who.role, 'contribuidor') && (!request.tomada_por || request.tomada_por === who.user);
}

/** Whether the person may discard it: a reviewer or more, on one open or taken. @param {KnowledgeRequest} request @param {string} role */
export function canDiscard(request, role) {
  return (request.estado === 'abierta' || request.estado === 'tomada') && hasRole(role, 'revisor');
}
