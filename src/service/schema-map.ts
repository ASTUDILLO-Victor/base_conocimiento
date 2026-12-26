import type { Actor } from '../access/roles.ts';
import { serializeNote } from '../knowledge/note.ts';
import { projectSlugOf } from '../knowledge/layout.ts';
import { isDescribed } from '../knowledge/tables.ts';
import { stripAccents } from '../knowledge/text.ts';
import type { Entry } from '../knowledge/types.ts';
import { parseSchemaModel, type SchemaModel } from '../schema-map/model.ts';
import { idCollisions, planTableNotes, RETIRED, type StoredTable, type TableChange, type TableChangeKind } from '../schema-map/table-notes.ts';
import { assertPathFits, issuesFor, parseStoredNote, projectOrThrow, requireRole, today, userLink, writeAndCommit, type ServiceContext } from './context.ts';
import { assertPathFree } from './entries.ts';
import { KbError } from './errors.ts';
import { requireConfirmation } from './high-risk.ts';
import { paginate } from './summaries.ts';
import { trackOperation } from './tracking.ts';
import { columnChanges, entriesNaming, importedOn, recordImport } from './db-map-imports.ts';

export interface ImportSchemaInput {
  project: string;
  /** The model, or the file `kb bd extraer` wrote as the panel uploads it (SC-2026-030), read once the role is checked. */
  model: SchemaModel | Uint8Array;
  /**
   * The schema the map comes from now, when the model is of another one: a newer copy of the same database
   * under another name. The map moves to the model's schema; without it, a model of another schema is refused.
   */
  replaces?: string;
  /** Says what would change, and writes nothing. */
  dryRun?: boolean;
}

/** The model of an uploaded file: JSON as `kb bd extraer` writes it, or a 400 that says what is wrong with it. */
function uploadedModel(bytes: Uint8Array): SchemaModel {
  let raw: unknown;
  try {
    // A file saved by a Windows editor may start with a byte order mark.
    raw = JSON.parse(Buffer.from(bytes).toString('utf8').replace(/^﻿/, ''));
  } catch (error) {
    throw new KbError('INVALID_ARGUMENT', `El archivo no se puede leer como JSON: ${(error as Error).message}`);
  }
  try {
    return parseSchemaModel(raw, 'El archivo');
  } catch (error) {
    throw new KbError('INVALID_ARGUMENT', (error as Error).message);
  }
}

/** The problems shown when notes do not fit the schema: enough to see the pattern, not the 800 of them. */
const MAX_PROBLEMS = 20;

/**
 * Turns the structure of a development database into the `tabla` notes of a project (ADR-024), administrator
 * only: new tables, tables whose structure changed, and tables the database no longer has (`obsoleto`, never
 * deleted), in one commit. A note whose structure did not change is not written, so importing the same
 * structure again changes nothing. One reference schema per project: a model of another one is refused, unless
 * the administrator says which schema it replaces (a newer copy of the same database). Then every table of the
 * model takes the new schema, and the ones it lacks become `obsoleto` keeping the schema they came from.
 */
