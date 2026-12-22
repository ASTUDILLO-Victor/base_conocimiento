import type { ParsedNote } from './note.ts';
import { INACTIVE_STATES } from './types.ts';

export const COMPLIANCE_FLAGS = ['datos_personales', 'datos_pago', 'toca_autenticacion', 'toca_multitenencia'] as const;

const PROTECTED_FIELDS = new Set(['id', 'tipo', 'proyecto', 'origen', 'creado', 'creado_por']);

export function isProtectedField(field: string): boolean {
  return PROTECTED_FIELDS.has(field) || field.startsWith('engram_');
}

/**
 * The confidentiality and the compliance flags change only through an approved `marcar_restringida` proposal
 * (SC-2026-041): looking at the resulting note alone, lowering them would read as a change that is not sensitive.
 */
export function isRestrictionField(field: string): boolean {
  return field === 'confidencialidad' || (COMPLIANCE_FLAGS as readonly string[]).includes(field);
}

/**
 * Restoring a version brings back its content, and keeps the restriction the entry has today (SC-2026-041, decision of
 * the user on finding M4 of the security review): `restored` takes the confidentiality and the compliance flags of
 * `current`, so a version from before a restriction does not lift it. Changing them is a proposal's.
 */
export function keepRestriction(restored: Record<string, unknown>, current: Record<string, unknown>): void {
  for (const field of ['confidencialidad', ...COMPLIANCE_FLAGS]) {
    if (current[field] === undefined) delete restored[field];
    else restored[field] = current[field];
  }
}

export interface Sensitivity {
  sensitive: boolean;
  reasons: string[];
}

export interface SensitivityLimits {
  maxRemovedRatio: number;
  minRemovedChars: number;
}

const DEFAULT_LIMITS: SensitivityLimits = { maxRemovedRatio: 0.2, minRemovedChars: 200 };

/** Characters of `previous` lines that no longer appear in `next` (line multiset difference). */
export function removedCharacters(previous: string, next: string): number {
  const remaining = new Map<string, number>();
  for (const line of next.split('\n')) remaining.set(line, (remaining.get(line) ?? 0) + 1);
  let removed = 0;
  for (const line of previous.split('\n')) {
    const count = remaining.get(line) ?? 0;
    if (count > 0) remaining.set(line, count - 1);
    else removed += line.trim().length;
  }
  return removed;
}

export function classifyChange(previous: ParsedNote | undefined, next: ParsedNote, limits = DEFAULT_LIMITS): Sensitivity {
  const reasons: string[] = [];
  const confidentiality = next.frontmatter['confidencialidad'];
  if (confidentiality !== undefined && confidentiality !== 'interna') {
    reasons.push(`confidencialidad "${String(confidentiality)}"`);
  }
  for (const flag of COMPLIANCE_FLAGS) {
    if (next.frontmatter[flag] === true) reasons.push(`bandera de cumplimiento "${flag}"`);
  }
  if (previous) {
    // Retiring an entry (or bringing it back) has the same control as deleting it; the other states stay free.
    const before = previous.frontmatter['estado'];
    const after = next.frontmatter['estado'];
    if (before !== after && (INACTIVE_STATES.has(String(before)) || INACTIVE_STATES.has(String(after)))) {
      reasons.push(`estado "${String(before)}" → "${String(after)}"`);
    }
    const removed = removedCharacters(previous.body, next.body);
    const base = Math.max(
      previous.body.split('\n').reduce((total, line) => total + line.trim().length, 0),
      1,
    );
    if (removed >= limits.minRemovedChars && removed / base > limits.maxRemovedRatio) {
      reasons.push(`quita ${Math.round((removed / base) * 100)} % del contenido`);
    }
  }
  return { sensitive: reasons.length > 0, reasons };
}
