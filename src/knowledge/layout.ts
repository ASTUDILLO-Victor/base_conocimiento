import { slugify } from './ids.ts';
import { TABLES_WITHOUT_GROUP } from './tables.ts';
import { RECORD_TYPES, type Entry, type EntryType } from './types.ts';

/**
 * Where each kind of note lives in the vault and how its file is named. These are rules of the
 * knowledge base itself; the guard against unsafe paths on disk lives in `vault/paths.ts`.
 */

export interface FolderInput {
  type: EntryType;
  projectSlug?: string;
  moduleFolder?: string;
  user?: string;
  /** The folder of a table of the database, from `tableGroup` (`tables.ts`). */
  tableGroup?: string;
}

export function folderFor({ type, projectSlug, moduleFolder, user, tableGroup }: FolderInput): string {
  if (type === 'usuario') return `_Usuarios/${user}`;
  if (type === 'propuesta') return '_Propuestas';
  // What someone asked to have documented (SC-2026-058), apart like the proposals: it is not knowledge yet.
  if (type === 'solicitud') return '_Solicitudes';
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
    case 'tabla':
      // Hundreds of tables in one folder would be unreadable in Obsidian: one folder per prefix.
      return `${project}/BaseDatos/${tableGroup ?? TABLES_WITHOUT_GROUP}`;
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
