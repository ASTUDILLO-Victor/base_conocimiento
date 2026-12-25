import { hasRole, type Actor } from '../access/roles.ts';
import { recordId } from '../knowledge/ids.ts';
import { fileNameFor, folderFor } from '../knowledge/layout.ts';
import { linkTarget, replaceSection, serializeNote, type ParsedNote, wikilink } from '../knowledge/note.ts';
import { scanSecrets } from '../knowledge/secrets.ts';
import { buildBody } from '../knowledge/templates.ts';
import { type Entry, type Frontmatter, VERIFIABLE_TYPES } from '../knowledge/types.ts';
import { confidenceOf } from '../knowledge/verification.ts';
import { contentVersion } from '../vault/repository.ts';
import {
  assertValid,
  baseFrontmatter,
  entryOrThrow,
  now,
  parseStoredNote,
  projectOrThrow,
  requirePerson,
  requireRole,
  touch,
  userLink,
  writeAndCommit,
  type ServiceContext,
} from './context.ts';
import { KbError } from './errors.ts';
import { notify } from './notices.ts';
import { createdDay, daysSinceDay, paginate } from './summaries.ts';
import { trackOperation } from './tracking.ts';

/**
 * «Preguntar a la base» and the requests of knowledge (SC-2026-058). A question gets the three verified entries that
 * answer it best, each with its fragment and its link: the answer is its sources, never a text written by a model.
 * The question is not kept anywhere, not even in the audit trail. Without a verified entry, the person may ask for the
 * topic: a request `SOL-…` in `_Solicitudes/`, with what the person decided to ask, that a contributor takes and
 * resolves with the entry that answers it, or a reviewer discards with a reason. Whoever asked hears of each step.
 */

export const REQUEST_STATES = ['abierta', 'tomada', 'resuelta', 'descartada'] as const;
export type RequestState = (typeof REQUEST_STATES)[number];
/** How many verified entries answer a question, and how many others are shown apart. */
export const ANSWERS = 3;
const OTHERS = 5;
/** A request open longer than this is counted in Inicio. */
export const STALE_REQUEST_DAYS = 14;
export const DISCARD_REASON = { min: 10, max: 500 } as const;
/** What an answer cannot be: what is not knowledge yet. */
const NOT_ANSWERS = new Set(['solicitud', 'propuesta', 'usuario', 'indice']);

export interface AskInput {
  q: string;
  proyecto?: string | undefined;
}

function answer(entry: Entry, fragment: string) {
  const verified = entry.frontmatter['fecha_verificacion'];
  return {
    id: entry.id,
    titulo: entry.title,
    tipo: entry.type,
    ...(entry.projectCode ? { proyecto: entry.projectCode } : {}),
    fragmento: fragment,
    confianza: confidenceOf(entry),
    ...(typeof verified === 'string' ? { fecha_verificacion: verified } : {}),
    enlace: `/consulta/${entry.id}`,
  };
}

/**
 * The answer to a question: up to three verified entries, the best ranked, and apart the others found, marked. A read
 * that is never audited nor counted with its text: the question goes nowhere.
 */
export function ask(ctx: ServiceContext, actor: Actor, input: AskInput) {
  return trackOperation(ctx, actor, 'preguntar', 'read', async () => {
    requireRole(actor, 'lector');
    const project = input.proyecto ? projectOrThrow(ctx, actor, input.proyecto).projectCode : undefined;
    const { hits } = ctx.deps.index.search(
      input.q,
      { projects: actor.projects, ...(project ? { project } : {}), types: [...VERIFIABLE_TYPES], activeOnly: true },
      50,
    );
    const found = hits.filter((hit) => !NOT_ANSWERS.has(hit.entry.type));
    const verified = found.filter((hit) => confidenceOf(hit.entry) === 'verificada');
    const others = found.filter((hit) => confidenceOf(hit.entry) !== 'verificada');
    return {
      value: {
        verificadas: verified.slice(0, ANSWERS).map((hit) => answer(hit.entry, hit.snippet)),
        sin_verificar: others.slice(0, OTHERS).map((hit) => answer(hit.entry, hit.snippet)),
        total: found.length,
        ...(verified.length
          ? {}
          : { aviso: 'No hay una entrada verificada sobre esto. Puede pedir el tema: alguien del proyecto lo documenta.', puede_pedir: true }),
      },
    };
  });
}

