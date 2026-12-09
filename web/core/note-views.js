// @ts-check
import { TYPE_GROUPS } from './entry-filters.js';

/**
 * Each Obsidian view a note carries (a `base` block) as the address of the same list in Entradas (SC-2026-028), with
 * the filters in the address (SC-2026-027): the panel links to the list instead of drawing it inside the note. A
 * view is known by its name, as `src/knowledge/views.ts` writes it and as the older project indexes have it; the list
 * is the one of the note's module, or else of its project.
 */

const [CHANGES, KNOWLEDGE, CATALOG] = TYPE_GROUPS.map((group) => group.value);
/** @type {Record<string, string>} */
const PENDING = { verificacion: 'pendiente' };

const VIEWS = new Map(
  /** @type {Array<[string, Record<string, string>]>} */ ([
    ['Opciones', { tipo: 'opcion' }],
    ['Documentos', { tipo: 'documento' }],
    ['Cambios', { tipo: CHANGES }],
    ['Módulos', { tipo: 'modulo' }],
    ['Decisiones', { tipo: 'decision' }],
    ['Conocimiento por verificar', { ...PENDING, tipo: KNOWLEDGE }],
    ['Catálogo por aceptar', { ...PENDING, tipo: CATALOG }],
    // The older project indexes: what waits, of both classes.
    ['Pendientes de verificación', PENDING],
    ['Pendientes', PENDING],
  ]),
);

/**
 * The address of the list a view shows, or undefined for a view the panel does not reproduce (or a note outside a
 * project).
 * @param {string} name
 * @param {{ id: string, type: string, project?: string }} note
 * @returns {string | undefined}
 */
export function viewPath(name, note) {
  const filters = VIEWS.get(name.trim());
  if (!filters || !note.project) return undefined;
  /** @type {Record<string, string>} */
  const scope = note.type === 'modulo' ? { proyecto: note.project, modulo: note.id } : { proyecto: note.project };
  return `/entradas?${new URLSearchParams({ ...scope, ...filters })}`;
}
