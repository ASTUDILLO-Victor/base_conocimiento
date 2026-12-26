import type { Actor } from '../access/roles.ts';
import { linkTarget, serializeNote } from '../knowledge/note.ts';
import { type Entry, type Frontmatter, VERIFIABLE_TYPES } from '../knowledge/types.ts';
import { confidenceOf } from '../knowledge/verification.ts';
import { contentVersion } from '../vault/repository.ts';
import { assertValid, parseStoredNote, projectOrThrow, requireRole, today, touch, userLink, writeAndCommit, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { repositoryName } from './repositories.ts';
import { repositoriesOf } from './summaries.ts';
import { trackOperation } from './tracking.ts';

/**
 * The maturity and the closing of a project (SC-2026-064). The maturity is a checklist computed from what already
 * exists, six points, and its level is how many are met. Closing is guided: what blocks it (open proposals, entries in
 * verification), what it does (its repositories leave the builder, the stage goes to `retirado`) and a note, in one
 * commit. A retired project is still read and searched, marked; it takes no new entries, its pending work is no longer
 * counted as stalled, and it comes back only with an approved proposal to reactivate it.
 */

export const MATURITY_KEYS = ['modulos_con_verificada', 'decisiones_vigentes', 'documentos', 'grafo', 'mapa_bd', 'sin_pendientes'] as const;
export const CLOSING_NOTE = { min: 20, max: 1000 } as const;

/** Whether a project's card says it is retired. */
export function isRetired(project: Pick<Entry, 'frontmatter'> | undefined): boolean {
  return project?.frontmatter['estado_proyecto'] === 'retirado';
}

/** The codes of the retired projects. */
export function retiredProjects(ctx: ServiceContext): Set<string> {
  return new Set(
    ctx.deps.index
      .list({ types: ['proyecto'] })
      .filter((project) => isRetired(project))
      .map((project) => project.projectCode!),
  );
}

/** What a read of an entry of a retired project carries: the mark. */
export function retiredMark(ctx: ServiceContext, entry: Pick<Entry, 'projectCode' | 'type'>): { proyecto_retirado?: true } {
  if (entry.type === 'proyecto' || !entry.projectCode) return {};
  return isRetired(ctx.deps.index.projectEntry(entry.projectCode)) ? { proyecto_retirado: true } : {};
}

/** The six points of the maturity of a project, each met or not, with its count and the list that resolves it. */
export function maturity(ctx: ServiceContext, actor: Actor, projectCode: string) {
  return trackOperation(ctx, actor, 'madurez_proyecto', 'read', async () => {
    requireRole(actor, 'revisor');
    const code = projectOrThrow(ctx, actor, projectCode).projectCode!;
    const live = ctx.deps.index.list({ project: code, activeOnly: true });
    const modules = live.filter((entry) => entry.type === 'modulo');
    const verified = live.filter((entry) => entry.type !== 'modulo' && confidenceOf(entry) === 'verificada');
    const covered = modules.filter((module) =>
      verified.some(
        (entry) =>
          entry.moduleId === module.id ||
          (Array.isArray(entry.frontmatter['afecta']) && (entry.frontmatter['afecta'] as unknown[]).some((link) => linkTarget(link) === module.id)),
      ),
    );
    const decisions = live.filter((entry) => entry.type === 'decision' && entry.frontmatter['estado_decision'] === 'aceptada');
    const documents = live.filter((entry) => entry.type === 'documento');
    const graphs = (await ctx.graphs.list(code)).length;
    const tables = live.filter((entry) => entry.type === 'tabla');
    const pending = live.filter((entry) => VERIFIABLE_TYPES.includes(entry.type) && entry.frontmatter['verificacion'] === 'pendiente');
    const puntos = [
      {
        clave: 'modulos_con_verificada',
        cumple: modules.length > 0 && covered.length === modules.length,
        valor: covered.length,
        total: modules.length,
        enlace: `/proyectos/${code}`,
      },
      { clave: 'decisiones_vigentes', cumple: decisions.length > 0, valor: decisions.length, enlace: `/entradas?proyecto=${code}&tipo=decision` },
      { clave: 'documentos', cumple: documents.length > 0, valor: documents.length, enlace: `/documentos?proyecto=${code}` },
      { clave: 'grafo', cumple: graphs > 0, valor: graphs, enlace: '/grafos' },
      { clave: 'mapa_bd', cumple: tables.length > 0, valor: tables.length, enlace: `/proyectos/${code}` },
      { clave: 'sin_pendientes', cumple: pending.length === 0, valor: pending.length, enlace: `/verificacion?proyecto=${code}` },
    ];
    return { value: { proyecto: code, puntos, nivel: puntos.filter((point) => point.cumple).length } };
  });
}

/** What blocks closing a project: its open proposals and its entries in verification, each with its link. */
function blockers(ctx: ServiceContext, code: string) {
  const proposals = ctx.deps.index
    .list({ project: code, types: ['propuesta'] })
    .filter((entry) => entry.frontmatter['estado_propuesta'] === 'pendiente')
    .map((entry) => ({ id: entry.id, titulo: entry.title, motivo: 'propuesta abierta', enlace: `/propuestas/${entry.id}` }));
  const pending = ctx.deps.index
    .list({ project: code, types: [...VERIFIABLE_TYPES], verification: 'pendiente', activeOnly: true })
    .filter((entry) => entry.type !== 'proyecto')
    .map((entry) => ({ id: entry.id, titulo: entry.title, motivo: 'en verificación', enlace: `/entradas/${entry.id}` }));
  return [...proposals, ...pending];
}

/** What closing would do, before confirming it: what blocks it and its steps. Of an administrator. */
export function closingPlan(ctx: ServiceContext, actor: Actor, projectCode: string) {
  return trackOperation(ctx, actor, 'ver_cierre', 'read', async () => {
    requireRole(actor, 'admin');
    const project = projectOrThrow(ctx, actor, projectCode);
    const code = project.projectCode!;
    const repos = repositoriesOf(project).map(repositoryName);
    return {
      value: {
        proyecto: code,
        retirado: isRetired(project),
        bloqueos: blockers(ctx, code),
        pasos: [
          repos.length
            ? `Sus repositorios (${repos.join(', ')}) salen del constructor: su grafo deja de reconstruirse.`
            : 'No tiene repositorios en el constructor.',
          'La etapa pasa a «retirado» en un solo commit: sus entradas se siguen leyendo y buscando, marcadas, y no recibe entradas nuevas.',
          'La nota de cierre queda en la ficha y en su historial.',
        ],
      },
    };
  });
}

/** Closes a project: with nothing pending, the stage goes to `retirado` with the closing note, in one commit. */
export function closeProject(ctx: ServiceContext, actor: Actor, projectCode: string, nota: string) {
  return trackOperation(ctx, actor, 'cerrar_proyecto', 'write', async () => {
    requireRole(actor, 'admin');
    const project = projectOrThrow(ctx, actor, projectCode);
    const code = project.projectCode!;
    const note = nota.trim();
    if (note.length < CLOSING_NOTE.min || note.length > CLOSING_NOTE.max) {
      const message = `La nota de cierre dice el motivo y quién lo reemplaza, si algo lo reemplaza: de ${CLOSING_NOTE.min} a ${CLOSING_NOTE.max} caracteres`;
      throw new KbError('INVALID_ARGUMENT', message, { problemas: [{ campo: 'nota', mensaje: message }] });
    }
    if (isRetired(project)) throw new KbError('INVALID_ARGUMENT', `El proyecto ${code} ya está retirado`);
    const pending = blockers(ctx, code);
    if (pending.length) {
      throw new KbError('PROJECT_HAS_PENDING', `El proyecto ${code} tiene ${pending.length} cosa(s) pendiente(s): resuélvalas o archívelas antes de cerrarlo`, {
        bloqueos: pending,
      });
    }
    const result = await ctx.mutex.run(async () => {
      const raw = await ctx.deps.repo.read(project.path);
      if (raw === undefined) throw new KbError('NOT_FOUND', `La ficha ${project.id} ya no existe`);
      const stored = parseStoredNote(project.id, raw);
      const frontmatter: Frontmatter = { ...stored.frontmatter, estado_proyecto: 'retirado', cierre: { fecha: today(ctx), por: userLink(actor), nota: note } };
      touch(ctx, actor, frontmatter);
      const next = { frontmatter, body: stored.body };
      assertValid(ctx, project.path, next);
      const updated = serializeNote(next.frontmatter, next.body);
      const commit = await writeAndCommit(ctx, actor, [{ path: project.path, raw: updated, before: raw }], `kb(cerrar): ${project.id} retirado`, 'cerrar');
      return { commit, version: contentVersion(updated) };
    });
    return { value: { proyecto: code, estado_proyecto: 'retirado' as const, ...result }, ids: [project.id], commit: result.commit };
  });
}