export interface RequestInput {
  proyecto: string;
  titulo: string;
  detalle?: string | undefined;
}

/** What a request says in a list. */
function requestRow(entry: Entry, at: Date) {
  const state = String(entry.frontmatter['estado_solicitud']) as RequestState;
  const who = (field: string) => {
    const target = linkTarget(entry.frontmatter[field]);
    return target ? target.replace(/^USR-/, '') : undefined;
  };
  const taker = who('tomada_por');
  const answeredBy = linkTarget(entry.frontmatter['respondida_por']);
  const reason = entry.frontmatter['motivo_descarte'];
  return {
    id: entry.id,
    titulo: entry.title,
    ...(entry.projectCode ? { proyecto: entry.projectCode } : {}),
    estado: state,
    solicitante: who('solicitante') ?? '',
    ...(taker ? { tomada_por: taker } : {}),
    ...(answeredBy ? { respondida_por: answeredBy } : {}),
    ...(typeof reason === 'string' ? { motivo_descarte: reason } : {}),
    creado: createdDay(entry),
    dias_abierta: daysSinceDay(createdDay(entry), at),
    version: entry.version,
  };
}

/** Asks for a topic: a request `abierta` in the vault, with who asked. Any role asks. */
export function requestKnowledge(ctx: ServiceContext, actor: Actor, input: RequestInput) {
  return trackOperation(ctx, actor, 'pedir_tema', 'write', async () => {
    requireRole(actor, 'lector');
    const code = projectOrThrow(ctx, actor, input.proyecto).projectCode;
    if (!code) throw new KbError('INVALID_ARGUMENT', 'Indique el proyecto del tema');
    const title = input.titulo.trim();
    const detail = input.detalle?.trim() ?? '';
    if (title.length < 5 || title.length > 120)
      throw new KbError('INVALID_ARGUMENT', 'El título dice qué se necesita: de 5 a 120 caracteres', {
        problemas: [{ campo: 'titulo', mensaje: 'De 5 a 120 caracteres' }],
      });
    if (detail.length > 4000) throw new KbError('TOO_LARGE', 'El detalle pasa de 4000 caracteres');
    if (scanSecrets(`${title}\n${detail}`).length) throw new KbError('SECRET_DETECTED', 'La solicitud parece incluir secretos');
    const id = recordId('solicitud', code, now(ctx));
    const frontmatter: Frontmatter = {
      ...baseFrontmatter(ctx, actor, 'solicitud', id, title, code, actor.agent ? 'ia' : 'humano'),
      estado_solicitud: 'abierta',
      solicitante: userLink(actor),
    };
    const note: ParsedNote = { frontmatter, body: buildBody('solicitud', title, { 'Qué se necesita': detail || title }) };
    const path = `${folderFor({ type: 'solicitud' })}/${fileNameFor('solicitud', id, title)}`;
    assertValid(ctx, path, note);
    const raw = serializeNote(note.frontmatter, note.body);
    const commit = await ctx.mutex.run(() => writeAndCommit(ctx, actor, [{ path, raw }], `kb(solicitar): ${id} ${title}`, 'solicitar'));
    return { value: { id, ruta: path, estado: 'abierta' as const, commit }, ids: [id], commit };
  });
}

/** A request the actor reaches, or NOT_FOUND. */
function requestOrThrow(ctx: ServiceContext, actor: Actor, id: string): Entry {
  const entry = entryOrThrow(ctx, actor, id);
  if (entry.type !== 'solicitud') throw new KbError('INVALID_ARGUMENT', `${id} no es una solicitud`);
  return entry;
}

