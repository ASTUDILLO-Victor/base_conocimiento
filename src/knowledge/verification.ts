import { isDeepStrictEqual } from 'node:util';
import type { ParsedNote } from './note.ts';
import { VERIFIABLE_TYPES, verificationClassOf, type Entry, type EntryType, type Frontmatter } from './types.ts';

/**
 * How far a reader can lean on an entry (SC-2026-021), from a person's verdict down to what nobody checks.
 * **verificada**: a reviewer checked it and said what (SC-2026-019). **sin-verificar**: knowledge nobody checked yet, a
 * hypothesis. **devuelta**: a reviewer sent it back to its author. **catalogo**: what exists (projects, modules,
 * options), accepted with its group or still without a verdict (SC-2026-018). **referencia**: documents, the map of the
 * database and what nobody verifies (users, proposals, the generated indexes).
 */
export const CONFIDENCES = ['verificada', 'sin-verificar', 'devuelta', 'catalogo', 'referencia'] as const;
export type Confidence = (typeof CONFIDENCES)[number];

/** The confidence of an entry, from its verdict and its type. */
export function confidenceOf(entry: Pick<Entry, 'type' | 'frontmatter'>): Confidence {
  const verdict = entry.frontmatter['verificacion'];
  if (verdict === 'devuelta') return 'devuelta';
  // Accepted with its group, an entry was seen in a sample, not on its own.
  if (verdict === 'verificado' && entry.frontmatter['verificacion_grupo'] === undefined) return 'verificada';
  const kind = verificationClassOf(entry.type);
  if (kind === 'conocimiento') return 'sin-verificar';
  return kind === 'catalogo' && entry.type !== 'documento' ? 'catalogo' : 'referencia';
}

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
