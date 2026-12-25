import { createHash } from 'node:crypto';
import type { Actor } from '../access/roles.ts';
import { documentFilePath, inspectDocument, namesOwnAttachment } from '../knowledge/documents.ts';
import { projectCodeFromId, recordId } from '../knowledge/ids.ts';
import { fileNameFor } from '../knowledge/layout.ts';
import { appendToSection, linkKey, linkTarget, noteName, relink, serializeNote, unlink, type ParsedNote } from '../knowledge/note.ts';
import { RECORD_TYPES, type Entry, type EntryType } from '../knowledge/types.ts';
import { readNote } from '../vault/repository.ts';
import {
  assertValid,
  issuesFor,
  linkTo,
  now,
  parseStoredNote,
  requireWholeServer,
  type ServiceContext,
  today,
  touch,
  type VaultWrite,
  writeAndCommit,
} from './context.ts';
import { registerDocument, versionNote } from './documents.ts';
import { KbError } from './errors.ts';
import { duplicateContent, forgetRecentChanges } from './health.ts';
import { lookAlikes } from './similar.ts';
import { requireConfirmation } from './high-risk.ts';
import { recheckVault, reload, syncManualChanges } from './sync.ts';
import { trackOperation } from './tracking.ts';

/**
 * The repairs of Salud (SC-2026-031): one for each kind of finding, the administrator's, each in a commit with who made
 * it and in the audit trail as `reparar_salud`. What it is asked to repair must still be there: otherwise
 * `FINDING_GONE`, because someone fixed it, or it changed, since the report was made.
 */
export type RepairInput =
  | { tipo: 'nota_que_no_carga'; ruta: string; contenido: string }
  | { tipo: 'id_repetido'; conserva: string; otra: string }
  | { tipo: 'adjunto_sin_ficha'; ruta: string; accion: 'registrar' | 'quitar' }
  | { tipo: 'documento_sin_archivo'; id: string; accion: 'archivar' }
  | { tipo: 'documento_sin_archivo'; id: string; accion: 'subir'; bytes: Uint8Array }
  | { tipo: 'documento_modificado'; id: string; accion: 'aceptar' | 'volver' }
  | { tipo: 'entradas_parecidas'; a: string; b: string; accion: 'relacionar' }
  | { tipo: 'vault_bloqueado' }
  // SC-2026-044: a broken link pointed elsewhere or taken away, a field that breaks the rules, two copies related.
  | { tipo: 'enlace_roto'; id: string; enlace: string; accion: 'reemplazar'; destino: string }
  | { tipo: 'enlace_roto'; id: string; enlace: string; accion: 'quitar' }
  | { tipo: 'campo_invalido'; id: string; campo: string; valor: FieldValue }
  | { tipo: 'contenido_duplicado'; a: string; b: string; accion: 'relacionar' };

/** What a field of the frontmatter is set to from Salud; `null` (or empty) takes it away. */
export type FieldValue = string | string[] | number | boolean | null;

/** The fields Salud does not set one by one: the ID and the type go with the name of the file (the editor of the text). */
const FIELDS_OF_THE_TEXT = new Set(['id', 'tipo', 'cuerpo', 'contenido', '(raíz)']);

export interface RepairResult {
  commit?: string;
  detalle: string;
}

/** How far back the history is read for the file a document registered: far more versions than any has. */
const MAX_HISTORY = 100;

function gone(what: string): never {
  throw new KbError('FINDING_GONE', `${what}: ya no figura en Salud; vuelva a revisar`);
}

function sumOf(bytes: Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex');
}

function nameOf(path: string): string {
  return path.slice(path.lastIndexOf('/') + 1);
}

/**
 * What is wrong with the text of a note: why it does not load, or the rules it breaks once loaded (SC-2026-044: a
 * possible secret, a conflict marker, its size, its ID). Undefined when nothing is.
 */
function textProblem(ctx: ServiceContext, path: string): string | undefined {
  const problem = ctx.state.problems.find((item) => item.path === path);
  if (problem) return problem.message;
  const entry = ctx.deps.index.all().find((one) => one.path === path);
  const issues = entry ? issuesFor(ctx, path, entry) : [];
  return issues.length ? issues.map((issue) => `${issue.field}: ${issue.message}`).join('; ') : undefined;
}

