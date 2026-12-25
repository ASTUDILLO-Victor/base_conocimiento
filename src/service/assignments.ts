import path from 'node:path';
import * as z from 'zod/v4';
import { hasRole, type Actor } from '../access/roles.ts';
import { JsonFile } from '../graph/json-file.ts';
import { linkTarget } from '../knowledge/note.ts';
import { type Entry, INACTIVE_STATES } from '../knowledge/types.ts';
import { entryOrThrow, now, projectOrThrow, requireRole, type ServiceContext, today } from './context.ts';
import { KbError } from './errors.ts';
import { notify } from './notices.ts';
import { authorOf } from './summaries.ts';
import { trackOperation } from './tracking.ts';

/**
 * Who answers for each element of the queues, and until when (SC-2026-052). A project names a reviewer in charge
 * (`revisor_titular`) and a substitute (`revisor_suplente`) on its card; a new proposal, a change that became resolved and
 * an entry reported go to the one in charge, or to the substitute while the one in charge is away or is who wrote it
 * (nobody verifies nor approves their own). Each gets a deadline in working days by the project's criticality
 * (`colas.plazos`: high 2, medium 5, low 10; without criticality, medium). A reviewer or an administrator reassigns with a
 * reason; the audit trail keeps it. What Salud lists as stalled or without evidence is assigned too, to its author or
 * to anyone of the project. Kept next to the configuration (`asignaciones.json`), out of the vault, so assigning never
 * changes an entry nor its version.
 */

export const ASSIGNMENTS_FILE = 'asignaciones.json';
/** A reason to reassign: enough to be understood. */
export const REASON = { min: 5, max: 500 } as const;

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const assignmentSchema = z.strictObject({
  asignado: z.string().min(1).max(64),
  vence_el: z.string().regex(DAY),
  asignado_por: z.string().min(1).max(64),
  en: z.iso.datetime(),
  motivo: z.string().max(REASON.max).optional(),
  /** The day its assignee and the one in charge heard it was overdue: once. */
  aviso_vencido: z.string().regex(DAY).optional(),
});
const fileSchema = z.strictObject({
  version: z.literal(1),
  asignaciones: z.record(z.string(), assignmentSchema),
  /** A reviewer away until a day (included): what is new goes to the substitute meanwhile. */
  ausencias: z.record(z.string(), z.string().regex(DAY)),
});
type AssignmentsFile = z.infer<typeof fileSchema>;
export type Assignment = z.infer<typeof assignmentSchema>;

const files = new WeakMap<ServiceContext, JsonFile<AssignmentsFile>>();

function assignmentsFile(ctx: ServiceContext): JsonFile<AssignmentsFile> {
  let file = files.get(ctx);
  if (!file) {
    file = new JsonFile(
      path.join(ctx.deps.config.configDir, ASSIGNMENTS_FILE),
      (raw, where) => {
        const parsed = fileSchema.safeParse(raw);
        if (parsed.success) return parsed.data;
        throw new Error(`${where} no son las asignaciones de las colas: ${parsed.error.issues[0]?.message ?? ''}`);
      },
      () => ({ version: 1, asignaciones: {}, ausencias: {} }),
    );
    files.set(ctx, file);
  }
  return file;
}

/** Every assignment, by the ID of what is assigned. */
export async function assignments(ctx: ServiceContext): Promise<Record<string, Assignment>> {
  return (await assignmentsFile(ctx).read()).asignaciones;
}

/**
 * What was assigned to `from` goes to `to`, with the same deadline, or is left without an assignee with `null`
 * (SC-2026-055: revoking a person). Returns the IDs it moved.
 */
export async function handOverAssignments(ctx: ServiceContext, actor: Pick<Actor, 'user'>, from: string, to: string | null): Promise<string[]> {
  return assignmentsFile(ctx).update((file) => {
    const next = { ...file.asignaciones };
    const moved: string[] = [];
    for (const [id, assignment] of Object.entries(next)) {
      if (assignment.asignado !== from) continue;
      moved.push(id);
      if (to === null) delete next[id];
      else next[id] = { ...assignment, asignado: to, asignado_por: actor.user, en: now(ctx).toISOString(), motivo: `Revocado ${from}` };
    }
    return { next: { ...file, asignaciones: next }, result: moved };
  });
}

// ---------------------------------------------------------------- deadlines

/** `day` plus `days` working days (Monday to Friday), as a calendar date. */
export function addWorkingDays(day: string, days: number): string {
  const [y, m, d] = day.split('-').map(Number) as [number, number, number];
  const date = new Date(Date.UTC(y, m - 1, d));
  let left = days;
  while (left > 0) {
    date.setUTCDate(date.getUTCDate() + 1);
    const weekday = date.getUTCDay();
    if (weekday !== 0 && weekday !== 6) left--;
  }
  return date.toISOString().slice(0, 10);
}

