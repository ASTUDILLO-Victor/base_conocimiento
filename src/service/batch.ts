import type { Actor } from '../access/roles.ts';
import { serializeNote, type ParsedNote } from '../knowledge/note.ts';
import { KNOWLEDGE_TYPES, type Entry } from '../knowledge/types.ts';
import { contentVersion } from '../vault/repository.ts';
import { assertNotSensitive, entryOrThrow, linkTo, parseStoredNote, requireRole, userLink, writeAndCommit, type ServiceContext } from './context.ts';
import { assertEditable, settleUpdate } from './entries.ts';
import { KbError, type Suggestion } from './errors.ts';
import { trackOperation } from './tracking.ts';

/**
 * Changes in batch from Entradas (SC-2026-066), for a reviewer or an administrator: the module, tags added or taken out,
 * the owner, or archiving, to up to 200 entries. Every entry is checked first: if one fails, none changes and the answer
 * says which and why; otherwise all go in one commit, with the list of entries in the audit trail. A sensitive change
 * (archiving, a restricted entry) is never applied in batch: each one is proposed. `simular` checks and writes nothing.
 */

export const BATCH_MAX = 200;
/** The types whose module is a field, not their folder: the others move with a proposal. */
const MODULE_IS_FIELD: readonly string[] = KNOWLEDGE_TYPES;

export interface BatchChange {
  modulo?: string | undefined;
  tags_agregar?: string[] | undefined;
  tags_quitar?: string[] | undefined;
  responsable?: string | undefined;
  estado?: 'archivado' | undefined;
}

export interface BatchInput {
  ids: string[];
  cambio: BatchChange;
  simular?: boolean | undefined;
}

interface Refusal {
  id: string;
  motivo: string;
  sugerencia?: Suggestion;
}

function refusalOf(id: string, error: unknown): Refusal {
  if (error instanceof KbError) return { id, motivo: error.message, ...(error.suggestion ? { sugerencia: error.suggestion } : {}) };
  return { id, motivo: (error as Error).message };
}

/** The change on one note, as the batch writes it; throws what refuses it. */
function changed(ctx: ServiceContext, actor: Actor, entry: Entry, previous: ParsedNote, change: BatchChange): ParsedNote {
  assertEditable(actor, entry);
  if (change.estado === 'archivado') {
    throw new KbError('SENSITIVE_CHANGE', 'Archivar es un cambio sensible: no va en lote, se propone cada una', undefined, 'proponer_archivar');
  }
  const frontmatter = { ...previous.frontmatter };
  const fields = new Set<string>();
  if (change.modulo !== undefined) {
    if (!MODULE_IS_FIELD.includes(entry.type)) {
      throw new KbError('SENSITIVE_CHANGE', `Una entrada de tipo ${entry.type} cambia de módulo con una propuesta de mover`, undefined, 'proponer');
    }
    const module = entryOrThrow(ctx, actor, change.modulo);
    if (module.type !== 'modulo' || module.projectCode !== entry.projectCode) {
      throw new KbError('INVALID_ARGUMENT', `${change.modulo} no es un módulo del proyecto ${entry.projectCode ?? ''}`);
    }
    frontmatter['modulo'] = linkTo(ctx, actor, module.id, ['modulo']);
    fields.add('modulo');
  }
  if (change.tags_agregar?.length || change.tags_quitar?.length) {
    const current = Array.isArray(frontmatter['tags']) ? (frontmatter['tags'] as unknown[]).filter((tag): tag is string => typeof tag === 'string') : [];
    const out = new Set(change.tags_quitar ?? []);
    frontmatter['tags'] = [...new Set([...current.filter((tag) => !out.has(tag)), ...(change.tags_agregar ?? [])])];
    fields.add('tags');
  }
  if (change.responsable !== undefined) {
    const person = ctx.deps.users.list().find((user) => user.user === change.responsable && user.active);
    if (!person || person.service) throw new KbError('INVALID_ARGUMENT', `${change.responsable} no es una persona activa`);
    frontmatter['responsable'] = userLink(person);
    fields.add('responsable');
  }
  const next: ParsedNote = { frontmatter, body: previous.body };
  // The same rules as an edit by hand: what is sensitive is proposed, and the note must stay valid.
  assertNotSensitive(previous, next);
  settleUpdate(ctx, actor, entry.path, previous, next, fields, undefined);
  return next;
}

/** Applies a change to up to 200 entries, all or none, in one commit. */
export function batchUpdate(ctx: ServiceContext, actor: Actor, input: BatchInput) {
  return trackOperation(ctx, actor, 'cambio_en_lote', 'write', async () => {
    requireRole(actor, 'revisor');
    const ids = [...new Set(input.ids)];
    if (!ids.length) throw new KbError('INVALID_ARGUMENT', 'Elija al menos una entrada');
    if (ids.length > BATCH_MAX) throw new KbError('TOO_LARGE', `Un lote lleva hasta ${BATCH_MAX} entradas: tiene ${ids.length}`);
    const { cambio } = input;
    if (
      cambio.modulo === undefined &&
      !cambio.tags_agregar?.length &&
      !cambio.tags_quitar?.length &&
      cambio.responsable === undefined &&
      cambio.estado === undefined
    ) {
      throw new KbError('INVALID_ARGUMENT', 'Diga qué cambiar: módulo, etiquetas, responsable o archivar');
    }
    const result = await ctx.mutex.run(async () => {
      const writes: Array<{ path: string; raw: string; before: string }> = [];
      const rechazadas: Refusal[] = [];
      for (const id of ids) {
        try {
          const entry = entryOrThrow(ctx, actor, id);
          const raw = await ctx.deps.repo.read(entry.path);
          if (raw === undefined) throw new KbError('NOT_FOUND', `La entrada ${id} ya no existe`);
          const previous = parseStoredNote(entry.id, raw);
          const next = changed(ctx, actor, entry, previous, cambio);
          const updated = serializeNote(next.frontmatter, next.body);
          if (updated !== raw) writes.push({ path: entry.path, raw: updated, before: raw });
        } catch (error) {
          rechazadas.push(refusalOf(id, error));
        }
      }
      // One refused: none changes.
      if (rechazadas.length || input.simular || !writes.length) {
        return { aplicadas: rechazadas.length ? 0 : writes.length, rechazadas, commit: undefined, versiones: [] as string[] };
      }
      const commit = await writeAndCommit(ctx, actor, writes, `kb(lote): ${writes.length} entrada(s)`, 'lote');
      return { aplicadas: writes.length, rechazadas, commit, versiones: writes.map((write) => contentVersion(write.raw)) };
    });
    const { versiones: _versions, ...shown } = result;
    return {
      value: { ...shown, ...(input.simular ? { simulado: true } : {}) },
      ids: result.commit ? ids : [],
      commit: result.commit,
    };
  });
}
