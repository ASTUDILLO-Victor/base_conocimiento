import { randomBytes } from 'node:crypto';
import path from 'node:path';
import * as z from 'zod/v4';
import { hasRole, type Actor } from '../access/roles.ts';
import { JsonFile } from '../graph/json-file.ts';
import { isoDate } from '../knowledge/ids.ts';
import { linkTarget } from '../knowledge/note.ts';
import type { Entry } from '../knowledge/types.ts';
import { entryOrThrow, now, requireRole, type ServiceContext, today } from './context.ts';
import { KbError } from './errors.ts';
import { sendMail, type MailMessage } from './smtp.ts';
import { authorOf } from './summaries.ts';
import { trackOperation } from './tracking.ts';

/**
 * Each person's notices (SC-2026-051): what happened that concerns them, in the panel (the bell and «Avisos») and by
 * MCP (`my_notices`). The author hears that its entry was returned, verified or reported, and how its proposal ended;
 * the reviewers of a project, that a proposal or a resolved change waits for them; the author, a question about its
 * entry. Nobody hears of what they did themselves, and a service account hears nothing. Kept next to the configuration
 * (`avisos.json`), out of the vault, for 90 days. Once a day, at `avisos.resumenHora`, whoever has notices unread gets
 * one summary, by mail only when the configuration names a mail server (`avisos.smtp`).
 */

export const NOTICES_FILE = 'avisos.json';
export const KEPT_DAYS = 90;
/** How many notices a request returns at most, the newest first. */
export const MAX_NOTICES = 50;
/** A question to an author (SC-2026-051): enough to be understood, short enough to be a notice. */
export const QUESTION = { min: 10, max: 1000 } as const;

export const NOTICE_KINDS = [
  'devuelta',
  'verificada',
  'reportada',
  'propuesta_aprobada',
  'propuesta_rechazada',
  'propuesta_nueva',
  'por_verificar',
  'pregunta',
  // SC-2026-052: something assigned to the person, and something of theirs that went overdue.
  'asignada',
  'vencida',
  // SC-2026-055: the accesses a reviewer has to confirm.
  'accesos_por_revisar',
  // SC-2026-057: the monthly test of the backup failed.
  'prueba_respaldo_fallida',
  // SC-2026-056: an alert of unusual use.
  'alerta_uso',
  // SC-2026-058: a request of knowledge of the person was taken, resolved or discarded.
  'solicitud_tomada',
  'solicitud_resuelta',
  'solicitud_descartada',
  // SC-2026-059: the monthly report is saved.
  'informe_mensual',
  // SC-2026-060: a merge became a draft of the person, to complete.
  'borrador_para_completar',
] as const;
export type NoticeKind = (typeof NOTICE_KINDS)[number];