/** The raw text of a note that does not load or breaks the rules, with why: what the editor of Salud opens. */
export function brokenNote(ctx: ServiceContext, actor: Actor, input: { ruta: string }) {
  return trackOperation(ctx, actor, 'nota_que_no_carga', 'read', async () => {
    requireWholeServer(actor);
    const error = textProblem(ctx, input.ruta) ?? gone(`La nota ${input.ruta}`);
    const contenido = (await ctx.deps.repo.read(input.ruta)) ?? gone(`La nota ${input.ruta}`);
    return { value: { ruta: input.ruta, contenido, error } };
  });
}

/** One repair of Salud; `vault_bloqueado` and `nota_que_no_carga` need the session confirmed with the second factor. */
export function repair(ctx: ServiceContext, actor: Actor, input: RepairInput) {
  return trackOperation(ctx, actor, 'reparar_salud', 'write', async () => {
    requireWholeServer(actor);
    const confirmed = input.tipo === 'vault_bloqueado' || input.tipo === 'nota_que_no_carga' ? requireConfirmation(ctx, actor) : false;
    const { result, ids } = await run(ctx, actor, input);
    forgetRecentChanges(ctx);
    return {
      value: result,
      ids,
      ...(result.commit ? { commit: result.commit } : {}),
      // The kind of repair, named in the audit line: a repair touches one finding.
      counts: { [input.tipo]: 1 },
      ...(confirmed ? { confirmed } : {}),
    };
  });
}

async function run(ctx: ServiceContext, actor: Actor, input: RepairInput): Promise<{ result: RepairResult; ids: string[] }> {
  switch (input.tipo) {
    case 'nota_que_no_carga':
      return fixBrokenNote(ctx, actor, input.ruta, input.contenido);
    case 'id_repetido':
      return renumberCopy(ctx, actor, input.conserva, input.otra);
    case 'adjunto_sin_ficha':
      return input.accion === 'quitar' ? removeOrphan(ctx, actor, input.ruta) : registerOrphan(ctx, actor, input.ruta);
    case 'documento_sin_archivo':
      return input.accion === 'subir' ? uploadMissing(ctx, actor, input.id, input.bytes) : archiveDocument(ctx, actor, input.id);
    case 'documento_modificado':
      return input.accion === 'aceptar' ? acceptModified(ctx, actor, input.id) : restoreRegistered(ctx, actor, input.id);
    case 'entradas_parecidas':
      return relateLookAlikes(ctx, actor, input.a, input.b);
    case 'vault_bloqueado':
      return releaseVault(ctx);
    case 'enlace_roto':
      return fixBrokenLink(ctx, actor, input);
    case 'campo_invalido':
      return fixField(ctx, actor, input.id, input.campo, input.valor);
    case 'contenido_duplicado':
      return relateDuplicates(ctx, actor, input.a, input.b);
  }
}

/** Whether a link of an entry still leads nowhere. */
function stillBroken(ctx: ServiceContext, id: string, link: string): boolean {
  return ctx.deps.index.brokenLinks(id).some((one) => linkKey(one) === linkKey(link));
}

/**
 * Up to five entries a broken link may have meant (SC-2026-044), by the words of what it names: the administrator picks
 * one and the note is corrected without opening it.
 */
export function linkSuggestions(ctx: ServiceContext, actor: Actor, input: { id: string; enlace: string }) {
  return trackOperation(ctx, actor, 'sugerir_enlace', 'read', async () => {
    requireWholeServer(actor);
    if (!stillBroken(ctx, input.id, input.enlace)) gone(`El enlace [[${input.enlace}]] de ${input.id}`);
    const words = noteName(input.enlace).replace(/[-_.]+/g, ' ');
    const { hits } = ctx.deps.index.search(words, { activeOnly: true }, MAX_SUGGESTIONS + 1);
    const sugerencias = hits
      .filter((hit) => hit.entry.id !== input.id)
      .slice(0, MAX_SUGGESTIONS)
      .map((hit) => ({ id: hit.entry.id, titulo: hit.entry.title, tipo: hit.entry.type }));
    return { value: { enlace: input.enlace, sugerencias } };
  });
}

