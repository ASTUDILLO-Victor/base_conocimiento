import { hasRole, type Actor } from '../access/roles.ts';
import { linkTarget } from '../knowledge/note.ts';
import { type Entry, isIntegrationDraft } from '../knowledge/types.ts';

/**
 * Whether `actor` sees a draft written from a merge (SC-2026-060): its responsible and the reviewers. Anyone sees what is
 * no such draft.
 */
export function seesDraft(actor: Pick<Actor, 'user' | 'role'>, entry: Pick<Entry, 'frontmatter'>): boolean {
  if (!isIntegrationDraft(entry.frontmatter)) return true;
  return hasRole(actor.role, 'revisor') || linkTarget(entry.frontmatter['responsable']) === `USR-${actor.user}`;
}

/** What a listing says of a draft from a merge, so `/kb:cerrar` finds it by its branch or its commits. */
export function draftFields(entry: Pick<Entry, 'frontmatter'>): { borrador?: true; rama?: string; commits?: string[] } {
  if (!isIntegrationDraft(entry.frontmatter)) return {};
  const { rama, commits } = entry.frontmatter;
  return { borrador: true, ...(typeof rama === 'string' ? { rama } : {}), commits: Array.isArray(commits) ? commits.map(String) : [] };
}