const noticeSchema = z.strictObject({
  id: z.string().regex(/^AV-[0-9a-f]{12}$/),
  para: z.string().min(1).max(64),
  tipo: z.enum(NOTICE_KINDS),
  texto: z.string().min(1).max(1500),
  entrada: z.string().max(80).optional(),
  propuesta: z.string().max(80).optional(),
  de: z.string().max(64).optional(),
  en: z.iso.datetime(),
  leido_en: z.iso.datetime().optional(),
});
const fileSchema = z.strictObject({
  version: z.literal(1),
  avisos: z.array(noticeSchema),
  /** The day each person last got its summary: it is not repeated that day. */
  resumenes: z.record(z.string(), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
});
type NoticesFile = z.infer<typeof fileSchema>;
export type Notice = z.infer<typeof noticeSchema>;

/** A notice to give: to whom, what kind, its text and what it is about. */
export interface NewNotice {
  para: string;
  tipo: NoticeKind;
  texto: string;
  entrada?: string;
  propuesta?: string;
}

const files = new WeakMap<ServiceContext, JsonFile<NoticesFile>>();

function noticesFile(ctx: ServiceContext): JsonFile<NoticesFile> {
  let file = files.get(ctx);
  if (!file) {
    file = new JsonFile(
      path.join(ctx.deps.config.configDir, NOTICES_FILE),
      (raw, where) => {
        const parsed = fileSchema.safeParse(raw);
        if (parsed.success) return parsed.data;
        throw new Error(`${where} no son los avisos de las personas: ${parsed.error.issues[0]?.message ?? ''}`);
      },
      () => ({ version: 1, avisos: [], resumenes: {} }),
    );
    files.set(ctx, file);
  }
  return file;
}

/** The notices of the last `KEPT_DAYS`: an older one goes on the next write. */
function kept(avisos: readonly Notice[], at: Date): Notice[] {
  const since = at.getTime() - KEPT_DAYS * 86_400_000;
  return avisos.filter((aviso) => Date.parse(aviso.en) >= since);
}

/** Whether `user` is an active person: a service account (a script) and a revoked user get no notices. */
function isPerson(ctx: ServiceContext, user: string): boolean {
  return ctx.deps.users.list().some((record) => record.user === user && record.active && !record.service);
}

/** The people who review a project: active reviewers and administrators of it or of every project. */
export function reviewersOf(ctx: ServiceContext, project: string | undefined): string[] {
  if (!project) return [];
  return ctx.deps.users
    .list()
    .filter(
      (record) => record.active && !record.service && hasRole(record.role, 'revisor') && (record.projects.includes('*') || record.projects.includes(project)),
    )
    .map((record) => record.user)
    .sort();
}

/**
 * Gives the notices, never to the one who did what they tell, never to who is not an active person, once each. A notice
 * that cannot be written is told on the console and never fails what caused it: the write already happened.
 */
export async function notify(ctx: ServiceContext, actor: Pick<Actor, 'user'>, notices: readonly NewNotice[]): Promise<void> {
  const wanted = notices.filter((notice) => notice.para !== actor.user && isPerson(ctx, notice.para));
  const unique = [...new Map(wanted.map((notice) => [`${notice.para}\u0000${notice.tipo}\u0000${notice.entrada ?? notice.propuesta ?? ''}`, notice])).values()];
  if (!unique.length) return;
  const at = now(ctx);
  try {
    await noticesFile(ctx).update((file) => ({
      next: {
        ...file,
        avisos: [
          ...kept(file.avisos, at),
          ...unique.map((notice) => ({
            id: `AV-${randomBytes(6).toString('hex')}`,
            para: notice.para,
            tipo: notice.tipo,
            texto: notice.texto.slice(0, 1500),
            ...(notice.entrada ? { entrada: notice.entrada } : {}),
            ...(notice.propuesta ? { propuesta: notice.propuesta } : {}),
            de: actor.user,
            en: at.toISOString(),
          })),
        ],
      },
      result: undefined,
    }));
  } catch (error) {
    console.error('[kb] avisos:', error);
  }
}

/** An entry as a notice names it. */
function named(entry: Pick<Entry, 'id' | 'title'>): string {
  return `${entry.id} «${entry.title}»`;
}

/** A text of a person (a note, a question) as a notice quotes it: on one line and not too long. */
function quoted(text: string, max = 300): string {
  const line = text.replace(/\s+/g, ' ').trim();
  return line.length > max ? `${line.slice(0, max - 1)}…` : line;
}

/** The user a link to a user names (`[[USR-ana|Ana]]` → `ana`), if it is one. */
function userOf(link: unknown): string | undefined {
  const target = linkTarget(link);
  return target?.startsWith('USR-') ? target.slice(4) : undefined;
}

// ---------------------------------------------------------------- what makes a notice

/** What an entry was before an edit, to tell what the edit changed. */
export interface EntryBefore {
  verificacion?: unknown;
  estado_cambio?: unknown;
}

export function entryBefore(entry: Entry | undefined): EntryBefore | undefined {
  return entry ? { verificacion: entry.frontmatter['verificacion'], estado_cambio: entry.frontmatter['estado_cambio'] } : undefined;
}

/**
 * After an edit (SC-2026-051): a verdict tells the author (returned, with its reason, or verified), and a change that
 * became resolved tells the reviewers of its project that it waits for verification.
 */
export async function afterEdit(
  ctx: ServiceContext,
  actor: Actor,
  before: EntryBefore | undefined,
  entry: Entry | undefined,
  assign: (id: string, project: string | undefined, exclude: string[]) => Promise<string | undefined> = async () => undefined,
): Promise<void> {
  if (!entry) return;
  const notices: NewNotice[] = [];
  const verdict = entry.frontmatter['verificacion'];
  const author = authorOf(entry);
  if (verdict !== before?.verificacion && author) {
    if (verdict === 'devuelta') {
      const reason = entry.frontmatter['nota_verificacion'];
      notices.push({
        para: author,
        tipo: 'devuelta',
        entrada: entry.id,
        texto: `${actor.user} devolvió su entrada ${named(entry)}${typeof reason === 'string' ? `: ${quoted(reason)}` : ''}`,
      });
    } else if (verdict === 'verificado') {
      notices.push({ para: author, tipo: 'verificada', entrada: entry.id, texto: `${actor.user} verificó su entrada ${named(entry)}` });
    }
  }
  if (entry.frontmatter['estado_cambio'] === 'resuelto' && before?.estado_cambio !== 'resuelto' && entry.frontmatter['verificacion'] === 'pendiente') {
    // Its assignee (SC-2026-052), or every reviewer of the project when nobody can take it.
    const assignee = await assign(entry.id, entry.projectCode, author ? [author] : []);
    for (const reviewer of assignee ? [assignee] : reviewersOf(ctx, entry.projectCode)) {
      notices.push({
        para: reviewer,
        tipo: 'por_verificar',
        entrada: entry.id,
        texto: `${named(entry)} quedó resuelta y espera verificación${assignee ? ': se la asignaron a usted' : ''}`,
      });
    }
  }
  await notify(ctx, actor, notices);
}

/** After a report of an entry (SC-2026-051): a wrong or outdated one tells its author, with the note. */
export async function afterReport(
  ctx: ServiceContext,
  actor: Actor,
  entry: Entry | undefined,
  resultado: string,
  nota: string | undefined,
  assign: (id: string, project: string | undefined, exclude: string[]) => Promise<string | undefined> = async () => undefined,
): Promise<void> {
  if (!entry || resultado === 'util') return;
  const author = authorOf(entry);
  const how = resultado === 'incorrecta' ? 'incorrecta' : 'desactualizada';
  const told = `${actor.user} reportó ${named(entry)} como ${how}${nota ? `: ${quoted(nota)}` : ''}`;
  // The entry reported goes back to the queue: to the project's reviewer in charge (SC-2026-052).
  const assignee = await assign(entry.id, entry.projectCode, author ? [author] : []);
  await notify(ctx, actor, [
    ...(author
      ? [
          {
            para: author,
            tipo: 'reportada' as const,
            entrada: entry.id,
            texto: `${actor.user} reportó su entrada ${named(entry)} como ${how}${nota ? `: ${quoted(nota)}` : ''}`,
          },
        ]
      : []),
    ...(assignee ? [{ para: assignee, tipo: 'asignada' as const, entrada: entry.id, texto: `${told}: vuelve a la cola y se la asignaron a usted` }] : []),
  ]);
}

/**
 * After a new proposal (SC-2026-051): its assignee (SC-2026-052), or the reviewers of its project when nobody can take
 * it, hear that it waits for them.
 */
export async function afterProposal(
  ctx: ServiceContext,
  actor: Actor,
  proposal: Entry | undefined,
  assign: (id: string, project: string | undefined, exclude: string[]) => Promise<string | undefined> = async () => undefined,
): Promise<void> {
  if (!proposal) return;
  const asked = userOf(proposal.frontmatter['solicitante']);
  const assignee = await assign(proposal.id, proposal.projectCode, asked ? [asked] : []);
  const target = proposal.frontmatter['entrada'];
  const about = typeof target === 'string' ? ` sobre ${target}` : '';
  const kind = String(proposal.frontmatter['tipo_cambio'] ?? '').replaceAll('_', ' ');
  await notify(
    ctx,
    actor,
    (assignee ? [assignee] : reviewersOf(ctx, proposal.projectCode)).map((reviewer) => ({
      para: reviewer,
      tipo: 'propuesta_nueva' as const,
      propuesta: proposal.id,
      ...(typeof target === 'string' ? { entrada: target } : {}),
      texto: `${actor.user} propuso ${kind}${about} (${proposal.id}): espera su revisión${assignee ? ', se la asignaron a usted' : ''}`,
    })),
  );
}

/** After a review (SC-2026-051): whoever asked hears whether its proposal was approved or rejected. */
export async function afterReview(ctx: ServiceContext, actor: Actor, proposal: Entry | undefined): Promise<void> {
  if (!proposal) return;
  const asked = userOf(proposal.frontmatter['solicitante']);
  const state = proposal.frontmatter['estado_propuesta'];
  if (!asked || (state !== 'aprobada' && state !== 'rechazada')) return;
  const target = proposal.frontmatter['entrada'];
  const about = typeof target === 'string' ? ` sobre ${target}` : '';
  await notify(ctx, actor, [
    {
      para: asked,
      tipo: state === 'aprobada' ? 'propuesta_aprobada' : 'propuesta_rechazada',
      propuesta: proposal.id,
      ...(typeof target === 'string' ? { entrada: target } : {}),
      texto: `${actor.user} ${state === 'aprobada' ? 'aprobó' : 'rechazó'} su propuesta ${proposal.id}${about}`,
    },
  ]);
}

// ---------------------------------------------------------------- each person's inbox

export interface NoticesQuery {
  unreadOnly?: boolean;
}

/** The own notices, the newest first, and how many are unread: any role, in the panel and by MCP. */
export function myNotices(ctx: ServiceContext, actor: Actor, query: NoticesQuery = {}) {
  return trackOperation(ctx, actor, 'ver_avisos', 'read', async () => {
    requireRole(actor, 'lector');
    const { avisos } = await noticesFile(ctx).read();
    const mine = kept(avisos, now(ctx)).filter((aviso) => aviso.para === actor.user);
    const unread = mine.filter((aviso) => !aviso.leido_en);
    const shown = (query.unreadOnly ? unread : mine).slice(-MAX_NOTICES).reverse();
    return { value: { no_leidos: unread.length, avisos: shown.map(({ para: _own, ...aviso }) => aviso) } };
  });
}

/**
 * The inbox by MCP (`my_notices`): the own notices, and those unread among them become read, since the agent hands them
 * to the person. With `summary`, a text that gathers the unread, which the kit tells at the start of a session.
 */
export function noticesForAgent(ctx: ServiceContext, actor: Actor, input: { unreadOnly: boolean; summary: boolean }) {
  return trackOperation(ctx, actor, 'ver_avisos', 'read', async () => {
    requireRole(actor, 'lector');
    const at = now(ctx);
    const shown = await noticesFile(ctx).update((file) => {
      const avisos = kept(file.avisos, at);
      const mine = avisos.filter((aviso) => aviso.para === actor.user);
      const unread = mine.filter((aviso) => !aviso.leido_en);
      const picked = (input.unreadOnly ? unread : mine).slice(-MAX_NOTICES);
      const read = new Set(picked.filter((aviso) => !aviso.leido_en).map((aviso) => aviso.id));
      const next = avisos.map((aviso) => (read.has(aviso.id) ? { ...aviso, leido_en: at.toISOString() } : aviso));
      return { next: { ...file, avisos: next }, result: { unread, picked } };
    });
    return {
      value: {
        no_leidos: shown.unread.length,
        avisos: shown.picked.reverse().map(({ para: _own, ...aviso }) => aviso),
        ...(input.summary && shown.unread.length ? { resumen: summaryText(shown.unread) } : {}),
      },
    };
  });
}

/** Marks own notices read: those of `ids`, or all with `todos`. Another's notice is never touched. */
export function markNoticesRead(ctx: ServiceContext, actor: Actor, input: { ids?: string[]; todos?: boolean }) {
  return trackOperation(ctx, actor, 'leer_avisos', 'read', async () => {
    requireRole(actor, 'lector');
    if (!input.todos && !input.ids?.length) throw new KbError('INVALID_ARGUMENT', 'Indique los avisos leídos, o todos');
    const wanted = new Set(input.ids ?? []);
    const at = now(ctx);
    const marked = await noticesFile(ctx).update((file) => {
      let count = 0;
      const avisos = kept(file.avisos, at).map((aviso) => {
        if (aviso.para !== actor.user || aviso.leido_en || !(input.todos || wanted.has(aviso.id))) return aviso;
        count++;
        return { ...aviso, leido_en: at.toISOString() };
      });
      return { next: { ...file, avisos }, result: count };
    });
    return { value: { marcados: marked } };
  });
}

/**
 * «Preguntar al autor» (SC-2026-051): a notice to whoever wrote the entry, with the question. Whoever reads the entry may
 * ask; the author must be an active person other than whoever asks. The audit line names the entry, never the text.
 */
export function askAuthor(ctx: ServiceContext, actor: Actor, input: { id: string; texto: string }) {
  return trackOperation(ctx, actor, 'preguntar_al_autor', 'write', async () => {
    requireRole(actor, 'lector');
    const entry = entryOrThrow(ctx, actor, input.id);
    const text = input.texto.trim();
    if (text.length < QUESTION.min || text.length > QUESTION.max) {
      const message = `La pregunta tiene de ${QUESTION.min} a ${QUESTION.max} caracteres`;
      throw new KbError('INVALID_ARGUMENT', message, { problemas: [{ campo: 'texto', mensaje: message }] });
    }
    const author = authorOf(entry);
    if (!author || !isPerson(ctx, author)) throw new KbError('NOT_FOUND', `${entry.id} no tiene un autor activo a quien preguntar`);
    if (author === actor.user) throw new KbError('INVALID_ARGUMENT', 'La entrada es suya: no hay a quién preguntar');
    await notify(ctx, actor, [
      { para: author, tipo: 'pregunta', entrada: entry.id, texto: `${actor.user} pregunta sobre su entrada ${named(entry)}: ${quoted(text, QUESTION.max)}` },
    ]);
    return { value: { id: entry.id, para: author }, ids: [entry.id] };
  });
}

// ---------------------------------------------------------------- the daily summary

/** The text of a summary: how many notices are unread, and each one on a line. */
export function summaryText(avisos: readonly Pick<Notice, 'texto' | 'en'>[]): string {
  const lines = avisos.map((aviso) => `- ${aviso.texto} (${aviso.en.slice(0, 10)})`);
  return `Tiene ${avisos.length} aviso(s) sin leer en la base de conocimiento:\n${lines.join('\n')}`;
}

export interface SummaryResult {
  para: string;
  avisos: number;
  /** Whether it went by mail: only with `avisos.smtp`. */
  correo: boolean;
}

/**
 * The daily summary (SC-2026-051): each person with notices unread, and no summary yet today, gets one that gathers them.
 * By mail only with `avisos.smtp`; without it nothing is sent and the notices stay in the inbox. A mail that fails is
 * told on the console and tried again the next day; the others go on. Never links nor passwords: only the notices.
 */
export async function dailySummaries(
  ctx: ServiceContext,
  send: (message: MailMessage) => Promise<void> = (message) => sendMail(ctx, message),
): Promise<SummaryResult[]> {
  const at = now(ctx);
  const day = isoDate(at);
  const { avisos, resumenes } = await noticesFile(ctx).read();
  const unread = new Map<string, Notice[]>();
  for (const aviso of kept(avisos, at)) {
    if (aviso.leido_en || resumenes[aviso.para] === day || !isPerson(ctx, aviso.para)) continue;
    unread.set(aviso.para, [...(unread.get(aviso.para) ?? []), aviso]);
  }
  const smtp = ctx.deps.config.avisos.smtp;
  const results: SummaryResult[] = [];
  const done: string[] = [];
  for (const [user, mine] of [...unread.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    const email = ctx.deps.users.list().find((record) => record.user === user)?.email;
    let mailed = false;
    if (smtp && email) {
      try {
        await send({ to: email, subject: `Base de conocimiento: ${mine.length} aviso(s) sin leer`, text: summaryText(mine) });
        mailed = true;
      } catch (error) {
        console.error(`[kb] resumen de avisos para ${user}:`, (error as Error).message);
        continue;
      }
    }
    done.push(user);
    results.push({ para: user, avisos: mine.length, correo: mailed });
  }
  if (done.length) {
    await noticesFile(ctx).update((file) => ({
      next: { ...file, resumenes: { ...file.resumenes, ...Object.fromEntries(done.map((user) => [user, day])) } },
      result: undefined,
    }));
  }
  return results;
}

/** Whether the daily summary is due now: past its hour today, and not run today yet (the caller keeps the day). */
export function summaryDue(ctx: ServiceContext, lastRun: string | undefined): boolean {
  const hour = ctx.deps.config.avisos.resumenHora;
  if (!hour) return false;
  const at = now(ctx);
  const [h, m] = hour.split(':').map(Number) as [number, number];
  return lastRun !== today(ctx) && at.getHours() * 60 + at.getMinutes() >= h * 60 + m;
}
