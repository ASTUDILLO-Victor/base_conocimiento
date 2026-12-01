import { isDeepStrictEqual } from 'node:util';
import type { ParsedNote } from './note.ts';
import { VERIFIABLE_TYPES, type EntryType, type Frontmatter } from './types.ts';

/**
 * The fields that say what an entry claims: the title, how far a change or a decision got, the
 * evidence of a change and what it affects. When one of them or the body changes, the verdict of the
 * reviewer was about other content (ADR-020); tags, related entries, severity or the person in charge do not.
 */
export const REVERIFY_FIELDS = ['titulo', 'estado_cambio', 'estado_decision', 'commits', 'rama', 'repositorio', 'fecha_resolucion', 'afecta'] as const;

/** Whether `after` claims something `before` did not: its body or one of `REVERIFY_FIELDS` changed. */
export function needsReverification(before: ParsedNote, after: ParsedNote): boolean {
  if (before.body.trim() !== after.body.trim()) return true;
  return REVERIFY_FIELDS.some((field) => !isDeepStrictEqual(before.frontmatter[field], after.frontmatter[field]));
}

/**
 * Sends the entry back to the verification queue: `pendiente`, without who verified it or when. A type outside
 * the queue keeps what it has: a table of the database is `no-verificable` by nature (ADR-024), not by a verdict.
 */
export function resetVerification(frontmatter: Frontmatter): Frontmatter {
  if (!VERIFIABLE_TYPES.includes(frontmatter['tipo'] as EntryType)) return frontmatter;
  frontmatter['verificacion'] = 'pendiente';
  delete frontmatter['verificado_por'];
  delete frontmatter['fecha_verificacion'];
  delete frontmatter['verificacion_grupo'];
  // The note of the last verdict stays in the history (SC-2026-019); the entry waits for a new one.
  delete frontmatter['nota_verificacion'];
  return frontmatter;
}