/** The working days a project gives: by its criticality, the medium one without it. */
export function deadlineDays(ctx: ServiceContext, project: Entry | undefined): number {
  const plazos = ctx.deps.config.colas.plazos;
  const criticality = project?.frontmatter['criticidad'];
  return criticality === 'alta' || criticality === 'media' || criticality === 'baja' ? plazos[criticality] : plazos.media;
}

/** What a row of a queue says of its assignment (SC-2026-052): who, until when, and whether it is overdue. */
export function assignmentView(assignment: Assignment | undefined, day: string): { asignado?: string; vence_el?: string; vencido?: boolean } {
  return assignment ? { asignado: assignment.asignado, vence_el: assignment.vence_el, vencido: overdue(assignment, day) } : {};
}

/** Whether an assignment is overdue on `day`: its deadline passed. */
export function overdue(assignment: Pick<Assignment, 'vence_el'>, day: string): boolean {
  return assignment.vence_el < day;
}

// ---------------------------------------------------------------- who

/** The user a link to a user names. */
function userOf(link: unknown): string | undefined {
  const target = linkTarget(link);
  return target?.startsWith('USR-') ? target.slice(4) : undefined;
}

/** An active person (no service account) who reviews `project`: of it or of every project. */
function reviewsProject(ctx: ServiceContext, user: string, project: string | undefined): boolean {
  const record = ctx.deps.users.list().find((candidate) => candidate.user === user && candidate.active && !candidate.service);
  return Boolean(record && project && hasRole(record.role, 'revisor') && (record.projects.includes('*') || record.projects.includes(project)));
}

/**
 * Why `user` may not take an element of the queues, or undefined when it may (SC-2026-055, as `reassign`): a proposal or a
 * verification goes to a reviewer of its project who did not write nor ask for it; anything else, to a person of its project.
 */
export function unfitAssignee(ctx: ServiceContext, entry: Entry, user: string): string | undefined {
  const verdict = entry.type === 'propuesta' || awaitsVerdict(entry);
  const own = entry.type === 'propuesta' ? userOf(entry.frontmatter['solicitante']) : authorOf(entry);
  if (verdict) {
    return reviewsProject(ctx, user, entry.projectCode) && user !== own
      ? undefined
      : `${user} no puede atender ${entry.id}: va a un revisor del proyecto que no la escribió ni la pidió`;
  }
  return reachesProject(ctx, user, entry.projectCode) ? undefined : `${user} no es una persona activa del proyecto de ${entry.id}`;
}

/** An active person (no service account) who reaches `project`, whatever the role: the author of what stalled. */
export function reachesProject(ctx: ServiceContext, user: string, project: string | undefined): boolean {
  const record = ctx.deps.users.list().find((candidate) => candidate.user === user && candidate.active && !candidate.service);
  return Boolean(record && project && (record.projects.includes('*') || record.projects.includes(project)));
}

/**
 * Who gets what is new of a project: the one in charge, or the substitute while the one in charge is away (until a day,
 * included) or is one of `exclude` (who wrote or asked: nobody verifies nor approves their own). Nobody without either.
 */
export async function pickAssignee(ctx: ServiceContext, project: Entry | undefined, exclude: readonly string[]): Promise<string | undefined> {
  if (!project) return undefined;
  const { ausencias } = await assignmentsFile(ctx).read();
  const day = today(ctx);
  for (const field of ['revisor_titular', 'revisor_suplente']) {
    const user = userOf(project.frontmatter[field]);
    if (!user || exclude.includes(user) || (ausencias[user] !== undefined && ausencias[user] >= day)) continue;
    if (reviewsProject(ctx, user, project.projectCode)) return user;
  }
  return undefined;
}

/**
 * Assigns what is new (a proposal, a change that became resolved, an entry reported) to its project's reviewer, with its
 * deadline; returns who, or undefined when the project names nobody who can take it, as before SC-2026-052. A failure is
 * told on the console and never fails the write that caused it.
 */
export async function autoAssign(
  ctx: ServiceContext,
  actor: Pick<Actor, 'user'>,
  id: string,
  projectCode: string | undefined,
  exclude: readonly string[],
): Promise<string | undefined> {
  try {
    const project = projectCode ? ctx.deps.index.projectEntry(projectCode) : undefined;
    const user = await pickAssignee(ctx, project, exclude);
    if (!user) return undefined;
    const at = now(ctx);
    const assignment: Assignment = {
      asignado: user,
      vence_el: addWorkingDays(today(ctx), deadlineDays(ctx, project)),
      asignado_por: actor.user,
      en: at.toISOString(),
    };
    await assignmentsFile(ctx).update((file) => ({ next: { ...file, asignaciones: { ...file.asignaciones, [id]: assignment } }, result: undefined }));
    return user;
  } catch (error) {
    console.error('[kb] asignar:', error);
    return undefined;
  }
}

