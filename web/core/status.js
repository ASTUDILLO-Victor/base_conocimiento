// @ts-check

/**
 * How the panel shows the state of an entry (SC-2026-039): a name people read and a tone with one meaning across the
 * panel. Green is only for what a reviewer verified (VerificationBadge); amber is what waits; red is what fails;
 * blue is what is done and waits to be verified, or in force; the rest is neutral.
 * @typedef {import('../components/atoms/Badge.js').Tone} Tone
 * @typedef {{ label: string, tone: Tone }} StatusLook
 */

/** @type {Record<string, StatusLook>} */
export const STATUS_LOOK = {
  // estado: the note itself.
  borrador: { label: 'Borrador', tone: 'neutral' },
  vigente: { label: 'Vigente', tone: 'neutral' },
  obsoleto: { label: 'Obsoleto', tone: 'neutral' },
  archivado: { label: 'Archivado', tone: 'neutral' },
  // estado_cambio: a fix or a feature.
  reportado: { label: 'Reportado', tone: 'danger' },
  'en-analisis': { label: 'En análisis', tone: 'warn' },
  resuelto: { label: 'Resuelto', tone: 'info' },
  descartado: { label: 'Descartado', tone: 'neutral' },
  // estado_decision.
  propuesta: { label: 'Propuesta', tone: 'warn' },
  aceptada: { label: 'Aceptada', tone: 'info' },
  reemplazada: { label: 'Reemplazada', tone: 'neutral' },
  rechazada: { label: 'Rechazada', tone: 'neutral' },
  // estado_proyecto.
  activo: { label: 'Activo', tone: 'info' },
  mantenimiento: { label: 'En mantenimiento', tone: 'warn' },
  retirado: { label: 'Retirado', tone: 'neutral' },
};

/**
 * The look of a state; one the panel does not know keeps its own word, neutral, so nothing hides it.
 * @param {unknown} value
 * @returns {StatusLook | undefined}
 */
export function statusLook(value) {
  if (typeof value !== 'string' || !value) return undefined;
  return STATUS_LOOK[value] ?? { label: value, tone: 'neutral' };
}

/**
 * @typedef {'done' | 'current' | 'todo'} StepState
 * @typedef {{ key: string, label: string, state: StepState, tone?: Tone }} Step
 */

const CHANGE_PATH = ['reportado', 'en-analisis', 'resuelto'];

/**
 * The way an entry has come, for the head of its page: a fix or a feature goes reported → in analysis → resolved →
 * verified; a decision, proposed → accepted. A discarded change, or a decision rejected or replaced, ends there. The
 * verification is the last step only when the change is resolved: it is what a reviewer adds on top. Other types
 * have no way to show (undefined).
 * @param {{ estado_cambio?: unknown, estado_decision?: unknown, verificacion?: unknown }} entry
 * @returns {Step[] | undefined}
 */
export function lifecycleSteps(entry) {
  const change = typeof entry.estado_cambio === 'string' ? entry.estado_cambio : undefined;
  const decision = typeof entry.estado_decision === 'string' ? entry.estado_decision : undefined;
  if (change) {
    if (change === 'descartado') {
      return [
        { key: 'reportado', label: 'Reportado', state: 'done' },
        { key: 'descartado', label: 'Descartado', state: 'current', tone: 'neutral' },
      ];
    }
    const at = CHANGE_PATH.indexOf(change);
    if (at < 0) return undefined;
    /** @type {Step[]} */
    const steps = CHANGE_PATH.map((key, index) => ({
      key,
      label: STATUS_LOOK[key]?.label ?? key,
      state: index < at ? 'done' : index === at ? 'current' : 'todo',
    }));
    const resolved = change === 'resuelto';
    const verdict = resolved ? entry.verificacion : undefined;
    if (verdict === 'verificado') {
      steps[2] = { ...steps[2], key: 'resuelto', label: 'Resuelto', state: 'done' };
      steps.push({ key: 'verificado', label: 'Verificado', state: 'current', tone: 'ok' });
    } else if (verdict === 'devuelta') {
      steps[2] = { ...steps[2], key: 'resuelto', label: 'Resuelto', state: 'done' };
      steps.push({ key: 'devuelta', label: 'Devuelto', state: 'current', tone: 'danger' });
    } else {
      steps.push({ key: 'verificado', label: 'Verificado', state: 'todo' });
    }
    return steps;
  }
  if (decision) {
    if (decision === 'propuesta') {
      return [
        { key: 'propuesta', label: 'Propuesta', state: 'current' },
        { key: 'aceptada', label: 'Aceptada', state: 'todo' },
      ];
    }
    const end = STATUS_LOOK[decision];
    if (!end) return undefined;
    return [
      { key: 'propuesta', label: 'Propuesta', state: 'done' },
      { key: decision, label: end.label, state: 'current', tone: decision === 'aceptada' ? 'info' : 'neutral' },
    ];
  }
  return undefined;
}