/** How many destinations Salud suggests for a broken link. */
const MAX_SUGGESTIONS = 5;

/**
 * A broken link pointed at the entry chosen, or taken away leaving its text (SC-2026-044), in the body and in the
 * frontmatter: a field whose value was only that link goes, an item of a list goes. The note must pass the rules of any
 * write.
 */
async function fixBrokenLink(ctx: ServiceContext, actor: Actor, input: Extract<RepairInput, { tipo: 'enlace_roto' }>) {
  const { id, enlace } = input;
  if (!stillBroken(ctx, id, enlace)) gone(`El enlace [[${enlace}]] de ${id}`);
  const target = input.accion === 'reemplazar' ? (ctx.deps.index.get(input.destino) ?? notFound(input.destino)) : undefined;
  return ctx.mutex.run(async () => {
    if (!stillBroken(ctx, id, enlace)) gone(`El enlace [[${enlace}]] de ${id}`);
    const entry = ctx.deps.index.get(id) ?? gone(`La entrada ${id}`);
    const raw = (await ctx.deps.repo.read(entry.path)) ?? gone(`La entrada ${id}`);
    const note = parseStoredNote(id, raw);
    const matches = (value: unknown) => typeof value === 'string' && linkKey(linkTarget(value) ?? '') === linkKey(enlace);
    for (const [key, value] of Object.entries(note.frontmatter)) {
      if (target) {
        // A value that was only the link becomes a link as the server writes them, with the title; others keep their text.
        const pointed = (item: unknown) =>
          matches(item) ? linkTo(ctx, actor, target.id) : typeof item === 'string' ? relink(item, enlace, noteName(target.path)) : item;
        if (typeof value === 'string') note.frontmatter[key] = pointed(value);
        else if (Array.isArray(value)) note.frontmatter[key] = value.map(pointed);
      } else if (Array.isArray(value)) {
        const kept = value.filter((item) => !matches(item));
        if (kept.length !== value.length) note.frontmatter[key] = kept;
      } else if (matches(value)) {
        delete note.frontmatter[key];
      } else if (typeof value === 'string') {
        note.frontmatter[key] = unlink(value, enlace);
      }
    }
    note.body = target ? relink(note.body, enlace, noteName(target.path)) : unlink(note.body, enlace);
    touch(ctx, actor, note.frontmatter);
    assertValid(ctx, entry.path, note);
    const what = target ? `apunta a ${target.id}` : 'quitado';
    const commit = await writeAndCommit(
      ctx,
      actor,
      [{ path: entry.path, raw: serializeNote(note.frontmatter, note.body), before: raw }],
      `kb(salud): el enlace [[${enlace}]] de ${id} ${what}`,
      'reparar-salud',
    );
    return { result: { commit, detalle: `El enlace [[${enlace}]] de ${id} ${what}` }, ids: [id, ...(target ? [target.id] : [])] };
  });
}

function notFound(id: string): never {
  throw new KbError('NOT_FOUND', `La entrada ${id} no existe`);
}

/** The fields of an entry that break the rules, by their first part (`tecnologias.0` is `tecnologias`). */
function failingFields(ctx: ServiceContext, entry: Entry): Set<string> {
  return new Set(issuesFor(ctx, entry.path, entry).map((issue) => issue.field.split('.')[0]!));
}

/**
 * One field that breaks the rules, set to what the administrator wrote, or taken away when empty (SC-2026-044): the note
 * must then pass the rules of any write (the schema, the secrets). The ID and the type go with the editor of the text.
 */
