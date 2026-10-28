import path from 'node:path';
import type { Actor } from '../../access/roles.ts';
import type { ImportReport, KnowledgeService } from '../../service/knowledge-service.ts';
import { GitSourceRepo } from '../source-repo.ts';
import { buildEntries } from './entries.ts';
import { proposeTable, readTable, tableProblems, writeTable } from './module-table.ts';
import { scanZf1, type ExcludedFile } from './scanner.ts';

export interface CodeImportRequest {
  service: KnowledgeService;
  actor: Actor;
  project: string;
  repoDir: string;
  tableFile: string;
  /** Modules folder when the repository has several Zend applications; remembered in the table. */
  modulesRoot?: string;
  /** Module folders to import; all confirmed rows of the table when omitted. */
  modules?: string[];
  apply: boolean;
  includeContent?: boolean;
}

export interface CodeImportResult {
  repositorio: { url?: string; nombre: string; commit: string; modificados_sin_commit: string[] };
  tabla: { archivo: string; creada: boolean; filas_nuevas: string[]; problemas: string[] };
  modulos: string[];
  excluidos: { modulos: Record<string, string>; controladores: ExcludedFile[] };
  problemas_de_generacion: string[];
  /** Why `--aplicar` did not write; empty when it wrote or when it was only a simulation. */
  bloqueos: string[];
  plan: ImportReport;
}

function repositoryName(url: string | undefined, dir: string): string {
  const fromUrl = url?.replace(/\/+$/, '').split(/[/:]/).pop()?.replace(/\.git$/, '');
  return fromUrl || path.basename(path.resolve(dir));
}

/** Generates module and option notes from a Zend Framework 1 repository read at its HEAD commit. */
export async function importZf1Code(request: CodeImportRequest): Promise<CodeImportResult> {
  const projectCode = request.project.trim().toUpperCase();
  const source = new GitSourceRepo(request.repoDir);
  const commit = await source.head();
  const url = await source.remoteUrl();
  const name = repositoryName(url, request.repoDir);
  const existing = await readTable(request.tableFile);
  if (existing && existing.proyecto && existing.proyecto !== projectCode) {
    throw new Error(`La tabla ${request.tableFile} es del proyecto ${existing.proyecto}, no de ${projectCode}`);
  }
  if (request.modulesRoot && existing?.raiz_modulos && request.modulesRoot !== existing.raiz_modulos) {
    throw new Error(`La tabla ${request.tableFile} es de la carpeta ${existing.raiz_modulos}; para otra carpeta usar otra tabla (--tabla)`);
  }
  const wantedRoot = request.modulesRoot ?? (existing?.raiz_modulos || undefined);
  const catalog = await scanZf1({ paths: await source.listFiles(commit), read: (paths) => source.readFiles(commit, paths) }, wantedRoot);

  const { table, added } = proposeTable(catalog, projectCode, existing);
  if (!existing || added.length || existing.raiz_modulos !== table.raiz_modulos) await writeTable(request.tableFile, table);

  const selected = request.modules?.length ? request.modules : Object.keys(table.modulos);
  const problems = tableProblems(table, catalog, selected);
  const blockedModules = new Set(problems.map((problem) => problem.split(':')[0]!));
  const buildable = selected.filter((folder) => !blockedModules.has(folder));
  const { entries, problems: buildProblems } = buildEntries(catalog, table, { projectCode, repositoryName: name, commit, selected: buildable });

  const blocks: string[] = [];
  if (request.apply) {
    if (!existing) blocks.push('la tabla de módulos se acaba de crear: hay que revisarla antes de aplicar');
    else if (added.length) blocks.push(`la tabla tiene filas nuevas sin revisar: ${added.join(', ')}`);
    if (problems.length) blocks.push('la tabla tiene problemas en los módulos elegidos');
    if (buildProblems.length) blocks.push('hay controladores que no se pueden convertir en fichas');
  }
  const plan = await request.service.importGenerated(request.actor, {
    project: projectCode,
    repository: { ...(url ? { url } : {}), name, commit },
    entries,
    apply: request.apply && blocks.length === 0,
    ...(request.includeContent ? { includeContent: true } : {}),
  });

  const modulesRoot = `${catalog.modulesRoot}/`;
  const selectedSet = new Set(selected);
  return {
    repositorio: {
      ...(url ? { url } : {}),
      nombre: name,
      commit,
      modificados_sin_commit: (await source.modifiedFiles()).filter((file) => file.startsWith(modulesRoot)),
    },
    tabla: { archivo: request.tableFile, creada: !existing, filas_nuevas: added, problemas: problems },
    modulos: buildable,
    excluidos: {
      modulos: table.excluir_modulos,
      controladores: catalog.modules
        .filter((module) => selectedSet.has(module.folder))
        .flatMap((module) => [
          ...module.excludedControllers,
          ...module.controllers.filter((controller) => table.excluir_controladores[controller.path] !== undefined).map((controller) => ({ path: controller.path, reason: table.excluir_controladores[controller.path]! })),
        ]),
    },
    problemas_de_generacion: buildProblems,
    bloqueos: blocks,
    plan,
  };
}
