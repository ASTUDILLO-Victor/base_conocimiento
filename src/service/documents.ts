import { createHash } from 'node:crypto';
import type { Actor } from '../access/roles.ts';
import { attachmentFileName, documentFilePath, inspectDocument, namesOwnAttachment, titleFromFileName } from '../knowledge/documents.ts';
import { recordId } from '../knowledge/ids.ts';
import { appendToSection, getSection, serializeNote, type ParsedNote } from '../knowledge/note.ts';
import { stripAccents } from '../knowledge/text.ts';
import { buildBody } from '../knowledge/templates.ts';
import type { Entry, Frontmatter } from '../knowledge/types.ts';
import { fileNameFor, folderFor, moduleFolderOf, projectSlugOf } from '../knowledge/layout.ts';
import {
  assertPathFits,
  assertValid,
  baseFrontmatter,
  entryOrThrow,
  linkTo,
  now,
  parseStoredNote,
  projectOrThrow,
  requireProject,
  requireRole,
  today,
  touch,
  writeAndCommit,
  type ServiceContext,
  type VaultWrite,
} from './context.ts';
import { personLink } from './card-fields.ts';
import { KbError } from './errors.ts';
import { assertRepositoryOf } from './repositories.ts';
import { documentSummary, paginate } from './summaries.ts';
import { trackOperation } from './tracking.ts';
import { documentTextOf, indexDocumentText, MAX_EXTRACTIONS_PER_SEARCH, textHasWords, textMatch } from './document-text.ts';

export interface DocumentInput {
  project: string;
  /** MOD-… when the document belongs to a module. */
  modulo?: string;
  /** The git remote the uploader works in; when present it must be one of the project's repositories (ADR-016). */
  repositorio?: string;
  /** Original file name; the attachment keeps it as far as Windows allows. */
  fileName: string;
  bytes: Uint8Array;
  titulo?: string;
  resumen?: string;
  version?: string;
  fecha_documento?: string;
  /** What document it is, who keeps it up to date (a user) and when it is reviewed again (SC-2026-049). */
  clase?: string;
  responsable?: string;
  revisar_el?: string;
  /**
   * The vault path of an attachment already there without its note (Salud, SC-2026-031): the note is written next to it,
   * and the file, already in the history, is not written again. It must be where an upload of it would go.
   */
  inPlace?: string;
}

export interface DocumentVersionInput {
  id: string;
  fileName: string;
  bytes: Uint8Array;
  /** Required when the current version is not a plain number. */
  version?: string;
  notas?: string;
}

export function versionNote(version: string, date: string, text: string): string {
  return `- **v${version}** (${date}): ${text}`;
}

function moduleOf(ctx: ServiceContext, actor: Actor, id: string, projectCode: string): Entry {
  const entry = entryOrThrow(ctx, actor, id);
  if (entry.type !== 'modulo' || entry.projectCode !== projectCode) throw new KbError('INVALID_ARGUMENT', `${id} no es un módulo del proyecto ${projectCode}`);
  return entry;
}

/** The same bytes registered twice in a project would be two notes for one file. */
function assertNewDocument(ctx: ServiceContext, projectCode: string, sha256: string, except?: string): void {
  const same = ctx.deps.index
    .list({ project: projectCode, types: ['documento'] })
    .find((entry) => entry.id !== except && entry.frontmatter['sha256'] === sha256);
  if (same) {
    throw new KbError('POSSIBLE_DUPLICATE', `Ese archivo ya está registrado como ${same.id}`, { similar: [{ id: same.id, titulo: same.title, similitud: 1 }] });
  }
}

function inspectOrThrow(ctx: ServiceContext, fileName: string, bytes: Uint8Array) {
  const inspection = inspectDocument(fileName, bytes, ctx.deps.config.limits.maxDocumentBytes);
  if (inspection.problems.length) throw new KbError('INVALID_ARGUMENT', `No se acepta ${fileName}`, { problemas: inspection.problems });
  return inspection;
}

/**
 * Stores an attachment untouched next to its DOC note: in the module's `doc/` folder when it belongs
 * to a module, otherwise in the project's. Any contributor of the project (ADR-019).
 */
