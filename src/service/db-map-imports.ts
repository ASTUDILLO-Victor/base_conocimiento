import path from 'node:path';
import { z } from 'zod';
import { JsonFile } from '../graph/json-file.ts';
import { linkTarget, getSection } from '../knowledge/note.ts';
import { INACTIVE_STATES, type Entry } from '../knowledge/types.ts';
import { isoDate } from '../knowledge/ids.ts';
import { confidenceOf } from '../knowledge/verification.ts';
import { RETIRED } from '../schema-map/table-notes.ts';
import { now, type ServiceContext } from './context.ts';

/**
 * The imports of the map of a database (SC-2026-067): each import keeps its day, with changes or without, so a map
 * that ages shows in Salud; and the tables it changed, for 30 days, so the entries that name them are marked «su tabla
 * cambió» in their page and in the queue until someone looks at them again (a newer verdict takes the mark away).
 */

export const DB_IMPORTS_FILE = 'mapas-bd.json';
/** How long an entry carries the mark of a table that changed. */
export const TABLE_CHANGE_DAYS = 30;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;

const fileSchema = z.strictObject({
  version: z.literal(1),
  proyectos: z.record(
    z.string(),
    z.strictObject({
      importado_en: z.string().regex(DAY),
      cambios: z.array(z.strictObject({ tabla: z.string().min(1).max(120), fecha: z.string().regex(DAY) })),
    }),
  ),
});
type ImportsFile = z.infer<typeof fileSchema>;

const files = new WeakMap<ServiceContext, JsonFile<ImportsFile>>();

function importsFile(ctx: ServiceContext): JsonFile<ImportsFile> {
  let file = files.get(ctx);
  if (!file) {
    file = new JsonFile(
      path.join(ctx.deps.config.configDir, DB_IMPORTS_FILE),
      (raw, where) => {
        const parsed = fileSchema.safeParse(raw);
        if (parsed.success) return parsed.data;
        throw new Error(`${where} no son las importaciones del mapa: ${parsed.error.issues[0]?.message ?? ''}`);
      },
      () => ({ version: 1, proyectos: {} }),
    );
    files.set(ctx, file);
  }
  return file;
}

const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);

/** Keeps the day of an import of a project's map and the tables it changed; the changes older than 30 days go. */
export async function recordImport(ctx: ServiceContext, code: string, day: string, changed: readonly string[]): Promise<void> {
  await importsFile(ctx).update((current) => {
    const kept = (current.proyectos[code]?.cambios ?? []).filter((change) => daysBetween(change.fecha, day) < TABLE_CHANGE_DAYS);
    const cambios = [...kept.filter((change) => !changed.includes(change.tabla)), ...changed.map((tabla) => ({ tabla, fecha: day }))];
    return { next: { ...current, proyectos: { ...current.proyectos, [code]: { importado_en: day, cambios } } }, result: undefined };
  });
}

/** The day of the last import of a project's map, if the server kept one. */
export async function importedOn(ctx: ServiceContext, code: string): Promise<string | undefined> {
  return (await importsFile(ctx).read()).proyectos[code]?.importado_en;
}

/** The tables of the map a project uses: neither obsolete nor archived. */
function currentTables(ctx: ServiceContext, code: string): Entry[] {
  return ctx.deps.index.list({ project: code, types: ['tabla'] }).filter((entry) => !RETIRED.has(String(entry.frontmatter['estado'])));
}

/**
 * The maps imported longer ago than `dbMap.staleDays` (SC-2026-067), by project: the day of the last import, or, for a
 * map imported before the server kept it, the day of its last change.
 */
export async function staleMaps(ctx: ServiceContext): Promise<Array<{ proyecto: string; importado_en: string; dias: number }>> {
  const today = isoDate(now(ctx));
  const { proyectos } = await importsFile(ctx).read();
  const projects = ctx.deps.index.list({ types: ['proyecto'] });
  const stale: Array<{ proyecto: string; importado_en: string; dias: number }> = [];
  for (const project of projects) {
    const code = project.projectCode!;
    const tables = currentTables(ctx, code);
    if (!tables.length) continue;
    const fallback =
      tables
        .map((table) => String(table.frontmatter['generado_en'] ?? ''))
        .sort()
        .at(-1) ?? '';
    const day = proyectos[code]?.importado_en ?? fallback;
    if (!DAY.test(day)) continue;
    const days = daysBetween(day, today);
    if (days > ctx.deps.config.dbMap.staleDays) stale.push({ proyecto: code, importado_en: day, dias: days });
  }
  return stale.sort((a, b) => b.dias - a.dias || a.proyecto.localeCompare(b.proyecto));
}

