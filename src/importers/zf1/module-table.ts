import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { MODULE_CODE } from '../../knowledge/ids.ts';
import { camelWords, type CodeCatalog, type ModuleInfo } from './scanner.ts';

/**
 * Administrator decisions about the modules of a code repository: module code and title, and
 * which folders or controllers stay out. The importer proposes rows; a person confirms them.
 */
export interface ModuleRow {
  codigo: string;
  titulo: string;
  /** Present while the proposal needs a human decision; the importer will not apply the module. */
  revisar?: string;
}

export interface ModuleTable {
  proyecto: string;
  /** Repository folder that holds the modules, e.g. `murano/application/modules`. */
  raiz_modulos: string;
  modulos: Record<string, ModuleRow>;
  excluir_modulos: Record<string, string>;
  excluir_controladores: Record<string, string>;
}

export async function readTable(file: string): Promise<ModuleTable | undefined> {
  let raw: string;
  try {
    raw = await readFile(file, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw error;
  }
  const data = JSON.parse(raw) as Partial<ModuleTable>;
  return {
    proyecto: String(data.proyecto ?? ''),
    raiz_modulos: String(data.raiz_modulos ?? ''),
    modulos: data.modulos ?? {},
    excluir_modulos: data.excluir_modulos ?? {},
    excluir_controladores: data.excluir_controladores ?? {},
  };
}

export async function writeTable(file: string, table: ModuleTable): Promise<void> {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(table, null, 2)}\n`, 'utf8');
}

function proposedCode(module: ModuleInfo): { code: string; doubt?: string } {
  const prefixes = new Map<string, number>();
  for (const controller of module.controllers) {
    const prefix = camelWords(controller.name)[0]!.toUpperCase();
    prefixes.set(prefix, (prefixes.get(prefix) ?? 0) + 1);
  }
  const ranked = [...prefixes.entries()].sort((a, b) => b[1] - a[1]);
  const [best, second] = ranked;
  if (!best) return { code: module.folder.slice(0, 3).toUpperCase(), doubt: 'sin controladores para deducir el prefijo' };
  if (!MODULE_CODE.test(best[0])) {
    return { code: module.folder.replace(/[^a-z0-9]/gi, '').slice(0, 3).toUpperCase(), doubt: `el prefijo "${best[0]}" no sirve como código (2-8 letras o números)` };
  }
  if (second && second[1] === best[1]) return { code: best[0], doubt: `prefijos empatados: ${ranked.map(([prefix, count]) => `${prefix} (${count})`).join(', ')}` };
  return { code: best[0] };
}

function proposedTitle(module: ModuleInfo): string {
  const subpackages = new Set(module.controllers.map((controller) => controller.subpackage).filter((value): value is string => !!value));
  return subpackages.size === 1 ? [...subpackages][0]! : module.folder;
}

/** Adds proposals for folders the table does not mention yet; rows a person already wrote are kept. */
export function proposeTable(catalog: CodeCatalog, projectCode: string, existing?: ModuleTable): { table: ModuleTable; added: string[] } {
  const table: ModuleTable = existing
    ? structuredClone(existing)
    : { proyecto: projectCode, raiz_modulos: catalog.modulesRoot, modulos: {}, excluir_modulos: {}, excluir_controladores: {} };
  table.raiz_modulos ||= catalog.modulesRoot;
  const added: string[] = [];
  for (const module of catalog.modules) {
    if (table.modulos[module.folder] || table.excluir_modulos[module.folder] !== undefined) continue;
    added.push(module.folder);
    if (module.suggestedExclusion) {
      table.excluir_modulos[module.folder] = module.suggestedExclusion;
      continue;
    }
    const { code, doubt } = proposedCode(module);
    table.modulos[module.folder] = { codigo: code, titulo: proposedTitle(module), ...(doubt ? { revisar: doubt } : {}) };
  }

  // A code shared by two folders would merge their notes: both rows are flagged for review.
  const byCode = new Map<string, string[]>();
  for (const [folder, row] of Object.entries(table.modulos)) byCode.set(row.codigo, [...(byCode.get(row.codigo) ?? []), folder]);
  for (const folders of byCode.values()) {
    if (folders.length < 2) continue;
    for (const folder of folders.filter((candidate) => added.includes(candidate))) {
      table.modulos[folder]!.revisar ??= `código repetido en ${folders.join(', ')}`;
    }
  }
  table.modulos = Object.fromEntries(Object.entries(table.modulos).sort(([a], [b]) => a.localeCompare(b)));
  table.excluir_modulos = Object.fromEntries(Object.entries(table.excluir_modulos).sort(([a], [b]) => a.localeCompare(b)));
  return { table, added };
}

/** Problems that block applying the selected modules. */
export function tableProblems(table: ModuleTable, catalog: CodeCatalog, selected: string[]): string[] {
  const problems: string[] = [];
  const known = new Set(catalog.modules.map((module) => module.folder));
  const byCode = new Map<string, string[]>();
  for (const [folder, row] of Object.entries(table.modulos)) byCode.set(row.codigo, [...(byCode.get(row.codigo) ?? []), folder]);
  for (const folder of selected) {
    const row = table.modulos[folder];
    if (!known.has(folder)) {
      problems.push(`${folder}: no existe en el código`);
      continue;
    }
    if (!row) {
      problems.push(table.excluir_modulos[folder] !== undefined ? `${folder}: está excluido en la tabla` : `${folder}: no está en la tabla`);
      continue;
    }
    if (row.revisar) problems.push(`${folder}: pendiente de revisión (${row.revisar}); corregir la fila y borrar "revisar"`);
    if (!MODULE_CODE.test(row.codigo)) problems.push(`${folder}: código "${row.codigo}" inválido (2-8 letras mayúsculas o números)`);
    if ((byCode.get(row.codigo) ?? []).length > 1) problems.push(`${folder}: el código ${row.codigo} se repite en ${byCode.get(row.codigo)!.join(', ')}`);
    const title = row.titulo.trim();
    if (title.length < 3 || title.length > 120) problems.push(`${folder}: el título debe tener entre 3 y 120 caracteres`);
  }
  return problems;
}