export function registerDocument(ctx: ServiceContext, actor: Actor, input: DocumentInput) {
  return trackOperation(ctx, actor, 'registrar_documento', 'write', async () => {
    requireRole(actor, 'contribuidor');
    const project = projectOrThrow(ctx, actor, input.project);
    if (input.repositorio !== undefined) assertRepositoryOf(ctx, actor, project, input.repositorio);
    const code = project.projectCode!;
    const moduleEntry = input.modulo ? moduleOf(ctx, actor, input.modulo, code) : undefined;
    const inspection = inspectOrThrow(ctx, input.fileName, input.bytes);
    assertNewDocument(ctx, code, inspection.sha256);

    const folder = folderFor({ type: 'documento', projectSlug: projectSlugOf(project), moduleFolder: moduleEntry ? moduleFolderOf(moduleEntry) : undefined });
    const fileName = attachmentFileName(input.fileName);
    const filePath = `${folder}/${fileName}`;
    const title = (input.titulo ?? titleFromFileName(input.fileName)).trim();
    const id = recordId('documento', code, now(ctx));
    const version = input.version?.trim() || '1';
    const frontmatter: Frontmatter = {
      ...baseFrontmatter(ctx, actor, 'documento', id, title, code, 'humano'),
      ...(moduleEntry ? { modulo: linkTo(ctx, actor, moduleEntry.id, ['modulo']) } : {}),
      archivo: `doc/${fileName}`,
      formato: inspection.formato,
      version,
      sha256: inspection.sha256,
      tamano_bytes: inspection.tamano_bytes,
      ...(input.fecha_documento ? { fecha_documento: input.fecha_documento } : {}),
      // SC-2026-049: the schema of the vault checks the class and the date, with the list to choose from.
      ...(input.clase ? { clase: input.clase } : {}),
      ...(input.responsable ? { responsable: personLink(ctx, input.responsable) } : {}),
      ...(input.revisar_el ? { revisar_el: input.revisar_el } : {}),
    };
    const note: ParsedNote = {
      frontmatter,
      body: buildBody('documento', title, { Resumen: input.resumen ?? '', 'Notas de versión': versionNote(version, today(ctx), 'versión inicial') }),
    };
    const notePath = `${folder}/${fileNameFor('documento', id, title)}`;
    assertPathFits(filePath);
    assertPathFits(notePath);
    assertValid(ctx, notePath, note);

    if (input.inPlace !== undefined && input.inPlace !== filePath) {
      throw new KbError('INVALID_ARGUMENT', `${input.inPlace} no está donde quedaría como documento (${filePath}): súbalo desde Documentos`);
    }

    // Only the disk check and the write hold the lock; permissions and validation ran before it.
    const commit = await ctx.mutex.run(async () => {
      if (input.inPlace === undefined && (await ctx.deps.repo.readBytes(filePath))) {
        throw new KbError('POSSIBLE_DUPLICATE', `Ya hay un archivo ${fileName} en ${folder}`, undefined, 'nueva_version_documento');
      }
      const files: VaultWrite[] = [
        ...(input.inPlace === undefined ? [{ path: filePath, raw: input.bytes }] : []),
        { path: notePath, raw: serializeNote(note.frontmatter, note.body) },
      ];
      return writeAndCommit(ctx, actor, files, `kb(documento): ${id} ${title}`, 'registrar-documento');
    });
    // Its text, for the search of Documentos (SC-2026-068).
    await indexDocumentText(ctx, id);
    return { value: { id, ruta: notePath, archivo: filePath, sha256: inspection.sha256, commit }, ids: [id], commit };
  });
}

