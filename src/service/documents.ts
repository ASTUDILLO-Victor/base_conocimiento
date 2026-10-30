import type { Actor } from '../access/roles.ts';
import { attachmentFileName, documentFilePath, inspectDocument, titleFromFileName } from '../knowledge/documents.ts';
import { recordId } from '../knowledge/ids.ts';
import { appendToSection, serializeNote, type ParsedNote } from '../knowledge/note.ts';
import { buildBody } from '../knowledge/templates.ts';
import type { Entry, Frontmatter } from '../knowledge/types.ts';
import { fileNameFor, folderFor, moduleFolderOf, projectSlugOf } from '../knowledge/layout.ts';
import {
  assertValid,
  baseFrontmatter,
  entryOrThrow,
  linkTo,
  now,
  projectOrThrow,
  requireRole,
  today,
  touch,
  writeAndCommit,
  type ServiceContext,
  type VaultWrite,
} from './context.ts';
import { KbError } from './errors.ts';
import { trackOperation } from './tracking.ts';

export interface DocumentInput {
  project: string;
  /** MOD-… when the document belongs to a module. */
  modulo?: string;
  /** Original file name; the attachment keeps it as far as Windows allows. */
  fileName: string;
  bytes: Uint8Array;
  titulo?: string;
  resumen?: string;
  version?: string;
  fecha_documento?: string;
}

export interface DocumentVersionInput {
  id: string;
  fileName: string;
  bytes: Uint8Array;
  /** Required when the current version is not a plain number. */
  version?: string;
  notas?: string;
}

function versionNote(version: string, date: string, text: string): string {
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
 * to a module, otherwise in the project's. Administrator only.
 */
export function registerDocument(ctx: ServiceContext, actor: Actor, input: DocumentInput) {
  return trackOperation(ctx, actor, 'registrar_documento', 'write', async () => {
    requireRole(actor, 'admin');
    const project = projectOrThrow(ctx, actor, input.project);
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
    };
    const note: ParsedNote = {
      frontmatter,
      body: buildBody('documento', title, { Resumen: input.resumen ?? '', 'Notas de versión': versionNote(version, today(ctx), 'versión inicial') }),
    };
    const notePath = `${folder}/${fileNameFor('documento', id, title)}`;
    assertValid(ctx, notePath, note);

    // Only the disk check and the write hold the lock; permissions and validation ran before it.
    const commit = await ctx.mutex.run(async () => {
      if (await ctx.deps.repo.readBytes(filePath)) {
        throw new KbError('POSSIBLE_DUPLICATE', `Ya hay un archivo ${fileName} en ${folder}`, undefined, 'nueva_version_documento');
      }
      const files: VaultWrite[] = [
        { path: filePath, raw: input.bytes },
        { path: notePath, raw: serializeNote(note.frontmatter, note.body) },
      ];
      return writeAndCommit(ctx, actor, files, `kb(documento): ${id} ${title}`, 'registrar-documento');
    });
    return { value: { id, ruta: notePath, archivo: filePath, sha256: inspection.sha256, commit }, ids: [id], commit };
  });
}

/** Replaces an attachment with a new version; the previous one stays in the history. Administrator only. */
export function updateDocument(ctx: ServiceContext, actor: Actor, input: DocumentVersionInput) {
  return trackOperation(ctx, actor, 'actualizar_documento', 'write', async () => {
    requireRole(actor, 'admin');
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
    return { value: { id: entry.id, version, archivo: newPath, sha256: inspection.sha256, commit }, ids: [entry.id], commit };
  });
}