// ---------------------------------------------------------------- what may be assigned

/** What an element of the queues is, for its assignment and for «Mi día». */
export type AssignedKind = 'propuesta' | 'verificacion' | 'estancado' | 'sin_evidencia';

/** Whether an entry still waits for a verdict: not verified (its verdict pending or returned) and current. */
function awaitsVerdict(entry: Entry): boolean {
  return !INACTIVE_STATES.has(String(entry.frontmatter['estado'])) && entry.frontmatter['verificacion'] !== 'verificado';
}

/**
 * What kind of element `entry` is while it is still open, or undefined once it closed: a pending proposal; a change or a
 * knowledge entry waiting for its verdict; a change open and untouched (stalled) or resolved without its evidence.
 */
export function openKind(entry: Entry | undefined, stalled: ReadonlySet<string>, withoutEvidence: ReadonlySet<string>): AssignedKind | undefined {
  if (!entry) return undefined;
  if (entry.type === 'propuesta') return entry.frontmatter['estado_propuesta'] === 'pendiente' ? 'propuesta' : undefined;
  if (stalled.has(entry.id)) return 'estancado';
  if (withoutEvidence.has(entry.id)) return 'sin_evidencia';
  return awaitsVerdict(entry) ? 'verificacion' : undefined;
}

export interface ReassignInput {
  ids: string[];
  a: string;
  motivo: string;
}

/**
 * Reassigns elements of the queues to a person (SC-2026-052): a reviewer or an administrator, with a reason. A proposal or
 * an entry to verify goes to a reviewer of its project who did not write it nor ask for it; what stalled or lacks its
 * evidence, to anyone of the project, its author included (it is the author's work). The audit line keeps who had it and
 * who has it now, with the reason; the new assignee hears it.
 */
export function reassign(
  ctx: ServiceContext,
  actor: Actor,
  input: ReassignInput,
  lists: { stalled: ReadonlySet<string>; withoutEvidence: ReadonlySet<string> },
) {
  return trackOperation(ctx, actor, 'reasignar', 'write', async () => {
    requireRole(actor, 'revisor');
    const reason = input.motivo.trim();
    if (reason.length < REASON.min || reason.length > REASON.max) {
      const message = `El motivo tiene de ${REASON.min} a ${REASON.max} caracteres`;
      throw new KbError('INVALID_ARGUMENT', message, { problemas: [{ campo: 'motivo', mensaje: message }] });
    }
    const ids = [...new Set(input.ids)];
    if (!ids.length) throw new KbError('INVALID_ARGUMENT', 'Indique qué reasignar');
    await ctx.deps.users.refresh();
    const checked = ids.map((id) => {
      const entry = entryOrThrow(ctx, actor, id);
      const kind = openKind(entry, lists.stalled, lists.withoutEvidence);
      if (!kind) throw new KbError('INVALID_ARGUMENT', `${id} no espera a nadie: ya se resolvió`);
      const own = kind === 'propuesta' ? userOf(entry.frontmatter['solicitante']) : authorOf(entry);
      const fits =
        kind === 'propuesta' || kind === 'verificacion'
          ? reviewsProject(ctx, input.a, entry.projectCode) && input.a !== own
          : reachesProject(ctx, input.a, entry.projectCode);
      if (!fits) {
        const message =
          kind === 'propuesta' || kind === 'verificacion'
            ? `${input.a} no puede atender ${id}: va a un revisor del proyecto que no la escribió ni la pidió`
            : `${input.a} no es una persona activa del proyecto de ${id}`;
        throw new KbError('INVALID_ARGUMENT', message, { problemas: [{ campo: 'a', mensaje: message }] });
      }
      return entry;
    });
    const at = now(ctx);
    const before = await assignmentsFile(ctx).update((file) => {
      const previous = Object.fromEntries(ids.map((id) => [id, file.asignaciones[id]?.asignado ?? null]));
      const next = { ...file.asignaciones };
      for (const entry of checked) {
        const project = entry.projectCode ? ctx.deps.index.projectEntry(entry.projectCode) : undefined;
        next[entry.id] = {
          asignado: input.a,
          // A deadline already set stays: reassigning does not give more time.
          vence_el: file.asignaciones[entry.id]?.vence_el ?? addWorkingDays(today(ctx), deadlineDays(ctx, project)),
          asignado_por: actor.user,
          en: at.toISOString(),
          motivo: reason,
        };
      }
      return { next: { ...file, asignaciones: next }, result: previous };
    });
    await notify(
      ctx,
      actor,
      checked.map((entry) => ({
        para: input.a,
        tipo: 'asignada' as const,
        ...(entry.type === 'propuesta' ? { propuesta: entry.id } : { entrada: entry.id }),
        texto: `${actor.user} le asignó ${entry.id} «${entry.title}»: ${reason}`,
      })),
    );
    return {
      value: { ids, a: input.a },
      ids,
      changes: ids.map((id) => ({ clave: `asignado:${id}`, antes: before[id] ?? null, despues: input.a })),
    };
  });
}