/** Replaces an attachment with a new version; the previous one stays in the history. Any contributor of the project (ADR-019). */
export function updateDocument(ctx: ServiceContext, actor: Actor, input: DocumentVersionInput) {
  return trackOperation(ctx, actor, 'actualizar_documento', 'write', async () => {
    requireRole(actor, 'contribuidor');
    const entry = entryOrThrow(ctx, actor, input.id);
    if (entry.type !== 'documento') throw new KbError('INVALID_ARGUMENT', `${input.id} no es un documento`);
    const inspection = inspectOrThrow(ctx, input.fileName, input.bytes);
    if (inspection.sha256 === entry.frontmatter['sha256']) throw new KbError('INVALID_ARGUMENT', 'Es el mismo archivo de la versión actual');
    assertNewDocument(ctx, entry.projectCode!, inspection.sha256, entry.id);

    const previous = String(entry.frontmatter['version'] ?? '');
    const version = input.version?.trim() || (/^\d+$/.test(previous) ? String(Number(previous) + 1) : '');
    if (!version)
      throw new KbError('INVALID_ARGUMENT', `La versión actual es "${previous}" y no es un número: hace falta indicar la nueva`, undefined, 'indicar_version');
    if (version === previous) throw new KbError('INVALID_ARGUMENT', `La versión ${version} ya es la actual`);

    const currentPath = documentFilePath(entry);
    const folder = currentPath.slice(0, currentPath.lastIndexOf('/'));
    const fileName = attachmentFileName(input.fileName);
    const newPath = `${folder}/${fileName}`;
    const frontmatter = touch(ctx, actor, {
      ...structuredClone(entry.frontmatter),
      archivo: `doc/${fileName}`,
      formato: inspection.formato,
      version,
      sha256: inspection.sha256,
      tamano_bytes: inspection.tamano_bytes,
    });
    const note: ParsedNote = {
      frontmatter,
      body: appendToSection(entry.body, 'Notas de versión', versionNote(version, today(ctx), input.notas?.trim() || 'nueva versión')),
    };
    assertValid(ctx, entry.path, note);

    const commit = await ctx.mutex.run(async () => {
      if (newPath !== currentPath && (await ctx.deps.repo.readBytes(newPath))) {
        throw new KbError('POSSIBLE_DUPLICATE', `Ya hay otro archivo ${fileName} en ${folder}`);
      }
      const previousBytes = await ctx.deps.repo.readBytes(currentPath);
      const previousNote = await ctx.deps.repo.read(entry.path);
      // A new file name replaces the old attachment: write the new one, remove the old one, rewrite the note.
      const files: VaultWrite[] = [
        { path: newPath, raw: input.bytes, ...(newPath === currentPath && previousBytes ? { before: previousBytes } : {}) },
        ...(newPath !== currentPath ? [{ path: currentPath, ...(previousBytes ? { before: previousBytes } : {}) }] : []),
        { path: entry.path, raw: serializeNote(note.frontmatter, note.body), ...(previousNote !== undefined ? { before: previousNote } : {}) },
      ];
      return writeAndCommit(ctx, actor, files, `kb(documento): ${entry.id} v${version}`, 'actualizar-documento');
    });
    await indexDocumentText(ctx, entry.id);
    return { value: { id: entry.id, version, archivo: newPath, sha256: inspection.sha256, commit }, ids: [entry.id], commit };
  });
}

export interface DocumentQuery {
  project?: string;
  /** MOD-… to list only the documents of a module. */
  modulo?: string;
  /** Words of the title, the file name or the summary, all of them, without minding case or accents (SC-2026-029). */
  q?: string;
  /** `reciente` (the default): the last updated first; `antiguo`, the other way round. */
  orden?: 'reciente' | 'antiguo';
  /** Only those whose day to be reviewed again passed (SC-2026-068, with SC-2026-049). */
  vencidos?: boolean;
  limit: number;
  cursor?: string;
}

/** Text compared without case or accents. */
function folded(text: string): string {
  return stripAccents(text).toLowerCase();
}

/** Whether a document has every word of `q` in its title, its file name or its summary. */
function matches(entry: Entry, words: string[]): boolean {
  const haystack = folded([entry.title, String(entry.frontmatter['archivo'] ?? ''), getSection(entry.body, 'Resumen') ?? ''].join('\n'));
  return words.every((word) => haystack.includes(word));
}

/** The day of the last update, the latest first; among those of a day, by ID, as Entradas does. */
function byRecent(a: Entry, b: Entry): number {
  return String(b.frontmatter['actualizado'] ?? '').localeCompare(String(a.frontmatter['actualizado'] ?? '')) || a.id.localeCompare(b.id);
}

