import { CATALOG_TYPES, KNOWLEDGE_TYPES } from './types.ts';

/**
 * Obsidian Bases views embedded in the notes the service writes: module notes, project indexes,
 * user contributions and the vault root. Pure text builders: what they return is what ends up in
 * the vault, so `test/views.test.ts` pins the exact output.
 */

/**
 * What waits in each class of the verification queue (SC-2026-018), with `and` alone: pending, current, and none of
 * the types of the other class.
 */
const CURRENT = [`'estado != "archivado"'`, `'estado != "obsoleto"'`];
export const KNOWLEDGE_WAITING = [`'verificacion == "pendiente"'`, ...CURRENT, ...CATALOG_TYPES.map((type) => `'tipo != "${type}"'`)];
export const CATALOG_WAITING = [`'verificacion == "pendiente"'`, ...CURRENT, ...KNOWLEDGE_TYPES.map((type) => `'tipo != "${type}"'`)];
const WAITING_COLUMNS = ['file.name', 'tipo', 'titulo', 'creado_por', 'creado'];

/** A `base` code block showing, as a table, the notes that match every filter. */
export function baseView(name: string, filters: string[], columns: string[]): string {
  return [
    '```base',
    'filters:',
    '  and:',
    ...filters.map((filter) => `    - ${filter}`),
    'views:',
    '  - type: table',
    `    name: ${name}`,
    '    order:',
    ...columns.map((column) => `      - ${column}`),
    '```',
  ].join('\n');
}

/** Bases views of a new module note: its options, the changes that link it and its documents. */
export function moduleViews(projectSlug: string, moduleFolder: string, moduleId: string): Record<string, string> {
  return {
    Opciones: baseView('Opciones', [`file.inFolder("${moduleFolder}/Opciones")`], ['file.name', 'titulo', 'verificacion']),
    'Cambios que lo afectan': baseView(
      'Cambios',
      [`file.inFolder("Proyectos/${projectSlug}/Cambios")`, `file.hasLink("${moduleId}")`],
      ['file.name', 'tipo', 'titulo', 'estado_cambio', 'actualizado'],
    ),
    Documentos: baseView(
      'Documentos',
      [`file.inFolder("${moduleFolder}/doc")`, `'tipo == "documento"'`],
      ['file.name', 'titulo', 'formato', 'version', 'actualizado'],
    ),
  };
}

/** `Contribuciones.md` next to a user's profile: every note that links to that user. */
export function contributionsBody(author: { user: string; name: string }): string {
  return [
    `# Contribuciones de ${author.name}`,
    '',
    'Vista informativa: notas que enlazan a este usuario (creación, actualización, responsable, revisión).',
    'La fuente de verdad es el historial: `get_change_history` con `autor`.',
    '',
    baseView('Contribuciones', [`file.hasLink("USR-${author.user}")`], ['file.name', 'tipo', 'titulo', 'actualizado']),
    '',
  ].join('\n');
}

/** Body of a project's IDX note: one table per kind of content under `Proyectos/<slug>/`. */
export function projectIndexBody(name: string, slug: string): string {
  const section = (title: string, folder: string, filter: string, columns: string[]) =>
    `## ${title}\n\n${baseView(title, [`file.inFolder("Proyectos/${slug}${folder}")`, `'${filter}'`], columns)}`;
  return (
    [
      `# Índice — ${name}`,
      section('Módulos', '/Modulos', 'tipo == "modulo"', ['file.name', 'titulo', 'estado', 'actualizado']),
      section('Opciones', '/Modulos', 'tipo == "opcion"', ['file.name', 'titulo', 'modulo', 'verificacion']),
      section('Cambios', '/Cambios', 'tipo != "indice"', ['file.name', 'tipo', 'titulo', 'estado_cambio', 'actualizado']),
      section('Decisiones', '/Arquitectura', 'tipo == "decision"', ['file.name', 'titulo', 'estado_decision', 'actualizado']),
      section('Documentos', '', 'tipo == "documento"', ['file.name', 'titulo', 'modulo', 'formato', 'version', 'actualizado']),
      `## Conocimiento por verificar

${baseView('Conocimiento por verificar', [`file.inFolder("Proyectos/${slug}")`, ...KNOWLEDGE_WAITING], WAITING_COLUMNS)}`,
      `## Catálogo por aceptar

${baseView('Catálogo por aceptar', [`file.inFolder("Proyectos/${slug}")`, ...CATALOG_WAITING], WAITING_COLUMNS)}`,
    ].join('\n\n') + '\n'
  );
}

/** `INDEX.md` at the vault root: the projects, the verification queue and the pending proposals. */
export function rootIndexBody(): string {
  return (
    [
      '# Proyectos',
      baseView('Proyectos', ['file.inFolder("Proyectos")', `'tipo == "proyecto"'`], ['file.name', 'titulo', 'estado_proyecto', 'actualizado']),
      '## Conocimiento por verificar',
      baseView('Conocimiento por verificar', KNOWLEDGE_WAITING, WAITING_COLUMNS),
      '## Catálogo por aceptar',
      baseView('Catálogo por aceptar', CATALOG_WAITING, WAITING_COLUMNS),
      '## Propuestas pendientes',
      baseView('Propuestas', ['file.inFolder("_Propuestas")', `'estado_propuesta == "pendiente"'`], ['file.name', 'tipo_cambio', 'entrada', 'solicitante']),
    ].join('\n\n') + '\n'
  );
}
