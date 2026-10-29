import { lstat, realpath } from 'node:fs/promises';
import path from 'node:path';
import { RECORD_TYPES, type Entry, type EntryType } from '../knowledge/types.ts';
import { slugify } from '../knowledge/ids.ts';

export const MAX_RELATIVE_PATH = 180;
const WINDOWS_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;
const INVALID_CHARS = /[<>:"|?*\\\u0000-\u001f]/;

export class PathError extends Error {}

export interface FolderInput {
  type: EntryType;
  projectSlug?: string;
  moduleFolder?: string;
  user?: string;
}

export function folderFor({ type, projectSlug, moduleFolder, user }: FolderInput): string {
  if (type === 'usuario') return `_Usuarios/${user}`;
  if (type === 'propuesta') return '_Propuestas';
  const project = `Proyectos/${projectSlug}`;
  switch (type) {
    case 'proyecto':
    case 'indice':
      return project;
    case 'modulo':
      return `${project}/Modulos/${moduleFolder}`;
    case 'opcion':
      return `${project}/Modulos/${moduleFolder}/Opciones`;
    case 'arquitectura':
      return `${project}/Arquitectura`;
    case 'decision':
      return `${project}/Arquitectura/Decisiones`;
    case 'conocimiento':
      return `${project}/Conocimiento`;
    case 'fix':
      return `${project}/Cambios/Fixes`;
    case 'funcionalidad':
      return `${project}/Cambios/FuncionalidadesNuevas`;
    case 'opcion-nueva':
      return `${project}/Cambios/OpcionesNuevas`;
    case 'documento':
      // A module's documents live with the module; the rest, with the project.
      return moduleFolder ? `${project}/Modulos/${moduleFolder}/doc` : `${project}/doc`;
  }
}

export function fileNameFor(type: EntryType, id: string, title: string): string {
  return RECORD_TYPES.has(type) ? `${id} ${slugify(title)}.md` : `${id}.md`;
}

/** Folder of a project under `Proyectos/`, taken from where its PRY note lives. */
export function projectSlugOf(projectEntry: Entry): string {
  return projectEntry.path.split('/')[1]!;
}

/** Folder of a module under `Modulos/`, taken from where its MOD note lives. */
export function moduleFolderOf(moduleEntry: Entry): string {
  return moduleEntry.path.split('/')[3]!;
}

export function relativePathIssues(relative: string): string[] {
  const issues: string[] = [];
  if (relative.length > MAX_RELATIVE_PATH) issues.push(`la ruta supera ${MAX_RELATIVE_PATH} caracteres`);
  if (path.isAbsolute(relative) || /^[a-z]:/i.test(relative) || relative.startsWith('//') || relative.startsWith('\\\\')) {
    issues.push('la ruta debe ser relativa al vault');
  }
  for (const segment of relative.split('/')) {
    if (segment === '' || segment === '.' || segment === '..') issues.push('la ruta contiene segmentos vacíos o relativos');
    else if (/%2e|%2f|%5c/i.test(segment)) issues.push('la ruta contiene caracteres codificados');
    else if (INVALID_CHARS.test(segment)) issues.push(`"${segment}" contiene caracteres no permitidos`);
    else if (WINDOWS_RESERVED.test(segment)) issues.push(`"${segment}" es un nombre reservado de Windows`);
    else if (/[. ]$/.test(segment)) issues.push(`"${segment}" termina en punto o espacio`);
  }
  return [...new Set(issues)];
}

function isInside(root: string, candidate: string): boolean {
  const relative = path.relative(root, candidate);
  return relative !== '' && !relative.startsWith('..') && !path.isAbsolute(relative);
}

/** Resolves a vault-relative path, refusing traversal, symlinks and anything outside the vault root. */
export async function resolveInsideVault(vaultRoot: string, relative: string): Promise<string> {
  const issues = relativePathIssues(relative);
  if (issues.length > 0) throw new PathError(issues.join('; '));
  const root = await realpath(vaultRoot);
  const target = path.resolve(root, ...relative.split('/'));
  if (!isInside(root, target)) throw new PathError('la ruta queda fuera del vault');

  let existing = target;
  for (;;) {
    try {
      const stats = await lstat(existing);
      if (stats.isSymbolicLink()) throw new PathError('la ruta atraviesa un enlace simbólico');
      break;
    } catch (error) {
      if (error instanceof PathError) throw error;
      const parent = path.dirname(existing);
      if (parent === existing) throw new PathError('no se pudo resolver la ruta');
      existing = parent;
    }
  }
  const real = await realpath(existing);
  if (real !== root && !isInside(root, real)) throw new PathError('la ruta queda fuera del vault');
  return target;
}

export function toPosix(relative: string): string {
  return relative.split(path.sep).join('/');
}
