import { lstat, realpath } from 'node:fs/promises';
import path from 'node:path';
import { WINDOWS_RESERVED } from '../knowledge/text.ts';

/** Guard for paths on disk: no traversal, no absolute or UNC paths, no names Windows reserves, no symlinks out. */

export const MAX_RELATIVE_PATH = 180;
// biome-ignore lint/suspicious/noControlCharactersInRegex: control characters are exactly what this rejects.
const INVALID_CHARS = /[<>:"|?*\\\u0000-\u001f]/;

export class PathError extends Error {}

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