async function fixField(ctx: ServiceContext, actor: Actor, id: string, field: string, value: FieldValue) {
  const failing = () => {
    const entry = ctx.deps.index.get(id);
    return entry !== undefined && failingFields(ctx, entry).has(field);
  };
  if (FIELDS_OF_THE_TEXT.has(field) || !failing()) gone(`El campo ${field} de ${id}`);
  return ctx.mutex.run(async () => {
    if (!failing()) gone(`El campo ${field} de ${id}`);
    const entry = ctx.deps.index.get(id) ?? gone(`La entrada ${id}`);
    const raw = (await ctx.deps.repo.read(entry.path)) ?? gone(`La entrada ${id}`);
    const note = parseStoredNote(id, raw);
    const cleaned = Array.isArray(value) ? value.map((item) => item.trim()).filter(Boolean) : typeof value === 'string' ? value.trim() : value;
    if (cleaned === null || cleaned === '' || (Array.isArray(cleaned) && !cleaned.length)) delete note.frontmatter[field];
    else note.frontmatter[field] = cleaned;
    touch(ctx, actor, note.frontmatter);
    assertValid(ctx, entry.path, note);
    const commit = await writeAndCommit(
      ctx,
      actor,
      [{ path: entry.path, raw: serializeNote(note.frontmatter, note.body), before: raw }],
      `kb(salud): corrige ${field} de ${id}`,
      'reparar-salud',
    );
    return { result: { commit, detalle: `${field} de ${id} corregido` }, ids: [id] };
  });
}

/** Two current entries with the same text that neither names (SC-2026-044): each names the other in `relacionados`. */
async function relateDuplicates(ctx: ServiceContext, actor: Actor, a: string, b: string) {
  const [first, second] = a < b ? [a, b] : [b, a];
  const still = () => duplicateContent(ctx, ctx.deps.index.all()).some(([x, y]) => x === first && y === second);
  return relatePair(ctx, actor, first, second, still, 'tienen el mismo texto');
}

/**
 * The raw text of a note that does not load, written only if it loads now and passes the same checks as any write
 * (fields and secrets): the one write of the panel without a form, for these notes only. Its ID must not be another's.
 */
async function fixBrokenNote(ctx: ServiceContext, actor: Actor, path: string, text: string) {
  if (!textProblem(ctx, path)) gone(`La nota ${path}`);
  const didNotLoad = ctx.state.problems.some((problem) => problem.path === path);
  const read = readNote(path, text);
  if (!read || !('entry' in read)) {
    throw new KbError('VALIDATION_FAILED', `La nota sigue sin cargar: ${read?.problem.message ?? 'no es una nota de la base'}`, {
      problemas: [read?.problem.message],
    });
  }
  const { entry } = read;
  const other = ctx.deps.index.get(entry.id);
  if (other && other.path !== path) throw new KbError('INVALID_ARGUMENT', `El ID ${entry.id} ya es de ${other.path}: elija otro`);
  assertValid(ctx, path, entry);
  return ctx.mutex.run(async () => {
    const before = await ctx.deps.repo.read(path);
    const commit = await writeAndCommit(
      ctx,
      actor,
      [{ path, raw: text, ...(before !== undefined ? { before } : {}) }],
      didNotLoad ? `kb(salud): ${entry.id} vuelve a cargar` : `kb(salud): el texto de ${entry.id} cumple las reglas`,
      'reparar-salud',
    );
    ctx.state.problems = ctx.state.problems.filter((problem) => problem.path !== path);
    return { result: { commit, detalle: didNotLoad ? `${entry.id} vuelve a cargar` : `El texto de ${entry.id} cumple las reglas` }, ids: [entry.id] };
  });
}

/**
 * Two notes with one ID: the one kept keeps it, and the links that already existed with it (they cannot say which one
 * they meant); the other takes a new ID of its type, with the file name it gives. Only the IDs a record gets by its
 * date: a module, a table or a project is named by its code, and its copy is fixed by hand.
 */
async function renumberCopy(ctx: ServiceContext, actor: Actor, kept: string, other: string) {
  const duplicate = ctx.deps.index.duplicates().find((item) => item.paths.includes(kept) && item.paths.includes(other));
  if (!duplicate || kept === other) gone(`El ID repetido entre ${kept} y ${other}`);
  return ctx.mutex.run(async () => {
    const raw = (await ctx.deps.repo.read(other)) ?? gone(`La nota ${other}`);
    const note = parseStoredNote(duplicate.id, raw);
    const type = String(note.frontmatter['tipo']) as EntryType;
    const code = projectCodeFromId(duplicate.id);
    if (!RECORD_TYPES.has(type) || !code) {
      throw new KbError('INVALID_ARGUMENT', `${duplicate.id} lo da su código, no la fecha: la copia se corrige a mano en el vault`);
    }
    const id = recordId(type, code, now(ctx));
    note.frontmatter['id'] = id;
    touch(ctx, actor, note.frontmatter);
    const folder = other.slice(0, other.lastIndexOf('/'));
    const path = `${folder}/${fileNameFor(type, id, String(note.frontmatter['titulo'] ?? id))}`;
    assertValid(ctx, path, note);
    const commit = await writeAndCommit(
      ctx,
      actor,
      [
        { path, raw: serializeNote(note.frontmatter, note.body) },
        { path: other, before: raw },
      ],
      `kb(salud): la copia de ${duplicate.id} pasa a ser ${id}`,
      'reparar-salud',
    );
    // Both files had the ID: the index reads them again, as after a restart.
    await reload(ctx);
    return { result: { commit, detalle: `${kept} conserva ${duplicate.id}; la copia es ${id}` }, ids: [duplicate.id, id] };
  });
}

