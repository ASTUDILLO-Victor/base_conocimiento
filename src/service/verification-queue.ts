import { createHash } from 'node:crypto';
import type { Actor } from '../access/roles.ts';
import { REVIEWED_TYPES } from '../knowledge/freshness.ts';
import { linkTarget, serializeNote, type ParsedNote } from '../knowledge/note.ts';
import { typesOfClass, VERIFICATION_CLASSES, type Entry, type EntryType, type Frontmatter, type VerificationClass } from '../knowledge/types.ts';
import { contentVersion } from '../vault/repository.ts';
import type { EntryFilter } from '../vault/search-index.ts';
import {
  assertValid,
  now,
  parseStoredNote,
  projectOrThrow,
  requirePerson,
  requireRole,
  today,
  userLink,
  writeAndCommit,
  type ServiceContext,
  type VaultWrite,
} from './context.ts';
import type { EntryReport } from '../usage/usage.ts';
import { KbError } from './errors.ts';
import { authorOf, createdDay, daysSinceDay, paginate } from './summaries.ts';
import { trackOperation } from './tracking.ts';
import { evidenceOf } from './evidence-check.ts';
import { assignments, assignmentView } from './assignments.ts';
import { pendingProposalsByEntry } from './proposals.ts';
import { openReportsByEntry } from './usage.ts';
import { tableChangesByEntry } from './db-map-imports.ts';
import { type Criticality, entryReviewDate, entryReviewDue, projectCriticality } from './review-period.ts';

/**
 * The verification queue by class (SC-2026-018). **Knowledge** waits for a reviewer who opens each entry, the oldest
 * first. The **catalog**, mostly loaded in batches, is accepted by group (project, module, author and day of creation)
 * once the reviewer opened a sample the server chose: all of it in one commit. What is obsolete or archived is out.
 */

/** The waits a reviewer filters by, in days: more than a week, two, a month. */
export const WAIT_STEPS = [7, 14, 30] as const;

/** Where a wait counts from (SC-2026-050): the day the entry entered the base, or the day a change was resolved. */
export type WaitFrom = 'creacion' | 'resolucion';

/** What a queue selects, before its pages: the list of the panel and the numbers Inicio and Salud count with it. */
export interface QueueSelection {
  clase: VerificationClass;
  project?: string | undefined;
  modulo?: string | undefined;
  autor?: string | undefined;
  tipo?: EntryType[] | undefined;
  estado?: string[] | undefined;
  espera_min?: number | undefined;
  /** Only the changes whose commits the builder did not find on their branch (SC-2026-020). */
  evidencia?: 'no-encontrada' | undefined;
  espera_desde?: WaitFrom | undefined;
}

/** The order of a queue (SC-2026-062): by priority, or the oldest first as before. */
export const QUEUE_ORDERS = ['prioridad', 'antiguedad'] as const;
export type QueueOrder = (typeof QUEUE_ORDERS)[number];

export interface QueueInput extends QueueSelection {
  cursor?: string | undefined;
  limit: number;
  orden?: QueueOrder | undefined;
}

/** How a fix's severity weighs in the priority: critical three times the weight, high two, medium one. */
const SEVERITY_LEVEL: Readonly<Record<string, number>> = { critica: 3, alta: 2, media: 1, baja: 0 };
const SEVERITY_REASON: Readonly<Record<string, string>> = { critica: 'crítica', alta: 'severidad alta', media: 'severidad media' };
/** How the criticality of the project weighs: high two times, medium or none one, low none. */
const CRITICALITY_LEVEL: Readonly<Record<Criticality, number>> = { alta: 2, media: 1, baja: 0 };

/** Where an entry goes in the queue, and why it is up there (SC-2026-062). */
export interface Priority {
  prioridad: number;
  motivo: string[];
}

const counted = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

/**
 * The priority of an entry that waits for a verdict: its reads of the last 30 days, its open reports, the severity of a
 * fix, the criticality of its project and the days it has been waiting, each with its weight of the configuration.
 * The days make sure nothing stays at the bottom forever.
 */
