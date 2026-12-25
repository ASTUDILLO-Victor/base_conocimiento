// @ts-check

/**
 * The alerts of unusual use (SC-2026-056), as the panel shows them: what each rule is called, who an alert is about, and
 * where the lines of the audit trail that fired it are.
 * @typedef {{ id: string, regla: string, usuario?: string, direccion?: string, desde: string, hasta: string, detalle: string, lineas_auditoria: string[], creada_en: string, vista_por?: string, vista_en?: string, nota?: string }} UsageAlert
 */

/** What each rule is called. */
export const ALERT_RULE_LABELS = /** @type {Record<string, string>} */ ({
  descarga_masiva: 'Descarga masiva',
  lectura_masiva: 'Lectura masiva',
  fuera_de_horario: 'Fuera de horario',
  fallos_repetidos: 'Fallos repetidos',
});

/** The note of an alert seen, from 10 to 500 characters, as the server takes it. */
export const ALERT_NOTE_MIN = 10;

/** Where the list asks: only those not seen, or all. @param {boolean} withSeen */
export function alertsPath(withSeen) {
  return withSeen ? '/audit/alerts' : '/audit/alerts?vistas=false';
}

/** Who an alert is about: the person and the address, or the address alone. @param {UsageAlert} alert */
export function alertWho(alert) {
  if (alert.usuario && alert.direccion) return `${alert.usuario} · ${alert.direccion}`;
  return alert.usuario ?? alert.direccion ?? '—';
}

/**
 * Where its lines of the audit trail are: the first request that fired it, or the person's records; nothing for an
 * address without lines (rejected tokens).
 * @param {UsageAlert} alert
 */
export function alertLink(alert) {
  if (alert.lineas_auditoria.length === 1) return `/auditoria?referencia=${encodeURIComponent(alert.lineas_auditoria[0] ?? '')}`;
  if (alert.usuario) return `/auditoria?usuario=${encodeURIComponent(alert.usuario)}`;
  return undefined;
}

/** Why the alert cannot be marked seen yet: a note of what was looked at or done. @param {string} note */
export function seenProblem(note) {
  return note.trim().length < ALERT_NOTE_MIN ? `La nota dice qué se miró o se hizo: ${ALERT_NOTE_MIN} caracteres o más.` : undefined;
}