/** The documents the actor can see, the last updated first (or the other way), with the attachment each one describes. */
export function listDocuments(ctx: ServiceContext, actor: Actor, input: DocumentQuery) {
  return trackOperation(ctx, actor, 'listar_documentos', 'read', async () => {
    const project = input.project?.toUpperCase();
    requireProject(actor, project);
    const words = folded(input.q ?? '')
      .split(/\s+/)
      .filter(Boolean);
    const day = today(ctx);
    const candidates = ctx.deps.index
      .list({ projects: actor.projects, project, types: ['documento'], moduleId: input.modulo })
      .filter((entry) => !input.vencidos || (typeof entry.frontmatter['revisar_el'] === 'string' && entry.frontmatter['revisar_el'] < day));
    // Where each one matched (SC-2026-068): its card, or the text of its file. A search extracts at most a few texts
    // not kept yet; the warm-up at start makes the rest, and meanwhile they match by their card.
    const byFile = new Set<string>();
    const budget = { left: MAX_EXTRACTIONS_PER_SEARCH };
    const documents: Entry[] = [];
    for (const entry of candidates) {
      if (!words.length || matches(entry, words)) {
        documents.push(entry);
        continue;
      }
      if (!textHasWords((await documentTextOf(ctx, entry, budget)) ?? '', words)) continue;
      documents.push(entry);
      byFile.add(entry.id);
    }
    documents.sort(input.orden === 'antiguo' ? (a, b) => byRecent(b, a) : byRecent);
    const { page, next_cursor } = paginate(documents, input.cursor, input.limit);
    // What a restricted document says in its file is read like its body: the audit trail keeps every one the words
    // found, on this page or not, since the total tells it.
    const restricted = documents.filter((entry) => byFile.has(entry.id) && entry.frontmatter['confidencialidad'] === 'restringida');
    const shown = [];
    for (const entry of page) {
      const fragment = byFile.has(entry.id) ? textMatch((await documentTextOf(ctx, entry)) ?? '', words) : undefined;
      shown.push({
        ...documentSummary(entry),
        ...(typeof entry.frontmatter['revisar_el'] === 'string' ? { revisar_el: entry.frontmatter['revisar_el'] } : {}),
        ...(words.length ? { coincide_en: byFile.has(entry.id) ? ('archivo' as const) : ('ficha' as const) } : {}),
        ...(fragment === undefined ? {} : { fragmento: fragment }),
      });
    }
    return {
      value: { total: documents.length, documentos: shown, next_cursor },
      ...(restricted.length ? { restricted: true, ids: restricted.map((entry) => entry.id) } : {}),
    };
  });
}

function documentOrThrow(ctx: ServiceContext, actor: Actor, id: string): Entry {
  const entry = entryOrThrow(ctx, actor, id);
  if (entry.type !== 'documento') throw new KbError('INVALID_ARGUMENT', `${entry.id} no es un documento`);
  return entry;
}

/** The note of a document as it was at `commit`, or undefined when it did not exist there. */
async function noteAt(ctx: ServiceContext, entry: Entry, commit: string): Promise<ParsedNote | undefined> {
  try {
    return parseStoredNote(entry.id, await ctx.deps.git.show(commit, entry.path));
  } catch {
    return undefined;
  }
}

/**
 * The preview of a PDF (SC-2026-068): the current file of a document, for whoever may download it, only when it is a
 * PDF (the card says so and the bytes start as one); audited as a download. The route serves it inline and isolated.
 */
export function previewDocument(ctx: ServiceContext, actor: Actor, id: string) {
  return trackOperation(ctx, actor, 'descargar_documento', 'audited', async () => {
    requireRole(actor, 'lector');
    const entry = documentOrThrow(ctx, actor, id);
    if (String(entry.frontmatter['formato'] ?? '').toLowerCase() !== 'pdf') {
      throw new KbError('UNSUPPORTED_MEDIA_TYPE', `${entry.id} no es un PDF: la vista previa es solo de PDF; descárguelo`);
    }
    if (!namesOwnAttachment(entry.frontmatter)) throw new KbError('INVALID_ARGUMENT', `La ficha de ${entry.id} nombra un archivo fuera de su carpeta doc/`);
    const path = documentFilePath(entry);
    const bytes = await ctx.deps.repo.readBytes(path);
    if (!bytes) throw new KbError('NOT_FOUND', `El archivo de ${entry.id} no está en el vault`);
    if (Buffer.from(bytes.subarray(0, 5)).toString('latin1') !== '%PDF-') {
      throw new KbError('UNSUPPORTED_MEDIA_TYPE', `El archivo de ${entry.id} no es un PDF: descárguelo`);
    }
    return { value: { id: entry.id, archivo: path.split('/').pop()!, bytes }, ids: [entry.id] };
  });
}