/** The tables an entry names. */
function tablesOf(entry: Pick<Entry, 'frontmatter'>): string[] {
  const value = entry.frontmatter['tablas'];
  return Array.isArray(value) ? value.map((link) => linkTarget(link) ?? '').filter(Boolean) : [];
}

/** Whether a verdict of the entry came after the change of its table: then someone already looked at it. */
function verifiedSince(entry: Pick<Entry, 'frontmatter'>, day: string): boolean {
  const verified = entry.frontmatter['fecha_verificacion'];
  return typeof verified === 'string' && verified > day;
}

/**
 * The entries marked because a table they name changed in the last 30 days, without a verdict since: each with the table
 * and the day. What the queue of knowledge adds, and what the page of each one says.
 */
export async function tableChangesByEntry(ctx: ServiceContext): Promise<Map<string, { tabla: string; fecha: string }>> {
  const today = isoDate(now(ctx));
  const { proyectos } = await importsFile(ctx).read();
  const marks = new Map<string, { tabla: string; fecha: string }>();
  for (const record of Object.values(proyectos)) {
    for (const change of record.cambios) {
      if (daysBetween(change.fecha, today) >= TABLE_CHANGE_DAYS) continue;
      for (const source of ctx.deps.index.incoming(change.tabla)) {
        const entry = ctx.deps.index.get(source);
        if (!entry || entry.type === 'tabla' || INACTIVE_STATES.has(String(entry.frontmatter['estado']))) continue;
        if (!tablesOf(entry).includes(change.tabla) || verifiedSince(entry, change.fecha)) continue;
        const known = marks.get(entry.id);
        if (!known || known.fecha < change.fecha) marks.set(entry.id, { tabla: change.tabla, fecha: change.fecha });
      }
    }
  }
  return marks;
}

/** The mark of one entry, for its page. */
export async function tableChangeOf(ctx: ServiceContext, entry: Entry): Promise<{ tabla_cambiada?: { tabla: string; fecha: string } }> {
  if (!tablesOf(entry).length) return {};
  const mark = (await tableChangesByEntry(ctx)).get(entry.id);
  return mark ? { tabla_cambiada: mark } : {};
}

/** The rows of the section «Columnas» of a table note, by the name in their first cell. */
export function columnRows(body: string): Map<string, string> {
  const section = getSection(body, 'Columnas') ?? '';
  const rows = new Map<string, string>();
  for (const line of section.split('\n')) {
    const text = line.trim();
    if (!text.startsWith('|') || text.startsWith('| Columna |') || /^\|[-| ]+\|$/.test(text)) continue;
    const name = text.slice(1).split('|')[0]?.trim() ?? '';
    if (name) rows.set(name, text);
  }
  return rows;
}

/** What changed in the columns of a table between two versions of its note. */
export function columnChanges(before: string, after: string): { agregadas: string[]; cambiadas: string[]; quitadas: string[] } {
  const old = columnRows(before);
  const next = columnRows(after);
  return {
    agregadas: [...next.keys()].filter((name) => !old.has(name)),
    cambiadas: [...next.keys()].filter((name) => old.has(name) && old.get(name) !== next.get(name)),
    quitadas: [...old.keys()].filter((name) => !next.has(name)),
  };
}

/** The active entries that name a table: what a change of it may make wrong. */
export function entriesNaming(ctx: ServiceContext, tableId: string) {
  return ctx.deps.index
    .incoming(tableId)
    .map((source) => ctx.deps.index.get(source))
    .filter(
      (entry): entry is Entry =>
        entry !== undefined && entry.type !== 'tabla' && !INACTIVE_STATES.has(String(entry.frontmatter['estado'])) && tablesOf(entry).includes(tableId),
    )
    .map((entry) => ({ id: entry.id, titulo: entry.title, tipo: entry.type, confianza: confidenceOf(entry) }));
}