export function priorityOf(ctx: ServiceContext, entry: Entry, use: { reads: number; reports: number; waiting: number }): Priority {
  const weights = ctx.deps.config.verificacion.pesos;
  const severity = String(entry.frontmatter['severidad'] ?? '');
  const severityLevel = SEVERITY_LEVEL[severity] ?? 0;
  const criticality = projectCriticality(ctx, entry.projectCode);
  const criticalityLevel = criticality ? CRITICALITY_LEVEL[criticality] : CRITICALITY_LEVEL.media;
  const prioridad =
    use.reads * weights.lecturas +
    use.reports * weights.reporte +
    severityLevel * weights.severidad +
    criticalityLevel * weights.criticidad +
    use.waiting * weights.dia;
  const motivo = [
    ...(severityLevel && SEVERITY_REASON[severity] ? [SEVERITY_REASON[severity]] : []),
    ...(use.reads ? [counted(use.reads, 'lectura', 'lecturas')] : []),
    ...(use.reports ? [counted(use.reports, 'reporte abierto', 'reportes abiertos')] : []),
    ...(criticality === 'alta' ? ['proyecto de criticidad alta'] : []),
    ...(use.waiting ? [counted(use.waiting, 'día en espera', 'días en espera')] : []),
  ];
  return { prioridad, motivo };
}

/** The day a change was resolved: `fecha_resolucion`, or its last update without one (the rule of Salud, SC-2026-031). */
function resolvedDay(entry: Entry): string {
  const day = entry.frontmatter['fecha_resolucion'] ?? entry.frontmatter['actualizado'];
  return (typeof day === 'string' ? day : (entry.updated ?? '')).slice(0, 10);
}

/** The day a wait counts from. */
function waitStart(entry: Entry, from: WaitFrom): string {
  return from === 'resolucion' ? resolvedDay(entry) : createdDay(entry);
}

/** Whole days an entry has been waiting: since it entered the base, or since it was resolved. */
export function waitingDays(entry: Entry, at: Date, from: WaitFrom = 'creacion'): number {
  return daysSinceDay(waitStart(entry, from), at);
}

function stateOf(entry: Entry): unknown {
  return entry.frontmatter['estado_cambio'] ?? entry.frontmatter['estado_decision'] ?? entry.frontmatter['estado'];
}

function assertTypesOfClass(kind: VerificationClass, types: readonly EntryType[] | undefined): void {
  const allowed = typesOfClass(kind);
  const outside = (types ?? []).filter((type) => !allowed.includes(type));
  if (outside.length) {
    throw new KbError('INVALID_ARGUMENT', `${outside.join(', ')} no ${outside.length === 1 ? 'es' : 'son'} de la clase ${kind}: ${allowed.join(', ')}`);
  }
}

type QueueFilter = { project?: string | undefined; modulo?: string | undefined; tipo?: readonly EntryType[] | undefined; estado?: string[] | undefined };

/**
 * What waits for a verdict in a class, current only, within what the actor may read. In the knowledge, also
 * what a consumer reported as wrong or old and no verdict attended yet (SC-2026-034), whatever its verdict.
 */
function pendingOf(
  ctx: ServiceContext,
  actor: Actor | Pick<Actor, 'projects'>,
  kind: VerificationClass,
  filter: QueueFilter,
  reported: ReadonlyMap<string, unknown>,
): Entry[] {
  const listed = (verification?: 'pendiente') =>
    ctx.deps.index.list({
      projects: actor.projects,
      ...(filter.project ? { project: filter.project } : {}),
      types: filter.tipo?.length ? [...filter.tipo] : [...typesOfClass(kind)],
      ...(filter.modulo ? { moduleId: filter.modulo } : {}),
      ...(filter.estado?.length ? { states: filter.estado } : {}),
      ...(verification ? { verification } : {}),
      activeOnly: true,
    });
  const pending = listed('pendiente');
  if (kind !== 'conocimiento' || reported.size === 0) return pending;
  const waiting = new Set(pending.map((entry) => entry.id));
  return [...pending, ...listed().filter((entry) => reported.has(entry.id) && !waiting.has(entry.id))];
}

/**
 * What waits for a verdict in both classes, with the filters of a list (SC-2026-027): what Entradas shows as
 * «Pendientes», the same selection the queue counts (verifiable types, current, plus what was reported).
 */