export function importSchema(ctx: ServiceContext, actor: Actor, input: ImportSchemaInput) {
  return trackOperation(ctx, actor, 'importar_bd', input.dryRun ? 'audited' : 'write', async () => {
    requireRole(actor, 'admin');
    const project = projectOrThrow(ctx, actor, input.project);
    const code = project.projectCode!;
    const model = input.model instanceof Uint8Array ? uploadedModel(input.model) : input.model;
    const { replaces } = input;
    // A user who sees no table reads an empty schema: importing it would retire the whole map.
    if (!model.tablas.length) throw new KbError('INVALID_ARGUMENT', `El modelo del esquema ${model.esquema} no tiene tablas: no hay nada que importar`);
    if (replaces === model.esquema) {
      throw new KbError('INVALID_ARGUMENT', `El modelo ya es del esquema ${replaces}: no hay un esquema anterior que reemplazar`);
    }
    const collisions = idCollisions(code, model);
    if (collisions.length) {
      throw new KbError(
        'INVALID_ARGUMENT',
        `Estas tablas darían la misma nota, porque su nombre solo cambia en mayúsculas o en caracteres que el ID no admite: ${collisions.map((names) => names.join(' y ')).join('; ')}`,
        { colisiones: collisions },
      );
    }

    return ctx.mutex.run(async () => {
      const existing = await storedTables(ctx, code, model.esquema, replaces);
      const plan = planTableNotes({ projectCode: code, projectSlug: projectSlugOf(project), model, existing, today: today(ctx), author: userLink(actor) });
      assertNotesValid(ctx, plan.changes);
      const byKind = (kind: TableChangeKind) => plan.changes.filter((change) => change.kind === kind).map((change) => change.id);
      const counts = {
        nuevas: byKind('nueva').length,
        cambiadas: byKind('cambiada').length,
        obsoletas: byKind('obsoleta').length,
        sin_cambios: plan.unchanged,
      };
      const summary = {
        proyecto: code,
        esquema: model.esquema,
        ...(replaces !== undefined ? { reemplaza: replaces } : {}),
        extraido_en: model.extraido_en,
        tablas: model.tablas.length,
        rutinas: model.rutinas,
        nuevas: byKind('nueva'),
        cambiadas: byKind('cambiada'),
        obsoletas: byKind('obsoleta'),
        sin_cambios: plan.unchanged,
        // SC-2026-030: of the notes this import rewrites, how many keep a description a person wrote.
        descripciones_conservadas: plan.changes.filter((change) => change.kind !== 'nueva' && isDescribed(change.note.body)).length,
        comentarios_omitidos: plan.omitted,
        simulacion: input.dryRun === true,
        // SC-2026-067: for each table changed or retired, the active entries that name it and what changed.
        afectadas: plan.changes
          .filter((change) => change.kind !== 'nueva')
          .map((change) => ({
            tabla: change.id,
            cambio: change.kind,
            ...(change.kind === 'cambiada' ? { columnas: columnChanges(existing.get(change.id)?.note.body ?? '', change.note.body) } : {}),
            entradas: entriesNaming(ctx, change.id),
          }))
          .filter((item) => item.entradas.length),
      };
      // Every import keeps its day, with changes or without (SC-2026-067): a map that ages shows in Salud.
      const changedTables = plan.changes.filter((change) => change.kind !== 'nueva').map((change) => change.id);
      if (!input.dryRun && !plan.changes.length) await recordImport(ctx, code, today(ctx), []);
      if (input.dryRun || !plan.changes.length) return { value: { ...summary, commit: undefined as string | undefined }, counts };
      // Rewriting hundreds of notes in one commit is of high risk from the panel (SC-2026-030): a recent confirmation.
      const confirmed = requireConfirmation(ctx, actor);

      for (const change of plan.changes) if (change.kind === 'nueva') await assertPathFree(ctx, change.path);
      const files = plan.changes.map((change) => {
        const before = existing.get(change.id)?.raw;
        return { path: change.path, raw: serializeNote(change.note.frontmatter, change.note.body), ...(before !== undefined ? { before } : {}) };
      });
      const message = `kb(bd): ${code} ${model.esquema}${replaces !== undefined ? ` (reemplaza ${replaces})` : ''} — nuevas ${counts.nuevas}, cambiadas ${counts.cambiadas}, obsoletas ${counts.obsoletas}`;
      const commit = await writeAndCommit(ctx, actor, files, message, 'importar-bd');
      await recordImport(ctx, code, today(ctx), changedTables);
      return { value: { ...summary, commit }, ids: plan.changes.map((change) => change.id), commit, counts, ...(confirmed ? { confirmed } : {}) };
    });
  });
}

/** The tables of a project's map in use: neither obsolete nor archived. */
function currentTables(ctx: ServiceContext, code: string): Entry[] {
  return ctx.deps.index.list({ project: code, types: ['tabla'] }).filter((entry) => !RETIRED.has(String(entry.frontmatter['estado'])));
}

/** How many entries name a table; the other tables do not count, their keys link them to one another. */
function namedBy(ctx: ServiceContext, id: string): number {
  return ctx.deps.index.incoming(id).filter((source) => ctx.deps.index.get(source)?.type !== 'tabla').length;
}

/** Text compared without case or accents. */
function folded(text: string): string {
  return stripAccents(text).toLowerCase();
}

/**
 * What Proyecto → Base de datos says first (SC-2026-030): the reference schema, the day of the last extraction that
 * changed the map, how many tables are in use, how many someone described and how many an entry names. A reviewer of
 * the project sees it; a project without a map has 0 tables.
 */
export function databaseSummary(ctx: ServiceContext, actor: Actor, input: { project: string }) {
  return trackOperation(ctx, actor, 'resumen_bd', 'read', async () => {
    requireRole(actor, 'revisor');
    const code = projectOrThrow(ctx, actor, input.project).projectCode!;
    const tables = currentTables(ctx, code);
    const days = tables.map((table) => String(table.frontmatter['generado_en'] ?? '')).sort();
    return {
      value: {
        proyecto: code,
        esquema: tables.length ? String(tables[0]!.frontmatter['esquema']) : null,
        generado_en: days.at(-1) ?? null,
        // The last import, with changes or without (SC-2026-067); for a map imported before, the day of its last change.
        importado_en: (await importedOn(ctx, code)) ?? days.at(-1) ?? null,
        tablas: tables.length,
        con_descripcion: tables.filter((table) => isDescribed(table.body)).length,
        nombradas: tables.filter((table) => namedBy(ctx, table.id) > 0).length,
      },
    };
  });
}

export interface DatabaseTablesQuery {
  project: string;
  /** Words of the table's name, all of them, without minding case or accents. */
  q?: string;
  /** The prefix of the name, as the map groups them (`vts` for `vts_turno`). */
  prefijo?: string;
  /** Only the tables nobody described yet. */
  sin_descripcion?: boolean;
  limit: number;
  cursor?: string;
}

/**
 * The tables of a project's map in use, in pages (SC-2026-030): first the ones entries name, the most named first,
 * then by name, because describing those is what helps a search. With the prefixes of the whole map, to filter by.
 */
