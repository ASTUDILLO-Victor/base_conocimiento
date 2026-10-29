import type { Entry } from '../knowledge/types.ts';

/** The fields every listing shows for an entry. */
export function summary(entry: Entry) {
  return {
    id: entry.id,
    titulo: entry.title,
    tipo: entry.type,
    proyecto: entry.projectCode,
    modulo: entry.moduleId,
    estado: entry.frontmatter['estado_cambio'] ?? entry.frontmatter['estado_decision'] ?? entry.frontmatter['estado'],
    verificacion: entry.frontmatter['verificacion'],
    actualizado: entry.updated,
    version: entry.version,
  };
}

export function byId(a: Entry, b: Entry): number {
  return a.id.localeCompare(b.id);
}