export async function pendingEntries(ctx: ServiceContext, filter: EntryFilter): Promise<Entry[]> {
  const reported = await openReportsByEntry(ctx);
  const scope = { projects: filter.projects ?? 'all' };
  return VERIFICATION_CLASSES.flatMap((kind) => {
    const types = filter.types?.length ? filter.types.filter((type) => typesOfClass(kind).includes(type)) : undefined;
    if (types && !types.length) return [];
    return pendingOf(ctx, scope, kind, { project: filter.project, modulo: filter.moduleId, tipo: types, estado: filter.states }, reported);
  }).filter((entry) => ctx.deps.index.matches(entry, { tags: filter.tags, updatedSince: filter.updatedSince }));
}

/** How many entries of each class wait for the actor (reported knowledge included): what Inicio and the menu count. */
export async function pendingCounts(ctx: ServiceContext, actor: Pick<Actor, 'projects'>): Promise<{ conocimiento: number; catalogo: number }> {
  const reported = await openReportsByEntry(ctx);
  return { conocimiento: pendingOf(ctx, actor, 'conocimiento', {}, reported).length, catalogo: pendingOf(ctx, actor, 'catalogo', {}, reported).length };
}

/**
 * The verified knowledge whose day to be reviewed again came (SC-2026-035), within what the actor may read, current
 * only: the one that came due first goes first.
 */
function dueEntries(ctx: ServiceContext, actor: Pick<Actor, 'projects'>, project?: string): Entry[] {
  const day = today(ctx);
  return ctx.deps.index
    .list({ projects: actor.projects, ...(project ? { project } : {}), types: [...REVIEWED_TYPES], activeOnly: true })
    .filter((entry) => entryReviewDue(ctx, entry, day))
    .sort((a, b) => (entryReviewDate(ctx, a) ?? '').localeCompare(entryReviewDate(ctx, b) ?? '') || a.id.localeCompare(b.id));
}

/** What each tab of Verificación counts: the two classes of the queue and what is due for review again. */
async function tabCounts(ctx: ServiceContext, actor: Actor): Promise<{ conocimiento: number; catalogo: number; revision: number }> {
  return { ...(await pendingCounts(ctx, actor)), revision: dueEntries(ctx, actor).length };
}

export interface ReviewInput {
  project?: string | undefined;
  cursor?: string | undefined;
  limit: number;
}

/** The user of a link to a user (`[[USR-ana|Ana]]` → `ana`). */
function userOf(link: unknown): string | undefined {
  const target = linkTarget(link);
  return target?.startsWith('USR-') ? target.slice(4) : target;
}

/**
 * «Para revisar de nuevo» (SC-2026-035): the verified knowledge due for review, with who verified it, when, and the
 * day it came due. The reviewer opens it and gives the verdict again: «Verificado» with its note says it still holds.
 */
export function reviewQueue(ctx: ServiceContext, actor: Actor, input: ReviewInput) {
  return trackOperation(ctx, actor, 'cola_revision', 'read', async () => {
    requireRole(actor, 'revisor');
    const project = input.project ? projectOrThrow(ctx, actor, input.project).projectCode : undefined;
    const entries = dueEntries(ctx, actor, project);
    const { page, next_cursor } = paginate(entries, input.cursor, input.limit);
    return {
      value: {
        total: entries.length,
        results: page.map((entry) => {
          const by = userOf(entry.frontmatter['verificado_por']);
          return {
            id: entry.id,
            titulo: entry.title,
            tipo: entry.type,
            proyecto: entry.projectCode,
            ...(entry.moduleId ? { modulo: entry.moduleId } : {}),
            ...(by ? { verificado_por: by } : {}),
            fecha_verificacion: String(entry.frontmatter['fecha_verificacion']),
            revisar_en: entryReviewDate(ctx, entry),
            version: entry.version,
          };
        }),
        next_cursor,
        por_clase: await tabCounts(ctx, actor),
      },
    };
  });
}