/**
 * Two changes that look like one (SC-2026-035): each names the other in `relacionados`, in one commit. Whoever wants
 * one retired in favour of the other proposes it from the panel (SC-2026-022). Relating them is not an edit of what they
 * claim: their verdicts stay.
 */
async function relateLookAlikes(ctx: ServiceContext, actor: Actor, a: string, b: string) {
  const [first, second] = a < b ? [a, b] : [b, a];
  const still = () => lookAlikes(ctx, ctx.deps.index.all()).some((pair) => pair.a === first && pair.b === second);
  return relatePair(ctx, actor, first, second, still, 'se parecen');
}

/** Two entries that each name the other in `relacionados`, in one commit, while `still` says the finding is there. */
async function relatePair(ctx: ServiceContext, actor: Actor, first: string, second: string, still: () => boolean, why: string) {
  if (!still()) gone(`El par ${first} / ${second}`);
  return ctx.mutex.run(async () => {
    if (!still()) gone(`El par ${first} / ${second}`);
    const files: VaultWrite[] = [];
    for (const [id, other] of [
      [first, second],
      [second, first],
    ] as const) {
      const entry = ctx.deps.index.get(id) ?? gone(`La entrada ${id}`);
      const raw = (await ctx.deps.repo.read(entry.path)) ?? gone(`La entrada ${id}`);
      const note = parseStoredNote(id, raw);
      const current = Array.isArray(note.frontmatter['relacionados']) ? (note.frontmatter['relacionados'] as string[]) : [];
      note.frontmatter['relacionados'] = [...current, linkTo(ctx, actor, other)];
      touch(ctx, actor, note.frontmatter);
      assertValid(ctx, entry.path, note);
      files.push({ path: entry.path, raw: serializeNote(note.frontmatter, note.body), before: raw });
    }
    const commit = await writeAndCommit(ctx, actor, files, `kb(salud): relaciona ${first} y ${second}, que ${why}`, 'reparar-salud');
    return { result: { commit, detalle: `${first} y ${second} quedan relacionadas` }, ids: [first, second] };
  });
}

/** Whether a file of a `doc/` folder has no note that describes it. */
async function isOrphan(ctx: ServiceContext, path: string): Promise<boolean> {
  if (!(await ctx.deps.repo.attachmentFiles()).includes(path)) return false;
  const documents = ctx.deps.index.all().filter((entry) => entry.type === 'documento');
  return !documents.some((document) => documentFilePath(document) === path);
}

async function removeOrphan(ctx: ServiceContext, actor: Actor, path: string) {
  if (!(await isOrphan(ctx, path))) gone(`El adjunto ${path}`);
  return ctx.mutex.run(async () => {
    const before = await ctx.deps.repo.readBytes(path);
    const commit = await writeAndCommit(
      ctx,
      actor,
      [{ path, ...(before ? { before } : {}) }],
      `kb(salud): quita ${nameOf(path)}, que no tenía ficha`,
      'reparar-salud',
    );
    return { result: { commit, detalle: `${nameOf(path)} quitado; queda en el historial` }, ids: [] };
  });
}

/**
 * An attachment without its note becomes a document where it is: of the project or the module whose `doc/` folder
 * holds it, with the checks of an upload (format, macros, secrets and a file registered twice).
 */
