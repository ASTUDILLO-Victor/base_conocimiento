import type { Actor } from '../access/roles.ts';
import { serializeNote } from '../knowledge/note.ts';
import { projectSlugOf } from '../knowledge/layout.ts';
import type { SchemaModel } from '../schema-map/model.ts';
import { idCollisions, planTableNotes, type StoredTable, type TableChange, type TableChangeKind } from '../schema-map/table-notes.ts';
import { assertPathFits, issuesFor, parseStoredNote, projectOrThrow, requireRole, today, userLink, writeAndCommit, type ServiceContext } from './context.ts';
import { assertPathFree } from './entries.ts';
import { KbError } from './errors.ts';
import { trackOperation } from './tracking.ts';

export interface ImportSchemaInput {
  project: string;
  model: SchemaModel;
  /** Says what would change, and writes nothing. */
  dryRun?: boolean;
}

/** The problems shown when notes do not fit the schema: enough to see the pattern, not the 800 of them. */
const MAX_PROBLEMS = 20;

/**
 * Turns the structure of a development database into the `tabla` notes of a project (ADR-024), administrator
 * only: new tables, tables whose structure changed, and tables the database no longer has (`obsoleto`, never
 * deleted), in one commit. A note whose structure did not change is not written, so importing the same
 * structure again changes nothing. One reference schema per project: a model of another one is refused.
 */
export function importSchema(ctx: ServiceContext, actor: Actor, input: ImportSchemaInput) {
  return trackOperation(ctx, actor, 'importar_bd', input.dryRun ? 'audited' : 'write', async () => {
    requireRole(actor, 'admin');
    const project = projectOrThrow(ctx, actor, input.project);
    const code = project.projectCode!;
    const { model } = input;
    // A user who sees no table reads an empty schema: importing it would retire the whole map.
    if (!model.tablas.length) throw new KbError('INVALID_ARGUMENT', `El modelo del esquema ${model.esquema} no tiene tablas: no hay nada que importar`);
    const collisions = idCollisions(code, model);
    if (collisions.length) {
      throw new KbError(
        'INVALID_ARGUMENT',
        `Estas tablas darían la misma nota, porque su nombre solo cambia en mayúsculas o en caracteres que el ID no admite: ${collisions.map((names) => names.join(' y ')).join('; ')}`,
        { colisiones: collisions },
      );
    }

    return ctx.mutex.run(async () => {
      const existing = await storedTables(ctx, code, model.esquema);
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
        extraido_en: model.extraido_en,
        tablas: model.tablas.length,
        rutinas: model.rutinas,
        nuevas: byKind('nueva'),
        cambiadas: byKind('cambiada'),
        obsoletas: byKind('obsoleta'),
        sin_cambios: plan.unchanged,
        comentarios_omitidos: plan.omitted,
        simulacion: input.dryRun === true,
      };
      if (input.dryRun || !plan.changes.length) return { value: { ...summary, commit: undefined as string | undefined }, counts };

      for (const change of plan.changes) if (change.kind === 'nueva') await assertPathFree(ctx, change.path);
      const files = plan.changes.map((change) => {
        const before = existing.get(change.id)?.raw;
        return { path: change.path, raw: serializeNote(change.note.frontmatter, change.note.body), ...(before !== undefined ? { before } : {}) };
      });
      const message = `kb(bd): ${code} ${model.esquema} — nuevas ${counts.nuevas}, cambiadas ${counts.cambiadas}, obsoletas ${counts.obsoletas}`;
      const commit = await writeAndCommit(ctx, actor, files, message, 'importar-bd');
      return { value: { ...summary, commit }, ids: plan.changes.map((change) => change.id), commit, counts };
    });
  });
}

/**
 * The `tabla` notes of the project as they are on disk, by ID. Called under the write lock: the index says
 * which notes there are, the disk what they say now.
 */
async function storedTables(ctx: ServiceContext, code: string, schema: string): Promise<Map<string, StoredTable & { raw: string }>> {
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
  const others = [...new Set(entries.map((entry) => String(entry.frontmatter['esquema'])).filter((name) => name !== schema))];
  if (others.length) {
    throw new KbError(
      'INVALID_ARGUMENT',
      `El mapa de ${code} viene del esquema ${others.join(', ')} y este modelo es de ${schema}: un proyecto tiene un solo esquema de referencia`,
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