/**
 * The original file of a document, the current one or the one of a version (`commit`), for a reviewer or an
 * administrator of its project to download (SC-2026-029): a reviewer verifies documents. Always audited, with the
 * commit of the version when one was asked for. `integro` is false when the file no longer matches the sha256 its
 * note recorded.
 */
export function readDocument(ctx: ServiceContext, actor: Actor, input: { id: string; commit?: string }) {
  return trackOperation(ctx, actor, 'descargar_documento', 'audited', async () => {
    // Whoever reads the base downloads the documents of its projects (SC-2026-053); the access by project is the entry's.
    requireRole(actor, 'lector');
    const entry = documentOrThrow(ctx, actor, input.id);
    const { commit } = input;
    let frontmatter = entry.frontmatter;
    // A version replaced may hold what was taken out: only a reviewer downloads it (SC-2026-053, security review).
    if (commit !== undefined) requireRole(actor, 'revisor');
    if (commit !== undefined) {
      if (!(await ctx.deps.git.isCommit(commit))) throw new KbError('INVALID_ARGUMENT', `${commit} no es un commit del historial`);
      const old = await noteAt(ctx, entry, commit);
      if (!old) throw new KbError('NOT_FOUND', `${entry.id} no existía en ${commit.slice(0, 8)}`);
      frontmatter = old.frontmatter;
    }
    // Checked before reading anything: a note edited by hand must not point the download at another project's file.
    if (!namesOwnAttachment(frontmatter)) throw new KbError('INVALID_ARGUMENT', `La ficha de ${entry.id} nombra un archivo fuera de su carpeta doc/`);
    const path = documentFilePath({ path: entry.path, frontmatter });
    const bytes = commit === undefined ? await ctx.deps.repo.readBytes(path) : await ctx.deps.git.showBytes(commit, path).catch(() => undefined);
    if (!bytes) throw new KbError('NOT_FOUND', `El archivo de ${entry.id} no está en el vault${input.commit ? ` en ${input.commit.slice(0, 8)}` : ''}`);
    const integro = createHash('sha256').update(bytes).digest('hex') === frontmatter['sha256'];
    return {
      value: { id: entry.id, archivo: path.split('/').pop()!, formato: frontmatter['formato'], bytes, integro },
      ids: [entry.id],
      ...(input.commit ? { commit: input.commit } : {}),
    };
  });
}

/** How many commits of a document's note are read for its versions: far more than any document has. */
const MAX_VERSION_COMMITS = 100;

/** The line of a version in «Notas de versión», without its number and date: what that version changed. */
function versionNoteOf(body: string, version: string): string | undefined {
  const prefix = `- **v${version}** (`;
  const line = (getSection(body, 'Notas de versión') ?? '').split('\n').find((text) => text.startsWith(prefix));
  return line?.replace(/^- \*\*v[^*]*\*\* \([^)]*\): /, '').trim() || undefined;
}

/**
 * The versions of a document, the newest first (SC-2026-029): each commit where its file changed, with the note as it
 * was then. A version restored later appears again, as the commit that brought it back. For a reviewer or an
 * administrator of its project.
 */
export function listDocumentVersions(ctx: ServiceContext, actor: Actor, input: { id: string }) {
  return trackOperation(ctx, actor, 'versiones_documento', 'read', async () => {
    requireRole(actor, 'revisor');
    const entry = documentOrThrow(ctx, actor, input.id);
    const commits = await ctx.deps.git.log({ path: entry.path, limit: MAX_VERSION_COMMITS });
    const versions = [];
    let previous: string | undefined;
    for (const commit of [...commits].reverse()) {
      const note = await noteAt(ctx, entry, commit.sha);
      const sha256 = String(note?.frontmatter['sha256'] ?? '');
      if (!note || !sha256 || sha256 === previous) continue;
      previous = sha256;
      const version = String(note.frontmatter['version'] ?? '');
      const nota = versionNoteOf(note.body, version);
      versions.push({
        commit: commit.sha,
        fecha: commit.date,
        por: commit.author,
        version,
        archivo: String(note.frontmatter['archivo'] ?? '').replace(/^doc\//, ''),
        tamano_bytes: Number(note.frontmatter['tamano_bytes'] ?? 0),
        sha256,
        ...(nota ? { nota } : {}),
      });
    }
    return { value: { versiones: versions.reverse() }, ids: [entry.id] };
  });
}
