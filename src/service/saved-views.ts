import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { z } from 'zod';
import { hasRole, type Actor } from '../access/roles.ts';
import { JsonFile } from '../graph/json-file.ts';
import { now, requireRole, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { trackOperation } from './tracking.ts';

/**
 * The saved views of Entradas (SC-2026-066): a name for a set of filters and an order, kept on the server
 * (`vistas.json`, not in the vault nor in git) so they follow the person to any browser. Each person sees its own and
 * those of the team an administrator published.
 */

export const VIEWS_FILE = 'vistas.json';
/** The filters of the list of Entradas a view keeps: the same names the panel uses. */
export const VIEW_FILTERS = ['q', 'proyecto', 'familia', 'tipo', 'excluir', 'modulo', 'estado', 'etiqueta', 'desde', 'orden', 'verificacion', 'autor'] as const;
const MAX_PER_PERSON = 50;

const filters = z.strictObject(
  Object.fromEntries(VIEW_FILTERS.map((name) => [name, z.string().max(200).optional()])) as Record<(typeof VIEW_FILTERS)[number], z.ZodOptional<z.ZodString>>,
);
const viewSchema = z.strictObject({
  id: z.string().regex(/^[a-f0-9]{12}$/),
  nombre: z.string().min(1).max(80),
  filtros: filters,
  dueno: z.string().min(1).max(100),
  publica: z.boolean(),
  creada_en: z.iso.datetime(),
  actualizada_en: z.iso.datetime(),
});
export type SavedView = z.infer<typeof viewSchema>;
type ViewFilters = z.infer<typeof filters>;
const fileSchema = z.strictObject({ version: z.literal(1), vistas: z.array(viewSchema) });
type ViewsFile = z.infer<typeof fileSchema>;

const files = new WeakMap<ServiceContext, JsonFile<ViewsFile>>();

function viewsFile(ctx: ServiceContext): JsonFile<ViewsFile> {
  let file = files.get(ctx);
  if (!file) {
    file = new JsonFile(
      path.join(ctx.deps.config.configDir, VIEWS_FILE),
      (raw, where) => {
        const parsed = fileSchema.safeParse(raw);
        if (parsed.success) return parsed.data;
        throw new Error(`${where} no son las vistas guardadas: ${parsed.error.issues[0]?.message ?? ''}`);
      },
      () => ({ version: 1, vistas: [] }),
    );
    files.set(ctx, file);
  }
  return file;
}

/** Only the filters with a value, as a view keeps them. */
function cleanFilters(input: Record<string, unknown>): ViewFilters {
  const unknown = Object.keys(input).filter((name) => !(VIEW_FILTERS as readonly string[]).includes(name));
  if (unknown.length) throw new KbError('INVALID_ARGUMENT', `Filtros que una vista no guarda: ${unknown.join(', ')}`);
  const kept: Record<string, string> = {};
  for (const [name, value] of Object.entries(input)) {
    if (typeof value !== 'string') throw new KbError('INVALID_ARGUMENT', `El filtro ${name} va como texto`);
    if (value.trim()) kept[name] = value.trim().slice(0, 200);
  }
  return kept as ViewFilters;
}

const visibleTo = (actor: Actor) => (view: SavedView) => view.dueno === actor.user || view.publica;

/** The person's views and the team's published ones: the own first, by name. */
export function listViews(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'ver_vistas', 'read', async () => {
    requireRole(actor, 'revisor');
    const { vistas } = await viewsFile(ctx).read();
    const shown = vistas
      .filter(visibleTo(actor))
      .sort((a, b) => Number(b.dueno === actor.user) - Number(a.dueno === actor.user) || a.nombre.localeCompare(b.nombre, 'es'))
      .map((view) => ({ ...view, propia: view.dueno === actor.user }));
    return { value: { vistas: shown } };
  });
}

export interface ViewInput {
  nombre: string;
  filtros: Record<string, unknown>;
  publica?: boolean | undefined;
}

/** Saves a view of the person; only an administrator publishes one for the team. */
export function createView(ctx: ServiceContext, actor: Actor, input: ViewInput) {
  return trackOperation(ctx, actor, 'guardar_vista', 'write', async () => {
    requireRole(actor, 'revisor');
    if (input.publica && !hasRole(actor.role, 'admin')) throw new KbError('FORBIDDEN', 'Solo un administrador publica una vista para el equipo');
    const name = input.nombre.trim();
    if (!name || name.length > 80) throw new KbError('INVALID_ARGUMENT', 'El nombre de la vista va de 1 a 80 caracteres');
    const at = now(ctx).toISOString();
    const view: SavedView = {
      id: randomBytes(6).toString('hex'),
      nombre: name,
      filtros: cleanFilters(input.filtros),
      dueno: actor.user,
      publica: input.publica === true,
      creada_en: at,
      actualizada_en: at,
    };
    await viewsFile(ctx).update((current) => {
      if (current.vistas.filter((one) => one.dueno === actor.user).length >= MAX_PER_PERSON) {
        throw new KbError('TOO_LARGE', `Una persona guarda hasta ${MAX_PER_PERSON} vistas: borre alguna`);
      }
      return { next: { ...current, vistas: [...current.vistas, view] }, result: undefined };
    });
    return { value: view, ids: [view.id] };
  });
}

/** A view the actor may change: its own, or any one for an administrator. */
function ownedView(current: ViewsFile, actor: Actor, id: string): SavedView {
  const view = current.vistas.find((one) => one.id === id);
  if (!view || !visibleTo(actor)(view)) throw new KbError('NOT_FOUND', `No hay una vista ${id}`);
  if (view.dueno !== actor.user && !hasRole(actor.role, 'admin')) throw new KbError('FORBIDDEN', 'Esa vista es de otra persona');
  return view;
}

/** Renames a view, changes its filters or, for an administrator, publishes it or takes it back. */
export function updateView(ctx: ServiceContext, actor: Actor, id: string, input: Partial<ViewInput>) {
  return trackOperation(ctx, actor, 'cambiar_vista', 'write', async () => {
    requireRole(actor, 'revisor');
    if (input.publica !== undefined && !hasRole(actor.role, 'admin')) throw new KbError('FORBIDDEN', 'Solo un administrador publica una vista para el equipo');
    const changed = await viewsFile(ctx).update((current) => {
      const view = ownedView(current, actor, id);
      const name = input.nombre?.trim();
      if (name !== undefined && (!name || name.length > 80)) throw new KbError('INVALID_ARGUMENT', 'El nombre de la vista va de 1 a 80 caracteres');
      const next: SavedView = {
        ...view,
        ...(name ? { nombre: name } : {}),
        ...(input.filtros ? { filtros: cleanFilters(input.filtros) } : {}),
        ...(input.publica !== undefined ? { publica: input.publica } : {}),
        actualizada_en: now(ctx).toISOString(),
      };
      return { next: { ...current, vistas: current.vistas.map((one) => (one.id === id ? next : one)) }, result: next };
    });
    return { value: changed, ids: [id] };
  });
}

/** Deletes a view: its owner, or an administrator. */
export function deleteView(ctx: ServiceContext, actor: Actor, id: string) {
  return trackOperation(ctx, actor, 'borrar_vista', 'write', async () => {
    requireRole(actor, 'revisor');
    await viewsFile(ctx).update((current) => {
      ownedView(current, actor, id);
      return { next: { ...current, vistas: current.vistas.filter((one) => one.id !== id) }, result: undefined };
    });
    return { value: { id, borrada: true }, ids: [id] };
  });
}