/** A row of the queue; a reported one carries what its consumers said, marked «reportada» in the panel. */
function queueRow(entry: Entry, at: Date, reports: readonly EntryReport[] = [], from: WaitFrom = 'creacion') {
  return {
    id: entry.id,
    titulo: entry.title,
    tipo: entry.type,
    proyecto: entry.projectCode,
    ...(entry.moduleId ? { modulo: entry.moduleId } : {}),
    autor: authorOf(entry),
    estado: stateOf(entry),
    creado: createdDay(entry),
    // The day the wait counts from: the creation, or the resolution when the queue counts from there (SC-2026-050).
    espera_desde: waitStart(entry, from),
    dias_en_espera: waitingDays(entry, at, from),
    version: entry.version,
    ...(reports.length ? { reportada: reports.map(({ resultado, nota, por, en }) => ({ resultado, ...(nota ? { nota } : {}), por, en })) } : {}),
  };
}

/**
 * The entries of a queue with its filters, the oldest first: what the panel lists and what Inicio and Salud count, so a
 * number of Inicio opens exactly its list (SC-2026-050). The evidence and the wait since the resolution only look at
 * what waits for its first verdict: a verified entry that was reported has no resolution to wait from.
 */
export function queueSelection(
  ctx: ServiceContext,
  actor: Actor | Pick<Actor, 'projects'>,
  input: QueueSelection,
  reported: ReadonlyMap<string, unknown>,
  at: Date,
): Entry[] {
  const from = input.espera_desde ?? 'creacion';
  const firstVerdict = input.evidencia !== undefined || from === 'resolucion';
  return pendingOf(ctx, actor, input.clase, { project: input.project, modulo: input.modulo, tipo: input.tipo, estado: input.estado }, reported)
    .filter((entry) => !firstVerdict || entry.frontmatter['verificacion'] === 'pendiente')
    .filter((entry) => input.autor === undefined || authorOf(entry) === input.autor)
    .filter((entry) => input.evidencia === undefined || evidenceOf(ctx, entry)?.estado === input.evidencia)
    .filter((entry) => input.espera_min === undefined || waitingDays(entry, at, from) > input.espera_min)
    .sort((a, b) => createdDay(a).localeCompare(createdDay(b)) || a.id.localeCompare(b.id));
}

/**
 * The queue of a class: by priority, each row with why it is up there (SC-2026-062), or the oldest first; with who
 * wrote each entry and how many days it has been waiting.
 */
export function verificationQueue(ctx: ServiceContext, actor: Actor, input: QueueInput) {
  return trackOperation(ctx, actor, 'cola_verificacion', 'read', async () => {
    requireRole(actor, 'revisor');
    assertTypesOfClass(input.clase, input.tipo);
    const at = now(ctx);
    const project = input.project ? projectOrThrow(ctx, actor, input.project).projectCode : undefined;
    const reported = await openReportsByEntry(ctx);
    const from = input.espera_desde ?? 'creacion';
    const day = today(ctx);
    // The verified knowledge whose table changed comes back to the queue for 30 days (SC-2026-067), like what was reported.
    const tableChanges = input.clase === 'conocimiento' ? await tableChangesByEntry(ctx) : new Map<string, { tabla: string; fecha: string }>();
    const selected = queueSelection(ctx, actor, { ...input, project }, new Map<string, unknown>([...reported, ...tableChanges]), at);
    // By priority (SC-2026-062): the same score, the oldest first; «Más antiguas primero» keeps the order of before.
    const reads = await ctx.usage.recentReads(day);
    const priorities = new Map(
      selected.map((entry) => [
        entry.id,
        priorityOf(ctx, entry, { reads: reads.get(entry.id) ?? 0, reports: reported.get(entry.id)?.length ?? 0, waiting: waitingDays(entry, at, from) }),
      ]),
    );
    const score = (entry: Entry) => priorities.get(entry.id)?.prioridad ?? 0;
    const entries =
      input.orden === 'antiguedad'
        ? selected
        : [...selected].sort((a, b) => score(b) - score(a) || createdDay(a).localeCompare(createdDay(b)) || a.id.localeCompare(b.id));
    const { page, next_cursor } = paginate(entries, input.cursor, input.limit);
    // An entry with a pending proposal is reviewed knowing it (SC-2026-022): the row names the proposal.
    const proposals = pendingProposalsByEntry(ctx, actor);
    // Who answers for each one and until when (SC-2026-052).
    const assigned = await assignments(ctx);
    // How many wait in each class, for the tabs of the panel: what the reviewer sees, whatever the filters.
    return {
      value: {
        total: entries.length,
        results: page.map((entry) => {
          const evidencia = evidenceOf(ctx, entry);
          const proposal = proposals.get(entry.id)?.[0];
          return {
            ...queueRow(entry, at, reported.get(entry.id), from),
            ...(tableChanges.get(entry.id) ? { tabla_cambiada: tableChanges.get(entry.id) } : {}),
            ...priorities.get(entry.id),
            ...assignmentView(assigned[entry.id], day),
            ...(evidencia ? { evidencia } : {}),
            ...(proposal ? { propuesta_pendiente: proposal } : {}),
          };
        }),
        next_cursor,
        por_clase: await tabCounts(ctx, actor),
      },
    };
  });
}

