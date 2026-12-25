import path from 'node:path';
import * as z from 'zod/v4';
import { hasRole, type Actor, type Role } from '../access/roles.ts';
import type { PublicUser } from '../access/users.ts';
import { JsonFile } from '../graph/json-file.ts';
import { linkTarget } from '../knowledge/note.ts';
import type { Entry } from '../knowledge/types.ts';
import { assignments } from './assignments.ts';
import { now, type ServiceContext, today } from './context.ts';
import { KbError } from './errors.ts';
import { isManageable } from './high-risk.ts';
import { notify } from './notices.ts';
import { trackOperation } from './tracking.ts';

/**
 * The periodic review of the accesses (SC-2026-055): every `access.reviewDays` days, someone confirms that each active
 * account still has the role and the projects it should. Who answers for the person's access (SC-2026-049) reviews it or,
 * if nobody does, an administrator of its projects. Kept apart from the accounts, in `<configDir>/revisiones-de-acceso.json`,
 * so it works the same with the accounts in a file or in the database.
 */

export const REVIEWS_FILE = 'revisiones-de-acceso.json';
export const REVIEW_DECISIONS = ['sigue', 'cambiar', 'revocar'] as const;
export type ReviewDecision = (typeof REVIEW_DECISIONS)[number];
/** How late a review may be before it is a problem in Salud (SC-2026-055, criterion 5). */
export const LATE_REVIEW_DAYS = 14;

const DAY_MS = 86_400_000;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

const fileSchema = z.strictObject({
  version: z.literal(1),
  revisiones: z.record(z.string(), z.strictObject({ revisado_en: z.iso.datetime(), revisado_por: z.string().min(1).max(64) })),
  /** The day each reviewer last heard how many reviews it has: once a day. */
  avisados: z.record(z.string(), z.string().regex(DAY)),
});
type ReviewsFile = z.infer<typeof fileSchema>;

const files = new WeakMap<ServiceContext, JsonFile<ReviewsFile>>();

function reviewsFile(ctx: ServiceContext): JsonFile<ReviewsFile> {
  let file = files.get(ctx);
  if (!file) {
    file = new JsonFile(
      path.join(ctx.deps.config.configDir, REVIEWS_FILE),
      (raw, where) => {
        const parsed = fileSchema.safeParse(raw);
        if (parsed.success) return parsed.data;
        throw new Error(`${where} no son las revisiones de los accesos: ${parsed.error.issues[0]?.message ?? ''}`);
      },
      () => ({ version: 1, revisiones: {}, avisados: {} }),
    );
    files.set(ctx, file);
  }
  return file;
}

/** When an account was last reviewed, and by whom. */
export async function reviews(ctx: ServiceContext): Promise<ReviewsFile['revisiones']> {
  return (await reviewsFile(ctx).read()).revisiones;
}

/** What a person's review looks like: when it was done, when it is due and how late it is. */
export interface ReviewState {
  revisado_en?: string;
  revisado_por?: string;
  /** The day it is due: `access.reviewDays` after the last review or, never reviewed, after the account was made. */
  vence_el: string;
  vencida: boolean;
  dias_vencida: number;
}

/** Whether an account is reviewed: an active person; a service account is not a person. */
export function reviewable(record: Pick<PublicUser, 'active' | 'service'>): boolean {
  return record.active && !record.service;
}

export function reviewState(ctx: ServiceContext, record: Pick<PublicUser, 'created'>, review: ReviewsFile['revisiones'][string] | undefined): ReviewState {
  const parsed = Date.parse(review?.revisado_en ?? record.created);
  // A date that cannot be read makes the review due now: it never fails open.
  const from = Number.isNaN(parsed) ? 0 : parsed;
  const due = from + ctx.deps.config.access.reviewDays * DAY_MS;
  const late = now(ctx).getTime() - due;
  return {
    ...(review ? { revisado_en: review.revisado_en, revisado_por: review.revisado_por } : {}),
    vence_el: new Date(due).toISOString().slice(0, 10),
    vencida: late >= 0,
    dias_vencida: late >= 0 ? Math.floor(late / DAY_MS) : 0,
  };
}

/** Who answers for a person's access (SC-2026-049): its `responsable`, without `USR-`. */
function answersFor(record: PublicUser): string | undefined {
  const value = record.datos?.responsable;
  return typeof value === 'string' && value.trim() ? value.trim().replace(/^USR-/, '') : undefined;
}

