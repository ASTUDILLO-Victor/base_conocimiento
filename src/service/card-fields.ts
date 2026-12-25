import type { ServiceContext } from './context.ts';
import { KbError } from './errors.ts';

/**
 * The fields of a card whose values the server knows (SC-2026-049): the area of a project, one of the configuration's,
 * and the person who keeps a document up to date, an active user. The rest of the new fields (a project's criticality
 * and since when it is in use, a document's class and its day to be reviewed) the schema of the vault checks.
 */

function problem(campo: string, message: string, mensaje: string): KbError {
  return new KbError('INVALID_ARGUMENT', message, { problemas: [{ campo, mensaje }] }, 'corregir_campos');
}

/** The area as the configuration writes it, found without regard to case; another is refused with the list to choose from. */
export function checkArea(ctx: ServiceContext, value: unknown, campo = 'area'): string {
  const areas = ctx.deps.config.areas;
  const text = typeof value === 'string' ? value.trim() : '';
  const known = areas.find((area) => area.toLowerCase() === text.toLowerCase());
  if (!known) throw problem(campo, `Área desconocida: ${String(value)}; las áreas son ${areas.join(', ')}`, `Elija un área de la lista: ${areas.join(', ')}.`);
  return known;
}

/**
 * The link to a reviewer of a project (SC-2026-052): the one in charge of what is new, or its substitute. An active
 * person with the reviewer's role or more, of the project or of every project.
 */
export function reviewerLink(ctx: ServiceContext, value: unknown, project: string | undefined, campo: string): string {
  const link = personLink(ctx, value, campo);
  const user = link.slice('[[USR-'.length, -2);
  const record = ctx.deps.users.list().find((candidate) => candidate.user === user);
  const reviews = record && ['revisor', 'admin'].includes(record.role) && project && (record.projects.includes('*') || record.projects.includes(project));
  if (!reviews) throw problem(campo, `${user} no revisa el proyecto ${project ?? ''}`, 'Elija un revisor con acceso a este proyecto.');
  return link;
}

/**
 * The link to a person of the base who may keep something up to date: an active user, not a service account. It takes
 * the user (`ana`), its ID (`USR-ana`) or a link to it (`[[USR-ana]]`).
 */
export function personLink(ctx: ServiceContext, value: unknown, campo = 'responsable'): string {
  const text = typeof value === 'string' ? value.trim() : '';
  const user = /^\[\[USR-([^\]|#]+)(?:\|[^\]]*)?\]\]$/.exec(text)?.[1] ?? text.replace(/^USR-/, '');
  const record = ctx.deps.users.list().find((candidate) => candidate.user === user && candidate.active && !candidate.service);
  if (!record) throw problem(campo, `${String(value)} no es una persona activa de la base`, 'Elija una persona activa de la lista.');
  return `[[USR-${record.user}]]`;
}
