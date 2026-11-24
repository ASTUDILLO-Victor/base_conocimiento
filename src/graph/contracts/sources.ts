import type { Dirent } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { ContractSources } from './build.ts';
import { type ContractRules, type ResolvedRules, resolveRules, routePattern, serviceOf, variablePattern } from './rules.ts';

/**
 * What the contracts are built from, read from the repositories' mirrors (SC-2026-003; the builder of
 * SC-2026-004 calls it): of a variables file, only each variable's name and line; of the code, where each
 * variable is used; of the gateway and the proxy, their routes and keys. No value of a variables file leaves
 * this function: what is right of the `=` is never read into the result.
 */

/** Python's line breaks (`str.splitlines`, which `generar_contratos.py` numbered lines with): CRLF, the ASCII ones, NEL and U+2028/U+2029. */
const LINE_BREAK = new RegExp(`\\r\\n|[\\n\\r\\v\\f\\x1c\\x1d\\x1e\\x85${String.fromCharCode(0x2028, 0x2029)}]`);

function linesOf(text: string): string[] {
  return text.split(LINE_BREAK);
}

async function readText(file: string): Promise<string | undefined> {
  try {
    return await readFile(file, 'utf8');
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === 'ENOENT' || code === 'ENOTDIR' || code === 'EISDIR') return undefined;
    throw error;
  }
}

/** The files under `dir`, as paths relative to `root` with `/`; links are not followed. */
async function filesUnder(root: string, dir: string): Promise<string[]> {
  let entries: Dirent[];
  try {
    entries = await readdir(path.join(root, dir), { withFileTypes: true });
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === 'ENOENT' || code === 'ENOTDIR') return [];
    throw error;
  }
  const found: string[] = [];
  for (const entry of entries) {
    const relative = `${dir}/${entry.name}`;
    if (entry.isDirectory()) found.push(...(await filesUnder(root, relative)));
    else if (entry.isFile()) found.push(relative);
  }
  return found;
}

const escapeText = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

/** A file-name pattern with `*` and `?` as a case-insensitive expression: `*.spec.*` is any name with `.spec.`. */
function namePattern(glob: string): RegExp {
  return new RegExp(`^${escapeText(glob).replaceAll('\\*', '.*').replaceAll('\\?', '.')}$`, 'i');
}

/** The services a variables file declares, by the first line of each, with the variable's name. Only names. */
function declarations(text: string, rules: ResolvedRules): Record<string, { variable: string; linea: number }> {
  const declaration = new RegExp(`^\\s*(${rules.variables.patron})\\s*=`);
  const found: Record<string, { variable: string; linea: number }> = {};
  linesOf(text).forEach((line, index) => {
    const match = declaration.exec(line);
    const name = match?.groups?.['servicio'];
    if (!match || name === undefined) return;
    found[serviceOf(name)] ??= { variable: match[1]!, linea: index + 1 };
  });
  return found;
}

/**
 * Where a repository's code uses each service's variable: in the folder of the rules, with their extensions,
 * not in tests; not in the file that reads them from the environment (`process.env.<variable>`, where they
 * are declared, not used), and not in a line that is only a comment.
 */
async function uses(root: string, rules: ResolvedRules): Promise<ContractSources['usos'][string]> {
  const excluded = rules.consumidores.excluir.map(namePattern);
  const anywhere = variablePattern(rules);
  const everyOne = variablePattern(rules, 'g');
  const declaredHere = new RegExp(`process\\.env\\.(?:${rules.variables.patron})`);
  const found: ContractSources['usos'][string] = {};
  for (const relative of await filesUnder(root, rules.consumidores.carpeta)) {
    const name = relative.split('/').pop()!;
    if (!rules.consumidores.extensiones.some((extension) => name.endsWith(extension))) continue;
    if (excluded.some((pattern) => pattern.test(name))) continue;
    const text = await readText(path.join(root, relative));
    if (text === undefined || !anywhere.test(text) || declaredHere.test(text)) continue;
    linesOf(text).forEach((line, index) => {
      const start = line.trimStart();
      if (start.startsWith('*') || start.startsWith('//') || start.startsWith('/*')) return;
      const isImport = start.startsWith('import');
      for (const match of line.matchAll(everyOne)) {
        const named = match.groups?.['servicio'];
        if (named === undefined) continue;
        const service = serviceOf(named);
        const entry = found[service] ?? { variable: match[0], archivos: {} };
        found[service] = entry;
        const lines = entry.archivos[relative] ?? [];
        entry.archivos[relative] = lines;
        lines.push([index + 1, isImport]);
      }
    });
  }
  return found;
}

/**
 * Reads the sources of the contracts from `mirrors` (repository → its folder). The variables files are those
 * of the repositories mirrored; the code is read from every repository but the gateway, the front and the
 * variables' own.
 */
export async function extractSources(mirrors: Record<string, string>, input: ContractRules = {}): Promise<ContractSources> {
  const rules = resolveRules(input);
  const sources: ContractSources = { declaraciones: {}, usos: {} };
  const special = new Set([rules.gateway.repo, rules.proxy.repo, rules.variables.repo]);
  const variablesRoot = mirrors[rules.variables.repo];
  for (const repo of Object.keys(mirrors).sort()) {
    if (special.has(repo)) continue;
    if (variablesRoot !== undefined) {
      const text = await readText(path.join(variablesRoot, rules.variables.archivo.replaceAll('<repo>', repo)));
      if (text !== undefined) sources.declaraciones[repo] = declarations(text, rules);
    }
    const found = await uses(mirrors[repo]!, rules);
    if (Object.keys(found).length) sources.usos[repo] = found;
  }

  const gatewayRoot = mirrors[rules.gateway.repo];
  const routesText = gatewayRoot === undefined ? undefined : await readText(path.join(gatewayRoot, rules.gateway.archivo));
  if (routesText !== undefined) {
    const route = routePattern(rules);
    sources.gateway = linesOf(routesText).flatMap((line, index): Array<[string, number]> => {
      const match = route.exec(line);
      return match ? [[match[1]!, index + 1]] : [];
    });
  }

  const proxyRoot = mirrors[rules.proxy.repo];
  const proxyText = proxyRoot === undefined ? undefined : await readText(path.join(proxyRoot, rules.proxy.archivo));
  const keys = Object.keys(rules.proxy.claves);
  if (proxyText !== undefined && keys.length) {
    const keyPattern = new RegExp(`['"](${keys.map(escapeText).join('|')})['"]\\s*:`);
    const found: Record<string, number> = {};
    linesOf(proxyText).forEach((line, index) => {
      const match = keyPattern.exec(line);
      if (match) found[match[1]!] ??= index + 1;
    });
    sources.proxy = found;
  }
  return sources;
}
