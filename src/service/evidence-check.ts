import type { Actor } from '../access/roles.ts';
import type { QuestionBody } from '../builder/ipc.ts';
import { BuilderAnswerError, BuilderOffError } from '../builder/supervisor.ts';
import { type DeclaredEvidence, type EvidenceResult, sameEvidence } from '../knowledge/evidence-cache.ts';
import { EVIDENCED_TYPES } from '../knowledge/evidence.ts';
import type { Entry } from '../knowledge/types.ts';
import { entryOrThrow, now, requireRole, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { normalizeRepoUrl, repositoryName } from './repositories.ts';
import { trackOperation } from './tracking.ts';

/**
 * Whether the commits a change declares are on its branch (SC-2026-020). The server does not ask GitLab: it asks the
 * builder it runs, which keeps the history of each repository it graphs. The result is a derived fact, kept apart
 * from the note: no commit in the vault, no change in the verification.
 */

/** How long the builder may take: it fetches the history of the branch first (light: commits only). */
const CHECK_MS = 5 * 60_000;
/** What was not found, or could not be reached, is checked again after a day. */
const RECHECK_MS = 24 * 3_600_000;

export type AskBuilder = (question: QuestionBody, timeoutMs: number) => Promise<unknown>;

/** The evidence an entry declares, when it is a change in code with repository, branch and commits. */
export function declaredEvidence(entry: Pick<Entry, 'type' | 'frontmatter'>): DeclaredEvidence | undefined {
  if (!EVIDENCED_TYPES.has(entry.type)) return undefined;
  const { repositorio, rama, commits } = entry.frontmatter;
  if (typeof repositorio !== 'string' || !repositorio.trim() || typeof rama !== 'string' || !rama.trim()) return undefined;
  const list = Array.isArray(commits) ? commits.map((commit) => String(commit).trim()).filter(Boolean) : [];
  return list.length ? { repositorio: repositorio.trim(), rama: rama.trim(), commits: list } : undefined;
}

/** What a summary says of an entry's evidence: its last result, or that it was not checked yet. */
export function evidenceOf(ctx: ServiceContext, entry: Entry): { estado: string; faltan?: string[]; motivo?: string; comprobada_en?: string } | undefined {
  const declared = declaredEvidence(entry);
  if (!declared) return undefined;
  const found = ctx.evidence.peek(entry.id);
  if (!found || !sameEvidence(found, declared)) return { estado: 'sin-comprobar' };
  return shown(found);
}

/** The address the builder knows the repository by: the one of the project's graphs, active, if any. */
export async function mirroredUrl(ctx: ServiceContext, entry: Entry, declared: Pick<DeclaredEvidence, 'repositorio'>): Promise<string | undefined> {
  const repos = (await ctx.graphConfig.read()).proyectos[entry.projectCode ?? '']?.repos ?? {};
  const wanted = normalizeRepoUrl(declared.repositorio);
  return Object.entries(repos).find(([url, repo]) => repo.activo && normalizeRepoUrl(url) === wanted)?.[0];
}

/** Asks the builder and keeps the answer: comprobada, no encontrada (with what is missing) or sin acceso (and why). */
export async function checkEvidence(ctx: ServiceContext, ask: AskBuilder, entry: Entry): Promise<EvidenceResult | undefined> {
  const declared = declaredEvidence(entry);
  if (!declared) return undefined;
  const at = now(ctx).toISOString();
  const base = { ...declared, comprobada_en: at };
  let found: EvidenceResult;
  const url = await mirroredUrl(ctx, entry, declared);
  if (!url) {
    found = {
      ...base,
      estado: 'sin-acceso',
      motivo: `${repositoryName(declared.repositorio)} no tiene espejo: actívelo en Proyecto → Grafos de ${entry.projectCode ?? 'su proyecto'}`,
    };
  } else {
    try {
      const answer = (await ask({ tipo: 'commits', url, rama: declared.rama, commits: declared.commits }, CHECK_MS)) as { faltan: string[] };
      found = answer.faltan.length ? { ...base, estado: 'no-encontrada', faltan: answer.faltan } : { ...base, estado: 'comprobada' };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (error instanceof BuilderAnswerError && /couldn't find remote ref|no es una rama/i.test(message)) {
        // The branch the entry names is not in GitLab: none of its commits is on it.
        found = { ...base, estado: 'no-encontrada', faltan: declared.commits, motivo: `la rama ${declared.rama} no existe en ${repositoryName(url)}` };
      } else {
        const why = error instanceof BuilderOffError ? 'el constructor está detenido' : `el constructor no pudo comprobarlo: ${message}`;
        found = { ...base, estado: 'sin-acceso', motivo: why };
      }
    }
  }
  await ctx.evidence.save(entry.id, found);
  return found;
}

/** «Comprobar ahora» (a reviewer): checks the entry's evidence and gives the result. */
export function checkEntryEvidence(ctx: ServiceContext, ask: AskBuilder, actor: Actor, id: string) {
  return trackOperation(ctx, actor, 'comprobar_evidencia', 'audited', async () => {
    requireRole(actor, 'revisor');
    const entry = entryOrThrow(ctx, actor, id);
    const found = await checkEvidence(ctx, ask, entry);
    if (!found) throw new KbError('INVALID_ARGUMENT', `${entry.id} no declara repositorio, rama y commits: no hay evidencia que comprobar`);
    return { value: shown(found), ids: [entry.id] };
  });
}

/** The last result of an entry's evidence (a reviewer). */
export function entryEvidence(ctx: ServiceContext, actor: Actor, id: string) {
  return trackOperation(ctx, actor, 'ver_evidencia', 'read', async () => {
    requireRole(actor, 'revisor');
    const entry = entryOrThrow(ctx, actor, id);
    const declared = declaredEvidence(entry);
    if (!declared) throw new KbError('INVALID_ARGUMENT', `${entry.id} no declara repositorio, rama y commits: no hay evidencia que comprobar`);
    const found = ctx.evidence.peek(entry.id);
    return { value: found && sameEvidence(found, declared) ? shown(found) : { estado: 'sin-comprobar' } };
  });
}

function shown(found: EvidenceResult) {
  return {
    estado: found.estado,
    ...(found.faltan?.length ? { faltan: found.faltan } : {}),
    ...(found.motivo ? { motivo: found.motivo } : {}),
    comprobada_en: found.comprobada_en,
  };
}

/**
 * The entries whose evidence is due: never checked, checked for other commits than the ones they declare now, or
 * not found or out of reach for a day. The server goes through them every hour, and after a write that touched them.
 */
export async function recheckEvidence(ctx: ServiceContext, ask: AskBuilder, only?: string): Promise<number> {
  const at = now(ctx).getTime();
  let checked = 0;
  for (const entry of ctx.deps.index.all()) {
    if (only !== undefined && entry.id !== only) continue;
    const declared = declaredEvidence(entry);
    if (!declared) continue;
    const found = ctx.evidence.peek(entry.id);
    const due = !found || !sameEvidence(found, declared) || (found.estado !== 'comprobada' && at - Date.parse(found.comprobada_en) >= RECHECK_MS);
    if (!due) continue;
    await checkEvidence(ctx, ask, entry);
    checked++;
  }
  return checked;
}

/**
 * A verdict «verificado» on a change whose commits were not found on its branch is refused (SC-2026-020): the
 * author fixes the branch or the commits, and it is checked again.
 */
export function assertEvidenceFound(ctx: ServiceContext, entry: Entry): void {
  const declared = declaredEvidence(entry);
  const found = declared ? ctx.evidence.peek(entry.id) : undefined;
  if (!declared || !found || !sameEvidence(found, declared) || found.estado !== 'no-encontrada') return;
  throw new KbError(
    'EVIDENCE_NOT_FOUND',
    `Los commits ${(found.faltan ?? []).join(', ')} no están en la rama ${declared.rama}: devuélvala a su autor para que corrija la evidencia`,
    { faltan: found.faltan ?? [] },
    'devolver',
  );
}