/**
 * How many entries of a group the reviewer opens before accepting it: 5 (all of a smaller group), or 5 % when the
 * group passes 100, never more than 20.
 */
export function sampleSize(total: number): number {
  return total <= 100 ? Math.min(5, total) : Math.min(20, Math.ceil(total * 0.05));
}

interface CatalogGroup {
  /** The key and, after `#`, a print of its entries and their versions: a group read before a change no longer matches. */
  grupo: string;
  proyecto: string | undefined;
  modulo?: string;
  autor: string;
  dia: string;
  total: number;
  muestra: Array<{ id: string; titulo: string }>;
  members: Entry[];
}

/**
 * The sample of a group: chosen by the server, the same while the group does not change (so asking again does not
 * pick an easier one), and a new one when it does.
 */
function sampleOf(members: Entry[], print: string): Entry[] {
  return members
    .map((entry) => ({ entry, rank: createHash('sha256').update(`${print}:${entry.id}`).digest('hex') }))
    .sort((a, b) => a.rank.localeCompare(b.rank))
    .slice(0, sampleSize(members.length))
    .map(({ entry }) => entry);
}

function catalogGroups(ctx: ServiceContext, actor: Actor, project: string | undefined): CatalogGroup[] {
  const byKey = new Map<string, Entry[]>();
  for (const entry of pendingOf(ctx, actor, 'catalogo', { project }, new Map())) {
    const key = [entry.projectCode ?? '', entry.moduleId ?? '', authorOf(entry), createdDay(entry)].join('|');
    byKey.set(key, [...(byKey.get(key) ?? []), entry]);
  }
  return [...byKey.entries()]
    .map(([key, entries]) => {
      const members = entries.sort((a, b) => a.id.localeCompare(b.id));
      const print = createHash('sha256')
        .update(members.map((entry) => `${entry.id}@${entry.version}`).join('\n'))
        .digest('hex')
        .slice(0, 16);
      const [proyecto, modulo, autor = '', dia = ''] = key.split('|');
      return {
        grupo: `${key}#${print}`,
        proyecto: proyecto || undefined,
        ...(modulo ? { modulo } : {}),
        autor,
        dia,
        total: members.length,
        muestra: sampleOf(members, print).map((entry) => ({ id: entry.id, titulo: entry.title })),
        members,
      };
    })
    .sort((a, b) => (a.proyecto ?? '').localeCompare(b.proyecto ?? '') || a.dia.localeCompare(b.dia) || a.grupo.localeCompare(b.grupo));
}

/** The groups of the catalog that wait, with their sample. */
export function verificationGroups(ctx: ServiceContext, actor: Actor, input: { project?: string | undefined }) {
  return trackOperation(ctx, actor, 'grupos_catalogo', 'read', async () => {
    requireRole(actor, 'revisor');
    const project = input.project ? projectOrThrow(ctx, actor, input.project).projectCode : undefined;
    const grupos = catalogGroups(ctx, actor, project).map(({ members: _members, ...group }) => group);
    return { value: { grupos, por_clase: await tabCounts(ctx, actor) } };
  });
}

export interface AcceptGroupInput {
  grupo: string;
  /** The IDs of the sample the reviewer opened. */
  vistas: string[];
}

