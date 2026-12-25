import type { Actor } from '../access/roles.ts';
import { linkTarget, serializeNote, wikilink } from '../knowledge/note.ts';
import { INACTIVE_STATES, type Entry, type Frontmatter } from '../knowledge/types.ts';
import { confidenceOf } from '../knowledge/verification.ts';
import { contentVersion } from '../vault/repository.ts';
import { assertValid, parseStoredNote, projectOrThrow, requireRole, touch, writeAndCommit, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { trackOperation } from './tracking.ts';

/**
 * The route of induction of a project (SC-2026-061): an ordered list of up to 15 entries or documents of the project that
 * whoever arrives reads first, each with a line of why. It lives in the project's card (`ruta_induccion`); an
 * administrator or a reviewer of the project changes it, without a proposal: it is an order of reading, not knowledge.
 * A suggestion is built from the architecture, the decisions in force, the most read verified entries and the manuals,
 * and never saved by itself. An item retired, archived or deleted is marked in the route and shown in Salud.
 */

export const ROUTE_MAX = 15;
export const WHY_MAX = 160;
/** What is never part of a route: what is not knowledge of the project. */
const NOT_IN_ROUTE = new Set(['proyecto', 'indice', 'usuario', 'propuesta', 'solicitud']);

export interface RouteItem {
  entrada: string;
  por_que?: string | undefined;
}

/** The items of a project's card, as IDs. */
export function routeOf(project: Pick<Entry, 'frontmatter'>): RouteItem[] {
  const value = project.frontmatter['ruta_induccion'];
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const id = linkTarget((item as Record<string, unknown>)['entrada']);
    const why = (item as Record<string, unknown>)['por_que'];
    return id ? [{ entrada: id, ...(typeof why === 'string' && why ? { por_que: why } : {}) }] : [];
  });
}

/** Whether an entry of a route is still to be read: it exists and is not retired, archived nor a replaced decision. */
function current(entry: Entry | undefined): boolean {
  if (!entry) return false;
  if (INACTIVE_STATES.has(String(entry.frontmatter['estado']))) return false;
  return !['reemplazada', 'rechazada'].includes(String(entry.frontmatter['estado_decision'] ?? ''));
}

/** The route as it is shown: each item with its title, type and state, and whether it is still to be read. */
export function routeView(ctx: ServiceContext, project: Pick<Entry, 'frontmatter'>) {
  return routeOf(project).map((item) => {
    const entry = ctx.deps.index.get(item.entrada);
    const replacement = entry ? ctx.deps.index.resolveLink(linkTarget(entry.frontmatter['reemplazada_por']) ?? '') : undefined;
    const vigente = current(entry);
    return {
      entrada: item.entrada,
      ...(item.por_que ? { por_que: item.por_que } : {}),
      ...(entry ? { titulo: entry.title, tipo: entry.type, estado: String(entry.frontmatter['estado'] ?? 'vigente') } : { estado: 'eliminada' }),
      vigente,
      ...(!vigente ? { aviso: replacement ? `ya no vigente: ver ${replacement}` : 'ya no vigente' } : {}),
      ...(!vigente && replacement ? { reemplazada_por: replacement } : {}),
    };
  });
}

/** Why a route cannot be saved, item by item; nothing when it can. */
function routeProblems(ctx: ServiceContext, code: string, items: readonly RouteItem[]): Array<{ campo: string; mensaje: string }> {
  const problems: Array<{ campo: string; mensaje: string }> = [];
  if (items.length > ROUTE_MAX) problems.push({ campo: 'ruta_induccion', mensaje: `La ruta lleva hasta ${ROUTE_MAX} elementos: tiene ${items.length}` });
  const seen = new Set<string>();
  items.forEach((item, index) => {
    const where = `ruta_induccion[${index}]`;
    const id = item.entrada.trim();
    const entry = ctx.deps.index.get(id);
    if (!entry) problems.push({ campo: where, mensaje: `${id} no existe` });
    else if (entry.projectCode !== code) problems.push({ campo: where, mensaje: `${id} es de otro proyecto (${entry.projectCode ?? 'ninguno'})` });
    else if (NOT_IN_ROUTE.has(entry.type)) problems.push({ campo: where, mensaje: `${id} es ${entry.type}: la ruta lleva entradas o documentos` });
    if (seen.has(id)) problems.push({ campo: where, mensaje: `${id} está repetida` });
    seen.add(id);
    if ((item.por_que ?? '').trim().length > WHY_MAX) problems.push({ campo: where, mensaje: `El porqué de ${id} pasa de ${WHY_MAX} caracteres` });
  });
  return problems;
}