/** Changes a request on disk, under the lock, checking its state there; tells whoever asked. */
async function changeRequest(
  ctx: ServiceContext,
  actor: Actor,
  id: string,
  from: readonly RequestState[],
  change: (frontmatter: Frontmatter, body: string) => { frontmatter: Frontmatter; body: string },
  step: { message: string; kind: 'solicitud_tomada' | 'solicitud_resuelta' | 'solicitud_descartada'; text: (title: string) => string },
) {
  const entry = requestOrThrow(ctx, actor, id);
  const result = await ctx.mutex.run(async () => {
    const raw = await ctx.deps.repo.read(entry.path);
    if (raw === undefined) throw new KbError('NOT_FOUND', `La solicitud ${id} ya no existe`);
    const previous = parseStoredNote(entry.id, raw);
    const state = String(previous.frontmatter['estado_solicitud']) as RequestState;
    if (!from.includes(state)) throw new KbError('INVALID_ARGUMENT', `La solicitud ${id} está ${state}`);
    const next = change({ ...previous.frontmatter }, previous.body);
    touch(ctx, actor, next.frontmatter);
    const note: ParsedNote = { frontmatter: next.frontmatter, body: next.body };
    assertValid(ctx, entry.path, note);
    const updated = serializeNote(note.frontmatter, note.body);
    const commit = await writeAndCommit(ctx, actor, [{ path: entry.path, raw: updated, before: raw }], `kb(solicitud): ${id} ${step.message}`, 'solicitud');
    return { commit, version: contentVersion(updated), asker: linkTarget(previous.frontmatter['solicitante'])?.replace(/^USR-/, '') };
  });
  if (result.asker) await notify(ctx, actor, [{ para: result.asker, tipo: step.kind, entrada: id, texto: step.text(entry.title) }]);
  return { value: { id, estado: step.message, version: result.version, commit: result.commit }, ids: [id], commit: result.commit };
}

/** Takes a request: a contributor or more of its project; it says who has it. */
export function takeRequest(ctx: ServiceContext, actor: Actor, id: string) {
  return trackOperation(ctx, actor, 'tomar_solicitud', 'write', async () => {
    requireRole(actor, 'contribuidor');
    return changeRequest(
      ctx,
      actor,
      id,
      ['abierta'],
      (frontmatter, body) => ({ frontmatter: { ...frontmatter, estado_solicitud: 'tomada', tomada_por: userLink(actor) }, body }),
      { message: 'tomada', kind: 'solicitud_tomada', text: (title) => `${actor.user} tomó su solicitud «${title}»: la está documentando.` },
    );
  });
}

/** Resolves a request with the entry that answers it, which must exist and be knowledge. */
export function resolveRequest(ctx: ServiceContext, actor: Actor, id: string, entrada: string) {
  return trackOperation(ctx, actor, 'resolver_solicitud', 'write', async () => {
    requireRole(actor, 'contribuidor');
    const answerEntry = ctx.deps.index.get(entrada.trim());
    if (!answerEntry)
      throw new KbError('NOT_FOUND', `No hay una entrada ${entrada} que responda la solicitud`, { problemas: [{ campo: 'entrada', mensaje: 'No existe' }] });
    entryOrThrow(ctx, actor, answerEntry.id);
    if (NOT_ANSWERS.has(answerEntry.type))
      throw new KbError('INVALID_ARGUMENT', `${answerEntry.id} no responde una solicitud: indique una entrada de conocimiento`);
    // Whoever took it resolves it, or a reviewer; an open one is taken and resolved at once.
    const current = requestOrThrow(ctx, actor, id);
    const taker = linkTarget(current.frontmatter['tomada_por'])?.replace(/^USR-/, '');
    if (taker && taker !== actor.user && !hasRole(actor.role, 'revisor'))
      throw new KbError('FORBIDDEN', `La solicitud la tomó ${taker}: la resuelve esa persona o un revisor`);
    return changeRequest(
      ctx,
      actor,
      id,
      ['abierta', 'tomada'],
      (frontmatter, body) => ({
        frontmatter: {
          ...frontmatter,
          estado_solicitud: 'resuelta',
          respondida_por: wikilink(answerEntry.id),
          tomada_por: frontmatter['tomada_por'] ?? userLink(actor),
        },
        body: replaceSection(body, 'Resolución', `La responde [[${answerEntry.id}]] (${answerEntry.title}).`),
      }),
      {
        message: 'resuelta',
        kind: 'solicitud_resuelta',
        text: (title) => `Su solicitud «${title}» está resuelta: la responde ${answerEntry.id} (${answerEntry.title}).`,
      },
    );
  });
}