async function registerOrphan(ctx: ServiceContext, actor: Actor, path: string) {
  if (!(await isOrphan(ctx, path))) gone(`El adjunto ${path}`);
  const folder = path.slice(0, path.lastIndexOf('/doc/'));
  const owner = ctx.deps.index
    .all()
    .find((entry) => (entry.type === 'proyecto' || entry.type === 'modulo') && entry.path.slice(0, entry.path.lastIndexOf('/')) === folder);
  if (!owner?.projectCode) throw new KbError('INVALID_ARGUMENT', `${path} no está en la carpeta doc/ de un proyecto o un módulo: súbalo desde Documentos`);
  const bytes = (await ctx.deps.repo.readBytes(path)) ?? gone(`El adjunto ${path}`);
  const registered = await registerDocument(ctx, actor, {
    project: owner.projectCode,
    ...(owner.type === 'modulo' ? { modulo: owner.id } : {}),
    fileName: nameOf(path),
    bytes,
    resumen: 'Registrado desde Salud: el archivo estaba en el vault sin su ficha.',
    inPlace: path,
  });
  return { result: { commit: registered.commit, detalle: `${nameOf(path)} es el documento ${registered.id}` }, ids: [registered.id] };
}

/** A document whose note names its file inside its own folder: what the repairs of documents act on. */
function documentOf(ctx: ServiceContext, id: string): Entry {
  const entry = ctx.deps.index.get(id);
  if (entry?.type !== 'documento' || !namesOwnAttachment(entry.frontmatter)) gone(`El documento ${id}`);
  return entry;
}

/** A document whose file is missing, and whose note names it inside its own folder. */
async function missingFileOf(ctx: ServiceContext, id: string): Promise<Entry> {
  const entry = documentOf(ctx, id);
  if ((await ctx.deps.repo.stat(documentFilePath(entry))) !== undefined) gone(`El archivo de ${id}`);
  return entry;
}

/** The file a document lost, put back only if it is the one its note registered: its sum says so. */
async function uploadMissing(ctx: ServiceContext, actor: Actor, id: string, bytes: Uint8Array) {
  const entry = await missingFileOf(ctx, id);
  if (sumOf(bytes) !== entry.frontmatter['sha256']) {
    throw new KbError('INVALID_ARGUMENT', `No es el archivo que registró la ficha de ${id}: para otro, use «Nueva versión» en el documento`);
  }
  const path = documentFilePath(entry);
  return ctx.mutex.run(async () => {
    const commit = await writeAndCommit(ctx, actor, [{ path, raw: bytes }], `kb(salud): vuelve el archivo de ${id}`, 'reparar-salud');
    return { result: { commit, detalle: `${nameOf(path)} volvió a su lugar` }, ids: [id] };
  });
}

/** A document whose file is gone stops being offered: archived, which a person can undo. */
async function archiveDocument(ctx: ServiceContext, actor: Actor, id: string) {
  const entry = await missingFileOf(ctx, id);
  return writeNote(
    ctx,
    actor,
    entry,
    (note) => ({ ...note, frontmatter: { ...note.frontmatter, estado: 'archivado' } }),
    `kb(salud): archiva ${id}, sin archivo`,
    `${id} archivado`,
  );
}

/** A document whose file is there but is not the one its note registered. */
async function modifiedOf(ctx: ServiceContext, id: string): Promise<{ entry: Entry; path: string; bytes: Uint8Array }> {
  const entry = documentOf(ctx, id);
  const path = documentFilePath(entry);
  const bytes = await ctx.deps.repo.readBytes(path);
  if (!bytes || sumOf(bytes) === entry.frontmatter['sha256']) gone(`El cambio del archivo de ${id}`);
  return { entry, path, bytes };
}