/**
 * Whether the actor reviews the account: who answers for its access, or an administrator who manages it (all its
 * projects are of the administrator). Nobody reviews its own.
 */
export function canReview(actor: Actor, record: PublicUser): boolean {
  if (record.user === actor.user) return false;
  if (answersFor(record) === actor.user) return true;
  return hasRole(actor.role, 'admin') && isManageable(actor, record);
}

/** A review due, as the panel lists it. */
export interface DueReview {
  user: string;
  name: string;
  role: Role;
  projects: string[];
  vence_el: string;
  dias_vencida: number;
  revisado_en?: string;
  revisado_por?: string;
}

/** The reviews due that the actor makes (SC-2026-055): `GET /users?por_revisar=true`, «Mi día» and the notices. */
export async function dueReviews(ctx: ServiceContext, actor: Actor): Promise<DueReview[]> {
  const done = await reviews(ctx);
  const due: DueReview[] = [];
  for (const record of ctx.deps.users.list()) {
    if (!reviewable(record) || !canReview(actor, record)) continue;
    const state = reviewState(ctx, record, done[record.user]);
    if (!state.vencida) continue;
    due.push({
      user: record.user,
      name: record.name,
      role: record.role,
      projects: record.projects,
      vence_el: state.vence_el,
      dias_vencida: state.dias_vencida,
      ...(state.revisado_en ? { revisado_en: state.revisado_en, revisado_por: state.revisado_por } : {}),
    });
  }
  return due.sort((a, b) => b.dias_vencida - a.dias_vencida || a.user.localeCompare(b.user));
}

/** The accounts whose review is late more than 14 days: what Salud shows as a problem (criterion 5). */
export async function lateReviews(ctx: ServiceContext): Promise<string[]> {
  const done = await reviews(ctx);
  return ctx.deps.users
    .list()
    .filter((record) => reviewable(record))
    .filter((record) => reviewState(ctx, record, done[record.user]).dias_vencida > LATE_REVIEW_DAYS)
    .map((record) => record.user)
    .sort();
}

/** Keeps that `actor` reviewed `user` now. */
export async function keepReview(ctx: ServiceContext, actor: Pick<Actor, 'user'>, user: string): Promise<string> {
  const at = now(ctx).toISOString();
  await reviewsFile(ctx).update((file) => ({
    next: { ...file, revisiones: { ...file.revisiones, [user]: { revisado_en: at, revisado_por: actor.user } } },
    result: undefined,
  }));
  return at;
}

/** Finds the account to review, active, and checks that the actor reviews it: 403 for anyone else. */
export function reviewTarget(ctx: ServiceContext, actor: Actor, user: string): PublicUser {
  const record = ctx.deps.users.list().find((candidate) => candidate.user === user && candidate.active);
  // One answer for «not yours» and «not there»: a reviewer does not learn which accounts exist (security review, SEC-4).
  if (!record || !reviewable(record) || !canReview(actor, record)) {
    throw new KbError('FORBIDDEN', `El acceso de ${user} lo revisa quien responde por él o un administrador de sus proyectos`);
  }
  return record;
}

// ---------------------------------------------------------------- what a person has in charge

/** The groups of what a person has in charge, each reassigned as a whole when it is revoked. */
export const CHARGE_GROUPS = ['cambios', 'proyectos_y_modulos', 'asignaciones'] as const;
export type ChargeGroup = (typeof CHARGE_GROUPS)[number];
export type InCharge = Record<ChargeGroup, Array<{ id: string; titulo: string }>>;

function hasPerson(value: unknown, user: string): boolean {
  return linkTarget(value) === `USR-${user}`;
}

/** Whether a change is still open: reported, in analysis, or resolved and not verified yet. */
function openChange(entry: Entry): boolean {
  const state = entry.frontmatter['estado_cambio'];
  return state === 'reportado' || state === 'en-analisis' || (state === 'resuelto' && entry.frontmatter['verificacion'] !== 'verificado');
}

/**
 * What a person has in charge (SC-2026-055), grouped: the open fixes, features and new options it is `responsable` of,
 * the projects and modules it is among the `responsables` of, and what was assigned to it in the queues.
 */