/**
 * Who an element of a project may go to (SC-2026-052), for the panel's choice: its reviewers for a proposal or an entry
 * to verify; anyone of the project for what stalled or lacks evidence. Their name and user only, never their account.
 */
export function assignees(ctx: ServiceContext, actor: Actor, project: string, kind: 'revision' | 'autor') {
  return trackOperation(ctx, actor, 'ver_asignables', 'read', async () => {
    requireRole(actor, 'revisor');
    projectOrThrow(ctx, actor, project);
    await ctx.deps.users.refresh();
    const fits = kind === 'revision' ? reviewsProject : reachesProject;
    const people = ctx.deps.users
      .list()
      .filter((record) => fits(ctx, record.user, project))
      .map((record) => ({ user: record.user, name: record.name }))
      .sort((a, b) => a.name.localeCompare(b.name));
    return { value: people };
  });
}

/**
 * A reviewer away until a day, included (SC-2026-052): what is new of its projects goes to the substitute meanwhile.
 * The administrator, or the reviewer itself; without a day, back now.
 */
export function setAbsence(ctx: ServiceContext, actor: Actor, user: string, until: string | undefined) {
  return trackOperation(ctx, actor, 'ausencia', 'write', async () => {
    if (user !== actor.user) requireRole(actor, 'admin');
    else requireRole(actor, 'revisor');
    if (until !== undefined && (!DAY.test(until) || until < today(ctx))) {
      const message = 'La vuelta es un día que todavía no pasó';
      throw new KbError('INVALID_ARGUMENT', message, { problemas: [{ campo: 'hasta', mensaje: message }] });
    }
    await ctx.deps.users.refresh();
    if (!ctx.deps.users.list().some((record) => record.user === user && record.active)) throw new KbError('NOT_FOUND', `No hay un usuario activo ${user}`);
    await assignmentsFile(ctx).update((file) => {
      const ausencias = { ...file.ausencias };
      if (until) ausencias[user] = until;
      else delete ausencias[user];
      return { next: { ...file, ausencias }, result: undefined };
    });
    return {
      value: { usuario: user, ...(until ? { hasta: until } : {}) },
      ids: [`USR-${user}`],
      changes: [{ clave: 'ausente_hasta', antes: null, despues: until ?? null }],
    };
  });
}

/** Until when a reviewer is away, if it is now or later. */
export async function absenceOf(ctx: ServiceContext, user: string): Promise<string | undefined> {
  const until = (await assignmentsFile(ctx).read()).ausencias[user];
  return until !== undefined && until >= today(ctx) ? until : undefined;
}

/**
 * Once a day (SC-2026-052): what went overdue tells its assignee and the project's reviewer in charge, once. Returns how
 * many told.
 */
export async function noticeOverdue(ctx: ServiceContext, lists: { stalled: ReadonlySet<string>; withoutEvidence: ReadonlySet<string> }): Promise<number> {
  const day = today(ctx);
  const due: Array<{ id: string; entry: Entry; assignment: Assignment }> = [];
  for (const [id, assignment] of Object.entries(await assignments(ctx))) {
    const entry = ctx.deps.index.get(id);
    if (!overdue(assignment, day) || assignment.aviso_vencido || !openKind(entry, lists.stalled, lists.withoutEvidence)) continue;
    due.push({ id, entry: entry!, assignment });
  }
  if (!due.length) return 0;
  const server = { user: 'servidor' };
  for (const { id, entry, assignment } of due) {
    const project = entry.projectCode ? ctx.deps.index.projectEntry(entry.projectCode) : undefined;
    const inCharge = userOf(project?.frontmatter['revisor_titular']);
    const texto = `${id} «${entry.title}» venció el ${assignment.vence_el} y sigue esperando a ${assignment.asignado}`;
    const about = entry.type === 'propuesta' ? { propuesta: id } : { entrada: id };
    await notify(ctx, server, [
      { para: assignment.asignado, tipo: 'vencida', texto, ...about },
      ...(inCharge && inCharge !== assignment.asignado ? [{ para: inCharge, tipo: 'vencida' as const, texto, ...about }] : []),
    ]);
  }
  await assignmentsFile(ctx).update((file) => {
    const next = { ...file.asignaciones };
    for (const { id } of due) if (next[id]) next[id] = { ...next[id], aviso_vencido: day };
    return { next: { ...file, asignaciones: next }, result: undefined };
  });
  return due.length;
}