/** Saves the route of a project: an administrator or a reviewer of the project, in one commit on its card. */
export function setRoute(ctx: ServiceContext, actor: Actor, projectCode: string, items: readonly RouteItem[]) {
  return trackOperation(ctx, actor, 'cambiar_ruta', 'write', async () => {
    requireRole(actor, 'revisor');
    const project = projectOrThrow(ctx, actor, projectCode);
    const code = project.projectCode!;
    const problems = routeProblems(ctx, code, items);
    if (problems.length) throw new KbError('INVALID_ARGUMENT', problems.map((problem) => problem.mensaje).join('; '), { problemas: problems });
    const route = items.map((item) => ({ entrada: wikilink(item.entrada.trim()), ...(item.por_que?.trim() ? { por_que: item.por_que.trim() } : {}) }));
    const result = await ctx.mutex.run(async () => {
      const raw = await ctx.deps.repo.read(project.path);
      if (raw === undefined) throw new KbError('NOT_FOUND', `La ficha ${project.id} ya no existe`);
      const note = parseStoredNote(project.id, raw);
      const frontmatter: Frontmatter = { ...note.frontmatter };
      if (route.length) frontmatter['ruta_induccion'] = route;
      else delete frontmatter['ruta_induccion'];
      touch(ctx, actor, frontmatter);
      const next = { frontmatter, body: note.body };
      assertValid(ctx, project.path, next);
      const updated = serializeNote(next.frontmatter, next.body);
      const commit = await writeAndCommit(
        ctx,
        actor,
        [{ path: project.path, raw: updated, before: raw }],
        `kb(ruta): ${project.id} ruta de inducción (${route.length})`,
        'ruta',
      );
      return { commit, version: contentVersion(updated) };
    });
    return { value: { proyecto: code, elementos: route.length, ...result }, ids: [project.id], commit: result.commit };
  });
}

/**
 * A route to start from, never saved: the architecture, the decisions in force, the verified entries most read and the
 * manuals of the project, each with a line of why, up to 15.
 */
export function suggestRoute(ctx: ServiceContext, actor: Actor, projectCode: string) {
  return trackOperation(ctx, actor, 'sugerir_ruta', 'read', async () => {
    requireRole(actor, 'revisor');
    const code = projectOrThrow(ctx, actor, projectCode).projectCode!;
    const live = ctx.deps.index.list({ project: code, activeOnly: true }).filter((entry) => current(entry) && !NOT_IN_ROUTE.has(entry.type));
    const reads = await ctx.usage.allReads();
    const picked: Array<{ entrada: string; titulo: string; tipo: string; por_que: string }> = [];
    const add = (entries: Entry[], why: string) => {
      for (const entry of entries)
        if (!picked.some((one) => one.entrada === entry.id)) picked.push({ entrada: entry.id, titulo: entry.title, tipo: entry.type, por_que: why });
    };
    add(
      live.filter((entry) => entry.type === 'arquitectura'),
      'Cómo está armado el proyecto',
    );
    add(
      live.filter((entry) => entry.type === 'decision' && entry.frontmatter['estado_decision'] === 'aceptada'),
      'Una decisión vigente que hay que respetar',
    );
    add(
      live
        .filter((entry) => confidenceOf(entry) === 'verificada' && (reads[entry.id]?.lecturas ?? 0) > 0)
        .sort((a, b) => (reads[b.id]?.lecturas ?? 0) - (reads[a.id]?.lecturas ?? 0) || a.id.localeCompare(b.id))
        .slice(0, 5),
      'De lo más consultado del proyecto, verificado',
    );
    add(
      live.filter((entry) => entry.type === 'documento' && entry.frontmatter['clase'] === 'manual'),
      'El manual del proyecto',
    );
    return { value: { proyecto: code, sugerencia: picked.slice(0, ROUTE_MAX) } };
  });
}

/** The routes of the projects the actor reaches that have one: what «Mi cuenta» shows to every role. */
export function myRoutes(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'mis_rutas', 'read', async () => {
    const projects = ctx.deps.index.list({ projects: actor.projects, types: ['proyecto'], activeOnly: true });
    const rutas = projects
      .filter((project) => routeOf(project).length)
      .map((project) => ({ proyecto: project.projectCode!, titulo: project.title, ruta: routeView(ctx, project) }))
      .sort((a, b) => a.proyecto.localeCompare(b.proyecto));
    return { value: { rutas } };
  });
}

/** The projects whose route has items no longer to be read, with those items: a check of Salud. */
export function staleRouteItems(ctx: ServiceContext, entries: readonly Entry[]): Array<{ proyecto: string; elementos: string[] }> {
  return entries
    .filter((entry) => entry.type === 'proyecto' && routeOf(entry).length)
    .map((project) => ({
      proyecto: project.projectCode!,
      elementos: routeView(ctx, project)
        .filter((item) => !item.vigente)
        .map((item) => item.entrada),
    }))
    .filter((item) => item.elementos.length)
    .sort((a, b) => a.proyecto.localeCompare(b.proyecto));
}
