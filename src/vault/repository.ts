import { createHash, randomBytes } from 'node:crypto';
import { lstat, mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { projectCodeFromId } from '../knowledge/ids.ts';
import { extractLinks, linksFromFrontmatter, linkTarget, NoteFormatError, parseNote } from '../knowledge/note.ts';
import { isEntryType, type Entry } from '../knowledge/types.ts';
import { resolveInsideVault, toPosix } from './paths.ts';

const SKIPPED_FOLDERS = new Set(['.git', '.obsidian', '.trash', 'node_modules', '_Sistema']);
/** The name `writeAtomic` gives a temporary file: the target's name plus six random bytes. */
const TEMPORARY = /\.[0-9a-f]{12}\.tmp$/;

/** Notes that become entries: Markdown outside system folders (templates in `_Sistema/` are not entries). */
export function isEntryPath(relative: string): boolean {
  return relative.endsWith('.md') && !relative.split('/').some((segment) => SKIPPED_FOLDERS.has(segment));
}

export interface LoadProblem {
  path: string;
  message: string;
}

export function contentVersion(raw: string): string {
  return createHash('sha256').update(raw, 'utf8').digest('hex');
}

export function toEntry(relativePath: string, raw: string): Entry {
  const { frontmatter, body } = parseNote(raw);
  const id = frontmatter['id'];
  const type = frontmatter['tipo'];
  if (typeof id !== 'string' || !id) throw new NoteFormatError('falta el campo "id"');
  if (!isEntryType(type)) throw new NoteFormatError(`tipo desconocido: ${String(type)}`);
  const title = typeof frontmatter['titulo'] === 'string' ? frontmatter['titulo'] : id;
  return {
    id,
    type,
    path: relativePath,
    frontmatter,
    body,
    version: contentVersion(raw),
    title,
    projectCode: projectCodeFromId(linkTarget(frontmatter['proyecto']) ?? id),
    moduleId: linkTarget(frontmatter['modulo']),
    updated: typeof frontmatter['actualizado'] === 'string' ? frontmatter['actualizado'] : undefined,
    links: [...new Set([...linksFromFrontmatter(frontmatter), ...extractLinks(body)])],
  };
}

/**
 * What a Markdown file of the vault contributes: an entry, a load problem, or nothing (a note without
 * frontmatter outside the entry folders). The same rule applies at start and when manual edits are synced.
 */
export function readNote(relative: string, raw: string): { entry: Entry } | { problem: LoadProblem } | undefined {
  if (!raw.startsWith('---')) {
    const inEntryFolder = relative.startsWith('Proyectos/') || relative.startsWith('_Propuestas/');
    return inEntryFolder ? { problem: { path: relative, message: 'nota sin frontmatter' } } : undefined;
  }
  try {
    return { entry: toEntry(relative, raw) };
  } catch (error) {
    return { problem: { path: relative, message: (error as Error).message } };
  }
}

export class VaultRepository {
  readonly root: string;

  constructor(root: string) {
    this.root = root;
  }

  async loadAll(): Promise<{ entries: Entry[]; problems: LoadProblem[] }> {
    const entries: Entry[] = [];
    const problems: LoadProblem[] = [];
    for (const relative of await this.markdownFiles()) {
      const note = readNote(relative, await readFile(path.join(this.root, ...relative.split('/')), 'utf8'));
      if (note && 'entry' in note) entries.push(note.entry);
      else if (note) problems.push(note.problem);
    }
    return { entries, problems };
  }

  /** Creates the vault folder when missing; false when it already holds files (a vault is only created in an empty folder). */
  async prepareEmptyRoot(): Promise<boolean> {
    await mkdir(this.root, { recursive: true });
    return (await readdir(this.root)).filter((name) => name !== '.DS_Store').length === 0;
  }

  /** Size and modification time, to notice that a file keeps changing; undefined when it does not exist. */
  async stat(relative: string): Promise<{ size: number; mtimeMs: number } | undefined> {
    try {
      const info = await lstat(await resolveInsideVault(this.root, relative));
      return { size: info.size, mtimeMs: info.mtimeMs };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
      throw error;
    }
  }

  async markdownFiles(): Promise<string[]> {
    return this.files((relative) => relative.endsWith('.md'));
  }

  /**
   * Removes the temporary files `writeAtomic` leaves behind when the process dies between writing and
   * renaming. Only old ones: a young one may belong to a write another process is finishing right now.
   */
  async removeStaleTemporaries(olderThanMs = 60_000, now = Date.now()): Promise<number> {
    let removed = 0;
    const walk = async (folder: string): Promise<void> => {
      for (const item of await readdir(folder, { withFileTypes: true })) {
        if (item.isSymbolicLink()) continue;
        const full = path.join(folder, item.name);
        if (item.isDirectory()) {
          if (!SKIPPED_FOLDERS.has(item.name)) await walk(full);
        } else if (item.isFile() && TEMPORARY.test(item.name) && now - (await lstat(full)).mtimeMs > olderThanMs) {
          await rm(full, { force: true });
          removed++;
        }
      }
    };
    await walk(this.root);
    return removed;
  }

  /** Attachments: every non-Markdown file inside a `doc/` folder of a project or module. */
  async attachmentFiles(): Promise<string[]> {
    return this.files((relative) => relative.startsWith('Proyectos/') && !relative.endsWith('.md') && relative.split('/').slice(0, -1).includes('doc'));
  }

  private async files(wanted: (relative: string) => boolean): Promise<string[]> {
    const files: string[] = [];
    const walk = async (folder: string): Promise<void> => {
      for (const item of await readdir(folder, { withFileTypes: true })) {
        if (item.isSymbolicLink()) continue;
        const full = path.join(folder, item.name);
        if (item.isDirectory()) {
          if (!SKIPPED_FOLDERS.has(item.name)) await walk(full);
        } else if (item.isFile()) {
          const relative = toPosix(path.relative(this.root, full));
          if (wanted(relative) && !relative.endsWith('.tmp')) files.push(relative);
        }
      }
    };
    await walk(this.root);
    return files.sort();
  }

  async readBytes(relative: string): Promise<Buffer | undefined> {
    try {
      return await readFile(await resolveInsideVault(this.root, relative));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
      throw error;
    }
  }

  async read(relative: string): Promise<string | undefined> {
    try {
      return await readFile(await resolveInsideVault(this.root, relative), 'utf8');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
      throw error;
    }
  }

  /** Writes through a temporary file in the same folder and renames it over the target. */
  async writeAtomic(relative: string, content: string | Uint8Array): Promise<void> {
    const target = await resolveInsideVault(this.root, relative);
    await mkdir(path.dirname(target), { recursive: true });
    const temporary = `${target}.${randomBytes(6).toString('hex')}.tmp`;
    await writeFile(temporary, content, typeof content === 'string' ? 'utf8' : undefined);
    try {
      await rename(temporary, target);
    } catch (error) {
      await rm(temporary, { force: true });
      throw error;
    }
  }

  async remove(relative: string): Promise<void> {
    await rm(await resolveInsideVault(this.root, relative), { force: true });
  }
}