/** Discards a request with a reason: a reviewer or more. */
export function discardRequest(ctx: ServiceContext, actor: Actor, id: string, motivo: string) {
  return trackOperation(ctx, actor, 'descartar_solicitud', 'write', async () => {
    requireRole(actor, 'revisor');
    requirePerson(actor);
    const reason = motivo.trim();
    if (reason.length < DISCARD_REASON.min || reason.length > DISCARD_REASON.max) {
      const message = `El motivo dice por qué se descarta: de ${DISCARD_REASON.min} a ${DISCARD_REASON.max} caracteres`;
      throw new KbError('INVALID_ARGUMENT', message, { problemas: [{ campo: 'motivo', mensaje: message }] });
    }
    return changeRequest(
      ctx,
      actor,
      id,
      ['abierta', 'tomada'],
      (frontmatter, body) => ({
        frontmatter: { ...frontmatter, estado_solicitud: 'descartada', motivo_descarte: reason },
        body: replaceSection(body, 'Resolución', `Descartada: ${reason}`),
      }),
      { message: 'descartada', kind: 'solicitud_descartada', text: (title) => `Su solicitud «${title}» se descartó: ${reason}` },
    );
  });
}

export interface RequestsQuery {
  proyecto?: string | undefined;
  estado?: RequestState | undefined;
  cursor?: string | undefined;
  limit: number;
}

/** The requests the actor reaches: open and taken first, the oldest first, then the rest, the newest first. */
export function listRequests(ctx: ServiceContext, actor: Actor, input: RequestsQuery) {
  return trackOperation(ctx, actor, 'ver_solicitudes', 'read', async () => {
    requireRole(actor, 'lector');
    const project = input.proyecto ? projectOrThrow(ctx, actor, input.proyecto).projectCode : undefined;
    const at = now(ctx);
    const pending = (entry: Entry) => ['abierta', 'tomada'].includes(String(entry.frontmatter['estado_solicitud']));
    const all = ctx.deps.index
      .list({ projects: actor.projects, ...(project ? { project } : {}), types: ['solicitud'] })
      .filter((entry) => !input.estado || entry.frontmatter['estado_solicitud'] === input.estado)
      .sort(
        (a, b) =>
          Number(pending(b)) - Number(pending(a)) ||
          (pending(a) ? createdDay(a).localeCompare(createdDay(b)) : createdDay(b).localeCompare(createdDay(a))) ||
          a.id.localeCompare(b.id),
      );
    const { page, next_cursor } = paginate(all, input.cursor, input.limit);
    return { value: { total: all.length, solicitudes: page.map((entry) => requestRow(entry, at)), next_cursor } };
  });
}

/** How many requests the actor reaches are open longer than 14 days: what Inicio counts. */
export function staleRequests(ctx: ServiceContext, actor: Pick<Actor, 'projects'>): number {
  const at = now(ctx);
  return ctx.deps.index
    .list({ projects: actor.projects, types: ['solicitud'] })
    .filter((entry) => entry.frontmatter['estado_solicitud'] === 'abierta' && daysSinceDay(createdDay(entry), at) > STALE_REQUEST_DAYS).length;
}