export function listDatabaseTables(ctx: ServiceContext, actor: Actor, input: DatabaseTablesQuery) {
  return trackOperation(ctx, actor, 'listar_tablas', 'read', async () => {
    requireRole(actor, 'revisor');
    const code = projectOrThrow(ctx, actor, input.project).projectCode!;
    const tables = currentTables(ctx, code);
    const words = folded(input.q ?? '')
      .split(/\s+/)
      .filter(Boolean);
    const nameOf = (entry: Entry) => String(entry.frontmatter['nombre'] ?? entry.title);
    const rows = tables
      .map((entry) => ({ entry, named: namedBy(ctx, entry.id), described: isDescribed(entry.body) }))
      .filter(
        ({ entry, described }) =>
          words.every((word) => folded(nameOf(entry)).includes(word)) &&
          (!input.prefijo || String(entry.frontmatter['prefijo'] ?? '') === input.prefijo) &&
          !(input.sin_descripcion && described),
      )
      .sort((a, b) => b.named - a.named || nameOf(a.entry).localeCompare(nameOf(b.entry)));
    const prefixes = new Map<string, number>();
    for (const table of tables) {
      const prefix = String(table.frontmatter['prefijo'] ?? '');
      if (prefix) prefixes.set(prefix, (prefixes.get(prefix) ?? 0) + 1);
    }
    const { page, next_cursor } = paginate(rows, input.cursor, input.limit);
    return {
      value: {
        total: rows.length,
        prefijos: [...prefixes].sort(([a], [b]) => a.localeCompare(b)).map(([prefijo, count]) => ({ prefijo, tablas: count })),
        tablas: page.map(({ entry, named, described }) => ({
          id: entry.id,
          nombre: nameOf(entry),
          clase: String(entry.frontmatter['clase'] ?? 'tabla'),
          prefijo: String(entry.frontmatter['prefijo'] ?? ''),
          columnas: Array.isArray(entry.frontmatter['columnas']) ? entry.frontmatter['columnas'].length : 0,
          descripcion: described,
          nombrada_por: named,
        })),
        next_cursor,
      },
    };
  });
}

/**
 * The `tabla` notes of the project as they are on disk, by ID. Called under the write lock: the index says
 * which notes there are, the disk what they say now. The schema of the map is the one of its current tables:
 * an obsolete one may keep the schema it came from.
 */
async function storedTables(
  ctx: ServiceContext,
  code: string,
  schema: string,
  replaces: string | undefined,
): Promise<Map<string, StoredTable & { raw: string }>> {
  const entries = ctx.deps.index.list({ project: code, types: ['tabla'] });
  const repeated = ctx.deps.index.duplicates().filter((duplicate) => entries.some((entry) => entry.id === duplicate.id));
  if (repeated.length) {
    throw new KbError(
      'AMBIGUOUS_ID',
      `Hay tablas cuyo ID aparece en más de un archivo: ${repeated.map((duplicate) => duplicate.id).join(', ')}; un administrador debe resolverlo antes de importar`,
      undefined,
      'avisar_administrador',
    );
  }
  const current = entries.filter((entry) => !RETIRED.has(String(entry.frontmatter['estado'])));
  const others = [...new Set(current.map((entry) => String(entry.frontmatter['esquema'])).filter((name) => name !== schema))];
  if (replaces !== undefined && (others.length !== 1 || others[0] !== replaces)) {
    throw new KbError(
      'INVALID_ARGUMENT',
      others.length
        ? `El mapa de ${code} viene del esquema ${others.join(', ')}, no de ${replaces}: no se reemplazó nada`
        : `El mapa de ${code} no viene del esquema ${replaces}: no hay nada que reemplazar`,
    );
  }
  if (replaces === undefined && others.length) {
    throw new KbError(
      'INVALID_ARGUMENT',
      `El mapa de ${code} viene del esquema ${others.join(', ')} y este modelo es de ${schema}: un proyecto tiene un solo esquema de referencia. ` +
        `Si es una copia más nueva de la misma base, impórtelo con --reemplazar-esquema ${others[0]}`,
    );
  }
  const stored = new Map<string, StoredTable & { raw: string }>();
  for (const entry of entries) {
    const raw = await ctx.deps.repo.read(entry.path);
    if (raw !== undefined) stored.set(entry.id, { path: entry.path, note: parseStoredNote(entry.id, raw), raw });
  }
  return stored;
}

/** Every note to write fits the schema and carries no secret, or nothing is written: the problems say which table. */
function assertNotesValid(ctx: ServiceContext, changes: TableChange[]): void {
  const problems = changes.flatMap((change) => {
    if (change.kind === 'nueva') assertPathFits(change.path);
    return issuesFor(ctx, change.path, change.note).map((issue) => ({ id: change.id, ...issue }));
  });
  if (problems.length) {
    throw new KbError(
      'VALIDATION_FAILED',
      `${problems.length} problema(s) en las notas de las tablas; no se escribió nada`,
      { problemas: problems.slice(0, MAX_PROBLEMS) },
      'corregir_campos',
    );
  }
}