/** The note of a catalog entry once its group is accepted: who and when, and that it was by group. */
function acceptedNote(ctx: ServiceContext, actor: Actor, previous: ParsedNote): ParsedNote {
  // Not an edit of the content (SC-2026-019): who edited it last stays as it was.
  const frontmatter: Frontmatter = {
    ...previous.frontmatter,
    verificacion: 'verificado',
    verificado_por: userLink(actor),
    fecha_verificacion: today(ctx),
    verificacion_grupo: true,
  };
  delete frontmatter['nota_verificacion'];
  return { frontmatter, body: previous.body };
}

/** Whether the reviewer wrote the entry or edited it last: then another one verifies it (SC-2026-019). */
function ownEntry(actor: Actor, frontmatter: Frontmatter): boolean {
  const me = `USR-${actor.user}`;
  return [frontmatter['creado_por'], frontmatter['actualizado_por']].some((link) => linkTarget(link) === me);
}

/**
 * Accepts a group of the catalog: every entry of it in one commit, with `verificacion_grupo: true`, once the
 * reviewer opened the whole sample. A group that changed since it was read answers 409; an entry with content
 * that needs a proposal stays out, with its reason.
 */
export function acceptGroup(ctx: ServiceContext, actor: Actor, input: AcceptGroupInput) {
  return trackOperation(ctx, actor, 'aceptar_grupo', 'write', async () => {
    requireRole(actor, 'revisor');
    requirePerson(actor);
    const key = input.grupo.split('#')[0] ?? '';
    const outcome = await ctx.mutex.run(async () => {
      const groups = catalogGroups(ctx, actor, undefined);
      const group = groups.find((one) => one.grupo === input.grupo);
      if (!group) {
        if (groups.some((one) => one.grupo.split('#')[0] === key)) {
          throw new KbError('VERSION_CONFLICT', 'El grupo cambió desde que se leyó: vuelva a abrir el catálogo y revise la muestra nueva');
        }
        throw new KbError('NOT_FOUND', 'No hay un grupo del catálogo pendiente con esa clave');
      }
      const seen = new Set(input.vistas);
      const missing = group.muestra.filter((one) => !seen.has(one.id)).map((one) => one.id);
      if (missing.length) {
        throw new KbError('INCOMPLETE_SAMPLE', `Falta abrir ${missing.length} de las ${group.muestra.length} entradas de la muestra`, { faltan: missing });
      }
      const files: VaultWrite[] = [];
      const omitidas: Array<{ id: string; motivo: string }> = [];
      for (const entry of group.members) {
        const raw = await ctx.deps.repo.read(entry.path);
        if (raw === undefined || contentVersion(raw) !== entry.version) {
          throw new KbError('VERSION_CONFLICT', `${entry.id} cambió desde que se leyó el grupo: vuelva a abrir el catálogo`);
        }
        const previous = parseStoredNote(entry.id, raw);
        // Nobody verifies its own (SC-2026-019): what the reviewer loaded or edited last waits for another one.
        if (ownEntry(actor, previous.frontmatter)) {
          omitidas.push({ id: entry.id, motivo: 'la cargó o la editó usted: la acepta otro revisor' });
          continue;
        }
        const next = acceptedNote(ctx, actor, previous);
        assertValid(ctx, entry.path, next);
        files.push({ path: entry.path, raw: serializeNote(next.frontmatter, next.body), before: raw });
      }
      const where = [group.proyecto, group.modulo].filter(Boolean).join(' / ') || 'sin proyecto';
      const commit = files.length
        ? await writeAndCommit(
            ctx,
            actor,
            files,
            `kb(verificar): grupo del catálogo ${where}, ${group.autor} ${group.dia} (${files.length})`,
            'aceptar_grupo',
            {
              'KB-Grupo': key,
            },
          )
        : undefined;
      return { group, verificadas: files.length, omitidas, commit };
    });
    const { group, ...result } = outcome;
    return {
      value: { verificadas: result.verificadas, omitidas: result.omitidas, ...(result.commit ? { commit: result.commit } : {}) },
      ids: group.muestra.map((one) => one.id),
      counts: { total: group.total, verificadas: result.verificadas, omitidas: result.omitidas.length },
      ...(result.commit ? { commit: result.commit } : {}),
    };
  });
}
