import { createHash, randomBytes } from 'node:crypto';
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { projectCodeFromId } from '../knowledge/ids.ts';
import { extractLinks, linksFromFrontmatter, linkTarget, NoteFormatError, parseNote } from '../knowledge/note.ts';
import { isEntryType, type Entry } from '../knowledge/types.ts';
import { resolveInsideVault, toPosix } from './paths.ts';

const SKIPPED_FOLDERS = new Set(['.git', '.obsidian', '.trash', 'node_modules', '_Sistema']);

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

export class VaultRepository {
  readonly root: string;

  constructor(root: string) {
    this.root = root;
  }

  async loadAll(): Promise<{ entries: Entry[]; problems: LoadProblem[] }> {
    const entries: Entry[] = [];
    const problems: LoadProblem[] = [];
    for (const relative of await this.markdownFiles()) {
      const raw = await readFile(path.join(this.root, ...relative.split('/')), 'utf8');
      if (!raw.startsWith('---')) {
        if (relative.startsWith('Proyectos/') || relative.startsWith('_Propuestas/')) {
          problems.push({ path: relative, message: 'nota sin frontmatter' });
        }
        continue;
      }
      try {
        entries.push(toEntry(relative, raw));
      } catch (error) {
        problems.push({ path: relative, message: (error as Error).message });
      }
    }
    return { entries, problems };
  }

  async markdownFiles(): Promise<string[]> {
    const files: string[] = [];
    const walk = async (folder: string): Promise<void> => {
      for (const item of await readdir(folder, { withFileTypes: true })) {
        if (item.isSymbolicLink()) continue;
        const full = path.join(folder, item.name);
        if (item.isDirectory()) {
          if (!SKIPPED_FOLDERS.has(item.name)) await walk(full);
        } else if (item.isFile() && item.name.endsWith('.md')) {
          files.push(toPosix(path.relative(this.root, full)));
        }
      }
    };
    await walk(this.root);
    return files.sort();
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
  async writeAtomic(relative: string, content: string): Promise<void> {
    const target = await resolveInsideVault(this.root, relative);
    await mkdir(path.dirname(target), { recursive: true });
    const temporary = `${target}.${randomBytes(6).toString('hex')}.tmp`;
    await writeFile(temporary, content, 'utf8');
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
