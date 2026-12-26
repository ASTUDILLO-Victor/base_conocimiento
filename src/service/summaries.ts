import { getSection, linkTarget } from '../knowledge/note.ts';
import type { Entry } from '../knowledge/types.ts';
import { confidenceOf } from '../knowledge/verification.ts';
import { draftFields } from './drafts.ts';

/** How much of a document's summary a listing shows. */
const SUMMARY_CHARS = 300;
const DAY_MS = 86_400_000;

/** Who wrote an entry first: the user of its `creado_por`. */
export function authorOf(entry: Entry): string {
  const target = linkTarget(entry.frontmatter['creado_por']) ?? '';
  return target.startsWith('USR-') ? target.slice(4) : target;
}

/** The day an entry entered the base; for one without `creado`, the day of its last update. */
export function createdDay(entry: Entry): string {
  const created = entry.frontmatter['creado'];
  return (typeof created === 'string' ? created : (entry.updated ?? '')).slice(0, 10);
}

/** Whole days from a day of the vault (`AAAA-MM-DD`) to `at`: never negative, and 0 for what is not a day. */
export function daysSinceDay(day: string, at: Date): number {
  const start = Date.parse(`${day}T00:00:00Z`);
  return Number.isNaN(start) ? 0 : Math.max(0, Math.floor((at.getTime() - start) / DAY_MS));
}

/** The repositories a project's card lists; a single URL written by hand in Obsidian counts as one. */
export function repositoriesOf(project: Entry): string[] {
  const value = project.frontmatter['repositorios'];
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === 'string');
  return typeof value === 'string' ? [value] : [];
}

/**
 * The fields every listing shows for an entry. `confianza` says how far to lean on it (SC-2026-021); one sent back to
 * its author says why, in the reviewer's words.
 */
export function summary(entry: Entry) {
  const confianza = confidenceOf(entry);
  return {
    id: entry.id,
    titulo: entry.title,
    tipo: entry.type,
    proyecto: entry.projectCode,
    modulo: entry.moduleId,
    estado: entry.frontmatter['estado_cambio'] ?? entry.frontmatter['estado_decision'] ?? entry.frontmatter['estado'],
    verificacion: entry.frontmatter['verificacion'],
    confianza,
    ...(confianza === 'devuelta' ? { motivo_devolucion: entry.frontmatter['nota_verificacion'] } : {}),
    // A draft from a merge (SC-2026-060) says so, with its branch and commits.
    ...draftFields(entry),
    actualizado: entry.updated,
    version: entry.version,
  };
}

/** A module in a listing: its code and, in a project of several repositories, the one its code lives in and its main branch. */
export function moduleSummary(entry: Entry) {
  return {
    ...summary(entry),
    codigo_modulo: entry.frontmatter['codigo_modulo'],
    repositorio: entry.frontmatter['repositorio'],
    rama_principal: entry.frontmatter['rama_principal'],
  };
}

/** The start of the «Resumen» section, in one line, so a listing says what the document is about. */
function shortSummary(entry: Entry): string | undefined {
  const text = getSection(entry.body, 'Resumen')?.replace(/\s+/g, ' ').trim();
  if (!text) return undefined;
  return text.length > SUMMARY_CHARS ? `${text.slice(0, SUMMARY_CHARS - 1)}…` : text;
}

/** A document in a listing: the attachment it describes and what it is about. `version` stays the version of the note. */
export function documentSummary(entry: Entry) {
  const { frontmatter } = entry;
  return {
    ...summary(entry),
    archivo: frontmatter['archivo'],
    formato: frontmatter['formato'],
    version_documento: frontmatter['version'],
    tamano_bytes: frontmatter['tamano_bytes'],
    fecha_documento: frontmatter['fecha_documento'],
    resumen: shortSummary(entry),
  };
}

/** What a search or a listing shows for an entry: a document says which file it describes. */
export function listingSummary(entry: Entry) {
  return entry.type === 'documento' ? documentSummary(entry) : summary(entry);
}

/** A proposal in a listing: what it changes (or what it would create) and where it stands. */
export function proposalSummary(entry: Entry) {
  const { frontmatter } = entry;
  return {
    ...summary(entry),
    estado_propuesta: frontmatter['estado_propuesta'],
    tipo_cambio: frontmatter['tipo_cambio'],
    entrada: frontmatter['entrada'],
    tipo_entrada: frontmatter['tipo_entrada'],
    titulo_propuesto: frontmatter['titulo_propuesto'],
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