/** The file changed outside the panel becomes a new version of its document, after the checks of an upload. */
async function acceptModified(ctx: ServiceContext, actor: Actor, id: string) {
  const { entry, path, bytes } = await modifiedOf(ctx, id);
  const inspection = inspectDocument(nameOf(path), bytes, ctx.deps.config.limits.maxDocumentBytes);
  if (inspection.problems.length) throw new KbError('INVALID_ARGUMENT', `No se acepta el archivo de ${id}`, { problemas: inspection.problems });
  const previous = String(entry.frontmatter['version'] ?? '');
  if (!/^\d+$/.test(previous)) {
    throw new KbError('INVALID_ARGUMENT', `La versión de ${id} es "${previous}" y no es un número: súbalo como versión nueva desde el documento`);
  }
  const version = String(Number(previous) + 1);
  return writeNote(
    ctx,
    actor,
    entry,
    (note) => ({
      frontmatter: { ...note.frontmatter, version, sha256: inspection.sha256, tamano_bytes: inspection.tamano_bytes },
      body: appendToSection(note.body, 'Notas de versión', versionNote(version, today(ctx), 'aceptada desde Salud: el archivo cambió fuera del panel')),
    }),
    `kb(salud): ${id} v${version}, el archivo cambiado fuera del panel`,
    `${id} pasa a la versión ${version}`,
    // The changed file goes in the same commit, in case it was never committed.
    [{ path, raw: bytes }],
  );
}

/** The file changed outside the panel goes back to the one its note registered, the last time the history had it. */
async function restoreRegistered(ctx: ServiceContext, actor: Actor, id: string) {
  const { entry, path, bytes } = await modifiedOf(ctx, id);
  for (const commit of await ctx.deps.git.log({ path, limit: MAX_HISTORY })) {
    const old = await ctx.deps.git.showBytes(commit.sha, path).catch(() => undefined);
    if (!old || sumOf(old) !== entry.frontmatter['sha256']) continue;
    return ctx.mutex.run(async () => {
      const sha = await writeAndCommit(ctx, actor, [{ path, raw: old, before: bytes }], `kb(salud): ${id} vuelve al archivo registrado`, 'reparar-salud');
      return { result: { commit: sha, detalle: `${nameOf(path)} volvió al archivo que registró la ficha` }, ids: [id] };
    });
  }
  throw new KbError('ATTACHMENT_NOT_IN_HISTORY', `El historial no tiene el archivo que registró la ficha de ${id}: acéptelo como versión nueva`);
}

/** Rewrites a note under the lock, with who touched it last; `more` goes in the same commit. */
function writeNote(
  ctx: ServiceContext,
  actor: Actor,
  entry: Entry,
  change: (note: ParsedNote) => ParsedNote,
  message: string,
  detalle: string,
  more: VaultWrite[] = [],
) {
  return ctx.mutex.run(async () => {
    const raw = (await ctx.deps.repo.read(entry.path)) ?? gone(`La ficha de ${entry.id}`);
    const next = change(parseStoredNote(entry.id, raw));
    touch(ctx, actor, next.frontmatter);
    assertValid(ctx, entry.path, next);
    const commit = await writeAndCommit(
      ctx,
      actor,
      [{ path: entry.path, raw: serializeNote(next.frontmatter, next.body), before: raw }, ...more],
      message,
      'reparar-salud',
    );
    return { result: { commit, detalle }, ids: [entry.id] };
  });
}

/**
 * «Liberar»: aborts the merge or the rebase left half done, or removes the lock of a git that died, never while a git
 * works; then the vault is looked at again and the edits that waited are committed. A folder git considers another
 * user's needs the command `safe.directory`, run by the administrator of the machine.
 */
async function releaseVault(ctx: ServiceContext) {
  const outcome = await ctx.mutex.run(() => ctx.deps.git.release(now(ctx).getTime()));
  if (outcome.result === 'en-marcha') throw new KbError('GIT_RUNNING', 'Hay un git trabajando en el vault ahora: espere a que termine y vuelva a intentarlo');
  if (outcome.result === 'sin-bloqueo') gone('El bloqueo del vault');
  if (outcome.result === 'no-se-libera') {
    throw new KbError('INVALID_ARGUMENT', `Este bloqueo no se libera desde el servidor: ${outcome.problem?.detail ?? 'revise el vault'}`);
  }
  const still = await recheckVault(ctx);
  if (still)
    return { result: { detalle: `Se deshizo el bloqueo (${outcome.problem?.code}), pero el vault sigue sin admitir escrituras: ${still.detail}` }, ids: [] };
  const committed = await syncManualChanges(ctx).catch(() => []);
  return {
    result: {
      detalle: `Vault liberado (${outcome.problem?.code})${committed.length ? `; se confirmaron ${committed.length} ediciones que esperaban` : ''}`,
    },
    ids: [],
  };
}
