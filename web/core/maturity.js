// @ts-check

/**
 * The maturity and the closing of a project (SC-2026-064), as the panel shows them.
 * @typedef {{ clave: string, cumple: boolean, valor: number, total?: number, enlace: string }} MaturityPoint
 * @typedef {{ proyecto: string, puntos: MaturityPoint[], nivel: number }} Maturity
 * @typedef {{ id: string, titulo: string, motivo: string, enlace: string }} ClosingBlocker
 * @typedef {{ proyecto: string, retirado: boolean, bloqueos: ClosingBlocker[], pasos: string[] }} ClosingPlan
 */

/** What each point of the maturity checks. */
export const MATURITY_LABELS = /** @type {Record<string, string>} */ ({
  modulos_con_verificada: 'Módulos con al menos una entrada verificada',
  decisiones_vigentes: 'Decisiones vigentes',
  documentos: 'Documentos',
  grafo: 'Grafo de código construido',
  mapa_bd: 'Mapa de la base de datos importado',
  sin_pendientes: 'Nada pendiente de verificar',
});

/** A point in words: «3 de 4», «2», or for the pending, «5 pendientes». @param {MaturityPoint} point */
export function pointValue(point) {
  if (point.total !== undefined) return `${point.valor} de ${point.total}`;
  if (point.clave === 'sin_pendientes') return point.valor ? `${point.valor} pendiente(s)` : 'ninguna';
  return String(point.valor);
}

/** The note of a closing, as the server takes it. */
export const CLOSING_NOTE_MIN = 20;

/** Why the closing cannot be confirmed yet: what blocks it, or a short note. @param {ClosingPlan | null | undefined} plan @param {string} note */
export function closingProblem(plan, note) {
  if (!plan) return 'Cargando los pasos del cierre.';
  if (plan.retirado) return 'El proyecto ya está retirado.';
  if (plan.bloqueos.length) return 'Resuelva o archive lo pendiente antes de cerrarlo.';
  if (note.trim().length < CLOSING_NOTE_MIN) return `La nota de cierre dice el motivo y quién lo reemplaza: ${CLOSING_NOTE_MIN} caracteres o más.`;
  return undefined;
}