export async function inChargeOf(ctx: ServiceContext, user: string): Promise<InCharge> {
  const groups: InCharge = { cambios: [], proyectos_y_modulos: [], asignaciones: [] };
  for (const entry of ctx.deps.index.all()) {
    if (['fix', 'funcionalidad', 'opcion-nueva'].includes(entry.type) && openChange(entry) && hasPerson(entry.frontmatter['responsable'], user)) {
      groups.cambios.push({ id: entry.id, titulo: entry.title });
    }
    const people = entry.frontmatter['responsables'];
    if ((entry.type === 'proyecto' || entry.type === 'modulo') && Array.isArray(people) && people.some((one) => hasPerson(one, user))) {
      groups.proyectos_y_modulos.push({ id: entry.id, titulo: entry.title });
    }
  }
  for (const [id, assignment] of Object.entries(await assignments(ctx))) {
    if (assignment.asignado === user) groups.asignaciones.push({ id, titulo: ctx.deps.index.get(id)?.title ?? id });
  }
  for (const group of CHARGE_GROUPS) groups[group].sort((a, b) => a.id.localeCompare(b.id));
  return groups;
}

/** Whether an element of what a person has in charge is of a project the actor administers. */
export function inScope(ctx: ServiceContext, actor: Actor, id: string): boolean {
  if (actor.projects === 'all') return true;
  const code = ctx.deps.index.get(id)?.projectCode;
  return code !== undefined && actor.projects.has(code);
}

/**
 * What a person has in charge, for an administrator who manages it (`GET /users/:user/a-cargo`): of a limited one, only
 * what is of its projects, and how many other things there are (security review, SEC-4).
 */
export function chargeOf(ctx: ServiceContext, actor: Actor, user: string) {
  return trackOperation(ctx, actor, 'ver_a_cargo', 'read', async () => {
    if (!hasRole(actor.role, 'admin')) throw new KbError('FORBIDDEN', 'Lo que una persona tiene a cargo lo ve un administrador');
    const record = ctx.deps.users.list().find((candidate) => candidate.user === user);
    if (!record || !isManageable(actor, record)) {
      // A limited administrator does not learn whether an account outside its projects exists.
      if (actor.projects !== 'all' || record) throw new KbError('FORBIDDEN', `${user} no es de sus proyectos`);
      throw new KbError('NOT_FOUND', `No existe el usuario ${user}`);
    }
    const charge = await inChargeOf(ctx, user);
    let outside = 0;
    for (const group of CHARGE_GROUPS) {
      const kept = charge[group].filter((item) => inScope(ctx, actor, item.id));
      outside += charge[group].length - kept.length;
      charge[group] = kept;
    }
    return { value: { ...charge, ...(outside ? { fuera_de_su_alcance: outside } : {}) }, ids: [`USR-${user}`] };
  });
}

// ---------------------------------------------------------------- notices

/** Once a day, each reviewer hears how many accesses it has to review (SC-2026-055). Returns how many heard it. */
export async function noticeAccessReviews(ctx: ServiceContext): Promise<number> {
  const day = today(ctx);
  const file = await reviewsFile(ctx).read();
  const reviewers = ctx.deps.users.list().filter((record) => reviewable(record) && (record.role === 'admin' || record.role === 'revisor'));
  let told = 0;
  const server = { user: 'servidor' };
  for (const reviewer of reviewers) {
    if (file.avisados[reviewer.user] === day) continue;
    const actor: Actor = {
      user: reviewer.user,
      name: reviewer.name,
      email: reviewer.email,
      role: reviewer.role,
      projects: reviewer.projects.includes('*') ? 'all' : new Set(reviewer.projects),
      authenticated: true,
      agent: false,
    };
    const due = await dueReviews(ctx, actor);
    if (!due.length) continue;
    await notify(ctx, server, [
      {
        para: reviewer.user,
        tipo: 'accesos_por_revisar',
        texto: `Tiene ${due.length === 1 ? '1 acceso' : `${due.length} accesos`} por revisar: ${due.map((one) => one.user).join(', ')}. Confírmelos, cámbielos o revóquelos en Usuarios → «Accesos por revisar».`,
      },
    ]);
    await reviewsFile(ctx).update((current) => ({ next: { ...current, avisados: { ...current.avisados, [reviewer.user]: day } }, result: undefined }));
    told++;
  }
  return told;
}
