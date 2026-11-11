import type { Frontmatter } from './types.ts';

/**
 * What backs a change declared resolved: the repository, the branch and the commits that carry it. The
 * service requires the three when a fix or a functionality is declared `resuelto` (ADR-020); the schema
 * only fixes their shape, so the entries resolved before the rule stay valid.
 */
export const EVIDENCE_FIELDS = ['repositorio', 'rama', 'commits'] as const;

/** The types whose entries carry evidence: a change in code, as opposed to a decision or a finding. */
export const EVIDENCED_TYPES: ReadonlySet<string> = new Set(['fix', 'funcionalidad']);

/** Whether the frontmatter is a change declared resolved: a fix or a functionality with `estado_cambio: resuelto`. */
export function isResolvedChange(frontmatter: Frontmatter): boolean {
  return EVIDENCED_TYPES.has(String(frontmatter['tipo'])) && frontmatter['estado_cambio'] === 'resuelto';
}

/** Leaving `resuelto` or `descartado`, or entering `descartado`, is a change of mind: it is explained with a reason (ADR-020). */
export function isChangeOfMind(before: unknown, after: unknown): boolean {
  if (before === after) return false;
  return before === 'resuelto' || before === 'descartado' || after === 'descartado';
}

/** The evidence fields a change lacks, in the order of `EVIDENCE_FIELDS`; empty when it is backed. */
export function missingEvidence(frontmatter: Frontmatter): string[] {
  return EVIDENCE_FIELDS.filter((field) => {
    const value = frontmatter[field];
    return Array.isArray(value) ? value.length === 0 : typeof value !== 'string' || value.trim() === '';
  });
}
