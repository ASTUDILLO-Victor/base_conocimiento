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

/** A document in a listing: the attachment it describes. `version` stays the version of the note. */
export function documentSummary(entry: Entry) {
  const { frontmatter } = entry;
  return {
    ...summary(entry),
    archivo: frontmatter['archivo'],
    formato: frontmatter['formato'],
    version_documento: frontmatter['version'],
    tamano_bytes: frontmatter['tamano_bytes'],
    fecha_documento: frontmatter['fecha_documento'],
  };
}

/** A proposal in a listing: what it changes and where it stands. */
export function proposalSummary(entry: Entry) {
  const { frontmatter } = entry;
  return {
    ...summary(entry),
    estado_propuesta: frontmatter['estado_propuesta'],
    tipo_cambio: frontmatter['tipo_cambio'],
    entrada: frontmatter['entrada'],
    solicitante: frontmatter['solicitante'],
    revisado_por: frontmatter['revisado_por'],
  };
}

export function byId(a: Entry, b: Entry): number {
  return a.id.localeCompare(b.id);
}

/** One page of `items`; the cursor is the offset of the next page, as text. */
export function paginate<T>(items: T[], cursor: string | undefined, limit: number): { page: T[]; next_cursor?: string } {
  const offset = cursor ? Number.parseInt(cursor, 10) || 0 : 0;
  const page = items.slice(offset, offset + limit);
  return { page, next_cursor: offset + limit < items.length ? String(offset + limit) : undefined };
}
