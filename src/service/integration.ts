import type { Actor } from '../access/roles.ts';
import { BuilderAnswerError, BuilderOffError } from '../builder/supervisor.ts';
import { type DeclaredIntegration, type IntegrationResult, sameIntegration } from '../knowledge/integration-cache.ts';
import { linkTarget } from '../knowledge/note.ts';
import type { Entry } from '../knowledge/types.ts';
import { entryOrThrow, now, requireRole, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { type AskBuilder, declaredEvidence, mirroredUrl } from './evidence-check.ts';
import { repositoryName } from './repositories.ts';
import { trackOperation } from './tracking.ts';

/**
 * Whether a verified change reached the main branch (SC-2026-045): the last step of the cycle, after QA. The server asks
 * the builder, as for the evidence, whether the commits the change declares are on the main branch of its module (or, if
 * the module does not say one, of its project): the same commits, or equivalent ones after a cherry-pick or a rebase. A
 * derived fact: it writes nothing in the note and does not touch the verdict.
 */

/** How long the builder may take: it fetches the main branch's history first. */
const CHECK_MS = 5 * 60_000;
/** What did not reach it yet, or could not be checked, is asked again after an hour. */
const RECHECK_MS = 3_600_000;

/** The main branch a change should reach: its module's, through `modulo` or what it affects, or its project's. */
export function mainBranchOf(ctx: ServiceContext, entry: Entry): string | undefined {
  const { index } = ctx.deps;
  const links = [entry.frontmatter['modulo'], ...(Array.isArray(entry.frontmatter['afecta']) ? entry.frontmatter['afecta'] : [])];
  for (const link of links) {
    let target = index.get(index.resolveLink(linkTarget(link) ?? String(link ?? '')) ?? '');
    // An option belongs to its module.
    if (target?.type === 'opcion' || target?.type === 'opcion-nueva')
      target = index.get(index.resolveLink(linkTarget(target.frontmatter['modulo']) ?? '') ?? '');
    const branch = target?.type === 'modulo' ? target.frontmatter['rama_principal'] : undefined;
    if (typeof branch === 'string' && branch.trim()) return branch.trim();
  }
  const project = entry.projectCode ? index.projectEntry(entry.projectCode) : undefined;
  const branch = project?.frontmatter['rama_principal'];
  return typeof branch === 'string' && branch.trim() ? branch.trim() : undefined;
}

/** What a verified change asks to be checked; undefined when it is no verified change with evidence. */
function declaredIntegration(ctx: ServiceContext, entry: Entry): (DeclaredIntegration & { rama: string }) | undefined {
  if (entry.frontmatter['verificacion'] !== 'verificado') return undefined;
  const evidence = declaredEvidence(entry);
  if (!evidence) return undefined;
  return { repositorio: evidence.repositorio, rama: evidence.rama, rama_principal: mainBranchOf(ctx, entry) ?? '', commits: evidence.commits };
}

/** What a summary says of a change's integration: its last result, not checked yet, or nothing when it does not apply. */
export function integrationOf(
  ctx: ServiceContext,
  entry: Entry,
): { estado: string; faltan?: string[]; equivalentes?: Array<{ commit: string; en: string }>; motivo?: string; comprobada_en?: string } | undefined {
  const declared = declaredIntegration(ctx, entry);
  if (!declared) return undefined;
  const found = ctx.integration.peek(entry.id);
  if (!found || !sameIntegration(found, declared)) return { estado: 'sin-comprobar' };
  return shown(found);
}

function shown(found: IntegrationResult) {
  return {
    estado: found.estado,
    ...(found.faltan?.length ? { faltan: found.faltan } : {}),
    ...(found.equivalentes?.length ? { equivalentes: found.equivalentes } : {}),
    ...(found.motivo ? { motivo: found.motivo } : {}),
    comprobada_en: found.comprobada_en,
  };
}

/** Asks the builder and keeps the answer: integrada, pendiente (with what is missing), sin rama principal or sin acceso. */
export async function checkIntegration(ctx: ServiceContext, ask: AskBuilder, entry: Entry): Promise<IntegrationResult | undefined> {
  const declared = declaredIntegration(ctx, entry);
  if (!declared) return undefined;
  const base = { repositorio: declared.repositorio, rama_principal: declared.rama_principal, commits: declared.commits, comprobada_en: now(ctx).toISOString() };
  let found: IntegrationResult;
  const url = declared.rama_principal ? await mirroredUrl(ctx, entry, declared) : undefined;
  if (!declared.rama_principal) {
    found = {
      ...base,
      estado: 'sin-rama-principal',
      motivo: `ni el módulo ni el proyecto ${entry.projectCode ?? ''} dicen su rama principal: complétela en su ficha`,
    };
  } else if (!url) {
    found = {
      ...base,
      estado: 'sin-acceso',
      motivo: `${repositoryName(declared.repositorio)} no tiene espejo: actívelo en Proyecto → Grafos de ${entry.projectCode ?? 'su proyecto'}`,
    };
  } else {
    try {
      const answer = (await ask({ tipo: 'integracion', url, rama: declared.rama_principal, origen: declared.rama, commits: declared.commits }, CHECK_MS)) as {
        faltan: string[];
        equivalentes?: Array<{ commit: string; en: string }>;
      };
      const equivalentes = answer.equivalentes?.length ? { equivalentes: answer.equivalentes } : {};
      found = answer.faltan.length
        ? { ...base, estado: 'pendiente', faltan: answer.faltan, ...equivalentes }
        : { ...base, estado: 'integrada', ...equivalentes };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const why =
        error instanceof BuilderOffError
          ? 'el constructor está detenido'
          : error instanceof BuilderAnswerError && /couldn't find remote ref|no es una rama/i.test(message)
            ? `la rama principal ${declared.rama_principal} no existe en ${repositoryName(url)}`
            : `el constructor no pudo comprobarlo: ${message}`;
      found = { ...base, estado: 'sin-acceso', motivo: why };
    }
  }
  await ctx.integration.save(entry.id, found);
  return found;
}

/**
 * The verified changes whose integration is due: never checked, checked for other commits or another main branch, or
 * not integrated an hour after the last time. An integrated one is not asked again. `only` checks a single entry.
 */
export async function recheckIntegration(ctx: ServiceContext, ask: AskBuilder, only?: string): Promise<number> {
  const at = now(ctx).getTime();
  let checked = 0;
  for (const entry of ctx.deps.index.all()) {
    if (only !== undefined && entry.id !== only) continue;
    const declared = declaredIntegration(ctx, entry);
    if (!declared) continue;
    const found = ctx.integration.peek(entry.id);
    const due = !found || !sameIntegration(found, declared) || (found.estado !== 'integrada' && at - Date.parse(found.comprobada_en) >= RECHECK_MS);
    if (!due) continue;
    await checkIntegration(ctx, ask, entry);
    checked++;
  }
  return checked;
}

/** «Comprobar ahora» (a reviewer): checks whether the verified change reached the main branch. */
export function checkEntryIntegration(ctx: ServiceContext, ask: AskBuilder, actor: Actor, id: string) {
  return trackOperation(ctx, actor, 'comprobar_integracion', 'audited', async () => {
    requireRole(actor, 'revisor');
    const entry = entryOrThrow(ctx, actor, id);
    const found = await checkIntegration(ctx, ask, entry);
    if (!found)
      throw new KbError('INVALID_ARGUMENT', `${entry.id} no es un cambio verificado con repositorio, rama y commits: no hay integración que comprobar`);
    return { value: shown(found), ids: [entry.id] };
  });
}

/** The last result of a change's integration (a reviewer). */
export function entryIntegration(ctx: ServiceContext, actor: Actor, id: string) {
  return trackOperation(ctx, actor, 'ver_integracion', 'read', async () => {
    requireRole(actor, 'revisor');
    const entry = entryOrThrow(ctx, actor, id);
    const found = integrationOf(ctx, entry);
    if (!found)
      throw new KbError('INVALID_ARGUMENT', `${entry.id} no es un cambio verificado con repositorio, rama y commits: no hay integración que comprobar`);
    return { value: found };
  });
}
