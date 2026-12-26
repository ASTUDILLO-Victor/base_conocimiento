import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { canAccessProject, hasRole, type Actor } from '../access/roles.ts';
import { documentFilePath } from '../knowledge/documents.ts';
import { projectCodeFromId, recordId } from '../knowledge/ids.ts';
import { getSection, linkTarget, replaceSection, serializeNote, type ParsedNote } from '../knowledge/note.ts';
import { scanSecrets } from '../knowledge/secrets.ts';
import { classifyChange, COMPLIANCE_FLAGS } from '../knowledge/sensitivity.ts';
import { buildBody } from '../knowledge/templates.ts';
import { AGENT_CREATABLE_TYPES, INACTIVE_STATES, type ChangeKind, type Entry, type EntryType, type Frontmatter } from '../knowledge/types.ts';
import { fileNameFor, folderFor, moduleFolderOf, projectSlugOf } from '../knowledge/layout.ts';
import { contentVersion } from '../vault/repository.ts';
import {
  assertPathFits,
  assertSize,
  assertValid,
  assertVersion,
  baseFrontmatter,
  entryOrThrow,
  linkTo,
  now,
  parseStoredNote,
  projectOrThrow,
  requirePerson,
  requireProject,
  requireRole,
  today,
  touch,
  userLink,
  writeAndCommit,
  type ServiceContext,
  type VaultWrite,
} from './context.ts';
import {
  applyOperations,
  assertEditable,
  assertPathFree,
  composeEntry,
  fieldsSetBy,
  getEntry,
  heldBy,
  originOf,
  settleUpdate,
  type CreateInput,
  type UpdateOperation,
} from './entries.ts';
import { assignments, assignmentView } from './assignments.ts';
import type { DelicateChange } from '../config.ts';
import { requireConfirmation } from './high-risk.ts';
import { KbError } from './errors.ts';
import { byId, createdDay, daysSinceDay, paginate, proposalSummary } from './summaries.ts';
import { trackOperation } from './tracking.ts';

export type { ChangeKind } from '../knowledge/types.ts';

/** The entry a `crear` proposal asks for: what a creation takes, minus the project, which the proposal names. */
export type NewEntryInput = Omit<CreateInput, 'project'>;

/** The field operations of update_entry that a `cambiar_campos` proposal carries (SC-2026-022). */
export type FieldOperation = Extract<UpdateOperation, { op: 'set_field' | 'add_relation' }>;

export interface ProposeInput {
  id?: string;
  project?: string;
  tipo_cambio: ChangeKind;
  expected_version?: string;
  contenido_propuesto?: string;
  nuevo_titulo?: string;
  destino_modulo?: string;
  nueva_entrada?: NewEntryInput;
  /** `cambiar_campos`: the field operations, as update_entry takes them. */
  operaciones?: FieldOperation[];
  /** `retirar`: the entry that replaces the retired one, if there is one. */
  reemplazada_por?: string;
  /** `marcar_restringida`: whether the entry is left restricted. */
  restringida?: boolean;
  /** `marcar_restringida`: the compliance flags left on (the others go); without it, they do not change. */
  cumplimiento?: string[];
  motivo: string;
}

export interface ReviewInput {
  id: string;
  decision: 'aprobar' | 'rechazar';
  comentario: string;
}

/** Only the administrator may propose changes on these; a document may be proposed for deletion by anyone. */
const NOT_PROPOSABLE: ReadonlySet<EntryType> = new Set(['proyecto', 'indice', 'usuario', 'propuesta', 'solicitud']);
/** The proposed body travels in a four-backtick fence, so it may hold ``` blocks of its own. */
const PROPOSED_BLOCK = /````markdown\n([\s\S]*?)\n````/;
/**
 * The entry a `crear` proposal asks for, or the operations of a `cambiar_campos` one, travel as JSON in a four-backtick
 * fence; `web/core/proposals.js` reads the same block. A link inside a fence is code, not a link of the proposal.
 */
const PROPOSED_JSON = /````json\n([\s\S]*?)\n````/;
/**
 * What a person reviewed of an entry is all but these: its verdict and who edited it last. A proposal still applies when
 * only they changed since it was made: verifying an entry does not undo the proposals on it (SC-2026-022).
 */
const UNREVIEWED_FIELDS = ['verificacion', 'verificado_por', 'fecha_verificacion', 'verificacion_grupo', 'nota_verificacion', 'actualizado', 'actualizado_por'];

/** The content of a note a proposal was made against: its file without `UNREVIEWED_FIELDS`. */
function fingerprint(note: ParsedNote): string {
  const frontmatter = { ...note.frontmatter };
  for (const field of UNREVIEWED_FIELDS) delete frontmatter[field];
  return contentVersion(serializeNote(frontmatter, note.body));
}

/** What a change of fields, a body or a state differs in, between the version a proposal saw and the current one. */
export interface Difference {
  campos: string[];
  cuerpo: boolean;
}

/** The note a stored entry is now, as its file says. */
async function storedNote(ctx: ServiceContext, entry: Entry): Promise<{ raw: string; note: ParsedNote }> {
  const raw = await ctx.deps.repo.read(entry.path);
  if (raw === undefined) throw new KbError('NOT_FOUND', `La entrada ${entry.id} ya no existe`);
  return { raw, note: parseStoredNote(entry.id, raw) };
}

/** What the entry claims that changed from `before` to `after`: the fields (bookkeeping aside) and whether the body did. */
function differenceOf(before: ParsedNote, after: ParsedNote): Difference {
  const names = new Set([...Object.keys(before.frontmatter), ...Object.keys(after.frontmatter)]);
  const campos = [...names].filter((name) => !UNREVIEWED_FIELDS.includes(name) && !isDeepStrictEqual(before.frontmatter[name], after.frontmatter[name])).sort();
  return { campos, cuerpo: before.body.trim() !== after.body.trim() };
}

/**
 * What changed in an entry since the version a proposal saw, looking for that version in the history of its file; null
 * when the history no longer has it (an edit that was never committed, or a file that changed folder).
 */
async function differenceSince(ctx: ServiceContext, entry: Entry, baseVersion: string, current: ParsedNote): Promise<Difference | null> {
  for (const commit of await ctx.deps.git.log({ path: entry.path, limit: 50 })) {
    const old = await ctx.deps.git.show(commit.sha, entry.path).catch(() => undefined);
    if (old !== undefined && contentVersion(old) === baseVersion) return differenceOf(parseStoredNote(entry.id, old), current);
  }
  return null;
}

/** Whether a proposal still applies to its entry as it is: the same version, or one where only `UNREVIEWED_FIELDS` changed. */
function stillApplies(proposal: ParsedNote, raw: string, note: ParsedNote): boolean {
  if (contentVersion(raw) === proposal.frontmatter['version_base']) return true;
  const base = proposal.frontmatter['huella_base'];
  return typeof base === 'string' && fingerprint(note) === base;
}

/** Refuses to apply a proposal over content nobody reviewed: 409 with what changed, for a reviewer or its author to update it. */
async function assertStillApplies(ctx: ServiceContext, proposal: ParsedNote, entry: Entry, raw: string, note: ParsedNote): Promise<void> {
  if (stillApplies(proposal, raw, note)) return;
  const diferencia = await differenceSince(ctx, entry, String(proposal.frontmatter['version_base']), note);
  throw new KbError(
    'VERSION_CONFLICT',
    'El contenido de la entrada cambió desde que se hizo la propuesta',
    { version_actual: contentVersion(raw), diferencia },
    'actualizar_propuesta',
  );
}

/** What a `crear` proposal keeps of the entry it asks for. */
interface Draft {
  tipo: string;
  title: string;
  origin: 'ia' | 'humano';
  entry: NewEntryInput;
}

/**
 * The entry a `crear` proposal asks for, composed now so what could not be created is refused when it
 * is proposed, not when it is approved. What is not sensitive is not proposed: it is created directly.
 */
function draftOf(ctx: ServiceContext, actor: Actor, code: string, input: ProposeInput): Draft {
  if (!input.nueva_entrada) throw new KbError('INVALID_ARGUMENT', 'Falta nueva_entrada');
  const origin = originOf(actor, input.nueva_entrada);
  const composed = composeEntry(ctx, actor, { ...input.nueva_entrada, project: code }, origin);
  if (!classifyChange(undefined, composed.note).sensitive) {
    throw new KbError('INVALID_ARGUMENT', 'La entrada no es sensible: no necesita propuesta', undefined, 'crear_directamente');
  }
  // The repository is checked now, against the writer's context, and kept: the entry born at the approval carries it as its evidence.
  const entry: NewEntryInput = { ...input.nueva_entrada };
  return { tipo: input.nueva_entrada.tipo, title: composed.title, origin, entry };
}

/**
 * Where an entry goes when moved to the module `destinationId`: the module, and the path the note takes
 * under it. An option or a document lives in its module's folder, so its file moves; the folder of the
 * other types does not depend on the module, so only the field changes. The name and the ID never change:
 * links resolve by name, and the Bases views of the destination module filter by folder.
 */
function moveDestination(ctx: ServiceContext, actor: Actor, entry: Entry, destinationId: string): { module: Entry; path: string } {
  const module = entryOrThrow(ctx, actor, destinationId);
  if (module.type !== 'modulo') throw new KbError('INVALID_ARGUMENT', `${destinationId} debe ser de tipo modulo`);
  if (entry.type === 'modulo') throw new KbError('INVALID_ARGUMENT', 'Un módulo no se mueve a otro módulo');
  if (module.projectCode !== entry.projectCode) throw new KbError('INVALID_ARGUMENT', 'El módulo de destino es de otro proyecto');
  if (entry.type !== 'opcion' && entry.type !== 'documento') return { module, path: entry.path };
  const folder = folderFor({ type: entry.type, projectSlug: projectSlugOf(module), moduleFolder: moduleFolderOf(module) });
  const path = `${folder}/${entry.path.split('/').pop()}`;
  assertPathFits(path);
  return { module, path };
}

/** The entry that replaces a retired one: another one, visible, current, and none of the notes the administrator manages. */
function replacementOf(ctx: ServiceContext, actor: Actor, retired: Entry, id: string): Entry {
  if (id === retired.id) throw new KbError('INVALID_ARGUMENT', 'Una entrada no se reemplaza a sí misma');
  const replacement = entryOrThrow(ctx, actor, id);
  if (NOT_PROPOSABLE.has(replacement.type)) throw new KbError('INVALID_ARGUMENT', `${id} es de tipo ${replacement.type}: no reemplaza a otra entrada`);
  if (INACTIVE_STATES.has(String(replacement.frontmatter['estado']))) {
    throw new KbError('INVALID_ARGUMENT', `${id} también está fuera de la lectura actual: a una entrada la reemplaza una vigente`);
  }
  return replacement;
}

/** The frontmatter with the restriction and, if given, the compliance flags a `marcar_restringida` proposal asks for. */
function withRestriction(frontmatter: Frontmatter, restricted: boolean, flags: readonly string[] | undefined): Frontmatter {
  const next = structuredClone(frontmatter);
  next['confidencialidad'] = restricted ? 'restringida' : 'interna';
  if (flags) {
    for (const flag of COMPLIANCE_FLAGS) {
      if (flags.includes(flag)) next[flag] = true;
      else delete next[flag];
    }
  }
  return next;
}

/**
 * A `cambiar_campos` change on the note as it is now, with the rules of update_entry (schema, state, evidence). Only what
 * needs a reviewer is proposed: a change update_entry would publish at once is refused.
 */
function fieldChange(ctx: ServiceContext, actor: Actor, entry: Entry, note: ParsedNote, input: ProposeInput): ParsedNote {
  const operations = input.operaciones ?? [];
  if (operations.length === 0) throw new KbError('INVALID_ARGUMENT', 'Faltan las operaciones: los cambios de campos de la entrada');
  if (operations.some((operation) => operation.op !== 'set_field' && operation.op !== 'add_relation')) {
    throw new KbError('INVALID_ARGUMENT', 'Una propuesta de cambiar campos lleva solo set_field y add_relation: el contenido se propone con reemplazar_cuerpo');
  }
  if (operations.length > ctx.deps.config.limits.maxOperations) throw new KbError('TOO_LARGE', 'Demasiadas operaciones en una sola propuesta');
  assertEditable(actor, entry);
  const next = applyOperations(ctx, actor, note, operations);
  if (serializeNote(next.frontmatter, next.body) === serializeNote(note.frontmatter, note.body)) {
    throw new KbError('INVALID_ARGUMENT', 'Las operaciones no cambian la entrada');
  }
  settleUpdate(ctx, actor, entry.path, note, next, fieldsSetBy(operations), input.motivo);
  if (!classifyChange(note, next).sensitive)
    throw new KbError('INVALID_ARGUMENT', 'El cambio no es sensible: no necesita propuesta', undefined, 'editar_directamente');
  return next;
}

/**
 * What a change asks of its entry as it is now, checked when it is proposed and again when it is updated over a newer
 * version: what each kind needs, and that it changes something. What is refused here is not refused at the approval.
 */
/** Removing a project or a module that holds something would leave all of it orphan (SC-2026-027). */
function assertEmptyContainer(ctx: ServiceContext, entry: Entry): void {
  const held = heldBy(ctx, entry);
  if (!held) return;
  const what = entry.type === 'proyecto' ? 'El proyecto' : 'El módulo';
  throw new KbError('NOT_EMPTY', `${what} ${entry.id} todavía tiene ${held} entrada(s): no se elimina; archívelo`, undefined, 'archivar_en_vez_de_eliminar');
}

function checkChange(ctx: ServiceContext, actor: Actor, entry: Entry, note: ParsedNote, input: ProposeInput): void {
  const state = String(note.frontmatter['estado']);
  switch (input.tipo_cambio) {
    case 'reemplazar_cuerpo':
      if (!input.contenido_propuesto) throw new KbError('INVALID_ARGUMENT', 'Falta contenido_propuesto');
      return;
    case 'renombrar':
      if (!input.nuevo_titulo) throw new KbError('INVALID_ARGUMENT', 'Falta nuevo_titulo');
      return;
    case 'archivar':
      if (state === 'archivado') throw new KbError('INVALID_ARGUMENT', 'La entrada ya está archivada');
      return;
    case 'eliminar':
      assertEmptyContainer(ctx, entry);
      return;
    case 'mover':
      if (!input.destino_modulo) throw new KbError('INVALID_ARGUMENT', 'Falta destino_modulo');
      moveDestination(ctx, actor, entry, input.destino_modulo);
      return;
    case 'cambiar_campos':
      fieldChange(ctx, actor, entry, note, input);
      return;
    case 'retirar':
      if (INACTIVE_STATES.has(state)) throw new KbError('INVALID_ARGUMENT', `La entrada ya está fuera de la lectura actual (estado ${state})`);
      if (input.reemplazada_por !== undefined) replacementOf(ctx, actor, entry, input.reemplazada_por);
      return;
    case 'reactivar':
      // A retired project comes back with the same proposal (SC-2026-064).
      if (entry.type === 'proyecto') {
        if (entry.frontmatter['estado_proyecto'] !== 'retirado') throw new KbError('INVALID_ARGUMENT', 'El proyecto no está retirado');
        return;
      }
      if (!INACTIVE_STATES.has(state)) throw new KbError('INVALID_ARGUMENT', 'La entrada no está retirada ni archivada: ya es parte de la lectura actual');
      return;
    case 'marcar_restringida': {
      if (input.restringida === undefined)
        throw new KbError('INVALID_ARGUMENT', 'Falta restringida: true para restringirla, false para quitarle la restricción');
      const unknown = (input.cumplimiento ?? []).filter((flag) => !(COMPLIANCE_FLAGS as readonly string[]).includes(flag));
      if (unknown.length) throw new KbError('INVALID_ARGUMENT', `Banderas de cumplimiento desconocidas: ${unknown.join(', ')}`);
      if (isDeepStrictEqual(withRestriction(note.frontmatter, input.restringida, input.cumplimiento), note.frontmatter)) {
        throw new KbError('INVALID_ARGUMENT', 'La entrada ya tiene esa confidencialidad y esas banderas: la propuesta no cambia nada');
      }
      return;
    }
    default:
      return;
  }
}

/** The entries that link to `id` and the actor can see: what a deletion would leave with a broken link. */
function visibleIncoming(ctx: ServiceContext, actor: Actor, id: string): string[] {
  return ctx.deps.index.incoming(id).filter((source) => {
    const entry = ctx.deps.index.get(source);
    return entry !== undefined && (entry.projectCode === undefined || canAccessProject(actor, entry.projectCode));
  });
}

/** IDs as code, never as wikilinks: a proposal that linked the entry would become one more incoming link. */
function codes(ids: string[]): string {
  return ids.map((id) => `\`${id}\``).join(', ');
}

/** A value of a field, as the reviewer reads it in the proposal. */
function shown(value: unknown): string {
  if (value === null || value === '') return '(sin valor)';
  return Array.isArray(value) ? value.join(', ') : String(value);
}

/** What a proposal of one of the kinds that change fields or the state says it changes, for whoever reads the note. */
function describedChange(input: ProposeInput): string[] {
  switch (input.tipo_cambio) {
    case 'cambiar_campos': {
      const lines = (input.operaciones ?? []).map((operation) =>
        operation.op === 'set_field' ? `- ${operation.campo}: ${shown(operation.valor)}` : `- ${operation.campo}: agregar \`${operation.destino_id}\``,
      );
      return [`Cambios de campos:\n${lines.join('\n')}`, `\`\`\`\`json\n${JSON.stringify(input.operaciones, null, 2)}\n\`\`\`\``];
    }
    case 'retirar':
      return ['Estado nuevo: obsoleto', input.reemplazada_por ? `Reemplazada por: \`${input.reemplazada_por}\`` : 'Ninguna entrada la reemplaza'];
    case 'reactivar':
      return ['Estado nuevo: vigente'];
    case 'marcar_restringida':
      return [
        `Confidencialidad nueva: ${input.restringida ? 'restringida' : 'interna'}`,
        ...(input.cumplimiento ? [`Banderas de cumplimiento: ${input.cumplimiento.length ? input.cumplimiento.join(', ') : '(ninguna)'}`] : []),
      ];
    default:
      return [];
  }
}

/**
 * Records a change that needs a reviewer (ADR-007): it is written as a PRP note, nothing else changes yet. It keeps the
 * version of the entry it was made against and its content without the verdict, so approving it applies it over the
 * current version when only the verification changed (SC-2026-022).
 */
export function propose(ctx: ServiceContext, actor: Actor, input: ProposeInput) {
  return trackOperation(ctx, actor, 'propose_change', 'write', async () => {
    requireRole(actor, 'contribuidor');
    if (input.tipo_cambio === 'otro') {
      throw new KbError(
        'INVALID_ARGUMENT',
        'Las propuestas «otro» ya no se crean: elija el cambio (cambiar_campos, retirar, reactivar, marcar_restringida u otro de los tipos), que se aplica al aprobarla',
      );
    }
    const creation = input.tipo_cambio === 'crear';
    if (creation && input.id) throw new KbError('INVALID_ARGUMENT', 'Una propuesta de crear no lleva id: la entrada todavía no existe');
    const entry = input.id ? entryOrThrow(ctx, actor, input.id) : undefined;
    if (!entry && !creation) throw new KbError('INVALID_ARGUMENT', 'Este tipo de cambio requiere el id de la entrada');
    if (entry && NOT_PROPOSABLE.has(entry.type) && !hasRole(actor.role, 'admin')) {
      throw new KbError('FORBIDDEN', `Las entradas de tipo ${entry.type} las administra el administrador`);
    }
    const code = entry?.projectCode ?? input.project?.toUpperCase();
    if (!code) throw new KbError('INVALID_ARGUMENT', 'Indique el proyecto');
    projectOrThrow(ctx, actor, code);
    const stored = entry ? await storedNote(ctx, entry) : undefined;
    const version = stored ? contentVersion(stored.raw) : undefined;
    if (version && input.expected_version) assertVersion(version, input.expected_version);
    if (entry && stored) checkChange(ctx, actor, entry, stored.note, input);
    const draft = creation ? draftOf(ctx, actor, code, input) : undefined;
    // What a deletion leaves behind is known now: the reviewer sees it, and the writer may prefer to archive.
    const incoming = input.tipo_cambio === 'eliminar' && entry ? visibleIncoming(ctx, actor, entry.id) : undefined;
    assertSize(ctx, input.contenido_propuesto, 'El contenido propuesto');
    if (scanSecrets(`${input.contenido_propuesto ?? ''}\n${input.motivo}\n${JSON.stringify(input.operaciones ?? [])}`).length) {
      throw new KbError('SECRET_DETECTED', 'La propuesta parece incluir secretos');
    }

    const id = recordId('propuesta', code, now(ctx));
    const title = `Propuesta: ${input.tipo_cambio} ${entry?.title ?? draft?.title ?? ''}`.trim().slice(0, 120);
    const proposed: string[] = [];
    if (input.nuevo_titulo) proposed.push(`Nuevo título: ${input.nuevo_titulo}`);
    if (input.destino_modulo) proposed.push(`Módulo destino: ${input.destino_modulo}`);
    if (incoming?.length) proposed.push(`Enlaces entrantes que quedan rotos: ${codes(incoming)}`);
    if (input.contenido_propuesto) proposed.push(`\`\`\`\`markdown\n${input.contenido_propuesto.trim()}\n\`\`\`\``);
    if (draft) proposed.push(`Tipo: ${draft.tipo}\nTítulo: ${draft.title}`, `\`\`\`\`json\n${JSON.stringify(draft.entry, null, 2)}\n\`\`\`\``);
    proposed.push(...describedChange(input));
    const restriction = input.tipo_cambio === 'marcar_restringida';
    const frontmatter: Frontmatter = {
      // A person's proposal is theirs (from the panel); an agent's is `ia`, as for any entry (ADR-005).
      ...baseFrontmatter(ctx, actor, 'propuesta', id, title, code, originOf(actor, {})),
      estado_propuesta: 'pendiente',
      tipo_cambio: input.tipo_cambio,
      solicitante: userLink(actor),
      ...(entry && stored && version ? { entrada: entry.id, version_base: version, huella_base: fingerprint(stored.note) } : {}),
      ...(input.nuevo_titulo ? { nuevo_titulo: input.nuevo_titulo } : {}),
      ...(input.destino_modulo ? { destino_modulo: input.destino_modulo } : {}),
      ...(input.tipo_cambio === 'retirar' && input.reemplazada_por ? { reemplazo: input.reemplazada_por } : {}),
      ...(restriction ? { confidencialidad_propuesta: input.restringida ? 'restringida' : 'interna' } : {}),
      ...(restriction && input.cumplimiento ? { cumplimiento_propuesto: [...new Set(input.cumplimiento)] } : {}),
      ...(draft ? { tipo_entrada: draft.tipo, origen_propuesto: draft.origin, titulo_propuesto: draft.title } : {}),
    };
    const note: ParsedNote = {
      frontmatter,
      body: buildBody('propuesta', title, { Motivo: input.motivo, 'Cambio propuesto': proposed.join('\n\n') || input.tipo_cambio }),
    };
    const path = `${folderFor({ type: 'propuesta' })}/${fileNameFor('propuesta', id, title)}`;
    assertValid(ctx, path, note);
    const raw = serializeNote(note.frontmatter, note.body);
    const commit = await ctx.mutex.run(() =>
      writeAndCommit(ctx, actor, [{ path, raw }], `kb(proponer): ${id} ${input.tipo_cambio} ${entry?.id ?? ''}`.trim(), 'proponer'),
    );
    const linked = incoming?.length
      ? {
          aviso: `${incoming.length} entrada(s) enlazan a esta: al eliminarla, sus enlaces quedan rotos; archivarla la retira sin romperlos`,
          sugerencia: 'archivar_en_vez_de_eliminar' as const,
        }
      : {};
    return {
      value: { id, ruta: path, estado: 'pendiente', commit, ...(incoming ? { enlaces_entrantes: incoming } : {}), ...linked },
      ids: [id, ...(entry ? [entry.id] : [])],
      commit,
    };
  });
}

/** What approving a proposal writes, and what it leaves behind: the path a moved note took, the links a deletion broke. */
interface Approval {
  writes: VaultWrite[];
  ruta_nueva?: string;
  enlaces_rotos?: string[];
}

/** The operations of a `cambiar_campos` proposal, as its body keeps them; a block edited by hand into something else is refused. */
function proposedOperations(proposal: ParsedNote): FieldOperation[] {
  const block = PROPOSED_JSON.exec(proposal.body);
  let parsed: unknown;
  try {
    parsed = block ? JSON.parse(block[1]!) : undefined;
  } catch {
    parsed = undefined;
  }
  const valid =
    Array.isArray(parsed) &&
    parsed.length > 0 &&
    parsed.every((operation) => operation && typeof operation === 'object' && (operation.op === 'set_field' || operation.op === 'add_relation'));
  if (!valid) throw new KbError('INVALID_ARGUMENT', 'La propuesta no contiene las operaciones de campos');
  return parsed as FieldOperation[];
}

/** The text of a field of a proposal, if it is text. */
function textField(frontmatter: Frontmatter, field: string): string | undefined {
  const value = frontmatter[field];
  return typeof value === 'string' ? value : undefined;
}

/** What a pending proposal asks, read back from its note: what `checkChange` looks at again when it is updated. */
function requestOf(proposal: ParsedNote): ProposeInput {
  const { frontmatter } = proposal;
  const kind = frontmatter['tipo_cambio'] as ChangeKind;
  const restriction = frontmatter['confidencialidad_propuesta'];
  const flags = frontmatter['cumplimiento_propuesto'];
  return {
    tipo_cambio: kind,
    motivo: getSection(proposal.body, 'Motivo')?.trim() ?? '',
    nuevo_titulo: textField(frontmatter, 'nuevo_titulo'),
    destino_modulo: textField(frontmatter, 'destino_modulo'),
    contenido_propuesto: PROPOSED_BLOCK.exec(proposal.body)?.[1],
    reemplazada_por: textField(frontmatter, 'reemplazo'),
    ...(kind === 'cambiar_campos' ? { operaciones: proposedOperations(proposal) } : {}),
    ...(restriction === 'restringida' || restriction === 'interna' ? { restringida: restriction === 'restringida' } : {}),
    ...(Array.isArray(flags) ? { cumplimiento: flags.map(String) } : {}),
  };
}

/** The reason of a proposal, as its note keeps it: what an approved change of state goes with, as in update_entry. */
function reasonOf(proposal: ParsedNote): string | undefined {
  return getSection(proposal.body, 'Motivo')?.trim() || undefined;
}

/**
 * What adding or taking off the link to `retiredId` in `reemplaza` writes on the entry `replacementId`. Only the relation
 * changes: who edited the entry stays as it was, since a link to what it replaces is not content its author wrote, and the
 * reviewer who approved the retirement is still free to verify it (SC-2026-019). Nothing, if the link already is as asked.
 */
async function replacementLink(ctx: ServiceContext, actor: Actor, replacementId: string, retiredId: string, add: boolean): Promise<VaultWrite | undefined> {
  const replacement = entryOrThrow(ctx, actor, replacementId);
  const { raw, note } = await storedNote(ctx, replacement);
  const current = Array.isArray(note.frontmatter['reemplaza']) ? (note.frontmatter['reemplaza'] as string[]) : [];
  const linked = (value: string) => ctx.deps.index.resolveLink(linkTarget(value) ?? '') === retiredId;
  const already = current.some(linked);
  if (add === already) return undefined;
  const links = add ? [...current, linkTo(ctx, actor, retiredId)] : current.filter((value) => !linked(value));
  const next: ParsedNote = { frontmatter: structuredClone(note.frontmatter), body: note.body };
  if (links.length) next.frontmatter['reemplaza'] = links;
  else delete next.frontmatter['reemplaza'];
  assertValid(ctx, replacement.path, next);
  return { path: replacement.path, raw: serializeNote(next.frontmatter, next.body), before: raw };
}

/**
 * What approving a proposal writes on the entry it targets, over its current version: the same one the proposal saw, or
 * one where only its verification changed. The change goes through the rules of an edit (`settleUpdate`): an entry that
 * claims something new goes back to the queue; one that was only moved, retired or restricted does not (ADR-020).
 */
async function approvedChanges(ctx: ServiceContext, actor: Actor, proposal: ParsedNote, targetId: string, kind: ChangeKind): Promise<Approval> {
  const target = entryOrThrow(ctx, actor, targetId);
  const { raw: targetRaw, note: current } = await storedNote(ctx, target);
  await assertStillApplies(ctx, proposal, target, targetRaw, current);

  if (kind === 'eliminar') {
    // What was added to it after the proposal still counts (SC-2026-027).
    assertEmptyContainer(ctx, target);
    const removals: VaultWrite[] = [{ path: target.path, before: targetRaw }];
    // A document's attachment goes with its note; the history keeps both.
    if (target.type === 'documento') {
      const attachmentPath = documentFilePath(target);
      const attachment = await ctx.deps.repo.readBytes(attachmentPath);
      if (attachment) removals.push({ path: attachmentPath, before: attachment });
    }
    // The reviewer decided with the links in view; what they leave broken is recorded, not refused.
    return { writes: removals, enlaces_rotos: visibleIncoming(ctx, actor, target.id) };
  }

  let next: ParsedNote = { frontmatter: structuredClone(current.frontmatter), body: current.body };
  let path = target.path;
  let setFields: ReadonlySet<string> = new Set();
  const extra: VaultWrite[] = [];
  if (kind === 'reemplazar_cuerpo') {
    const block = PROPOSED_BLOCK.exec(proposal.body);
    if (!block) throw new KbError('INVALID_ARGUMENT', 'La propuesta no contiene el bloque de contenido');
    next.body = `${block[1]!.trim()}\n`;
  } else if (kind === 'renombrar') {
    // The file keeps its name (it starts with the ID); the old title stays as an alias so links and searches still find it.
    const newTitle = String(proposal.frontmatter['nuevo_titulo']);
    next.frontmatter['titulo'] = newTitle;
    next.frontmatter['aliases'] = [...new Set([newTitle, ...((current.frontmatter['aliases'] as string[]) ?? [])])];
  } else if (kind === 'archivar') {
    // Retired, not gone: it leaves the default reads and stays in the vault, the panel and the history.
    next.frontmatter['estado'] = 'archivado';
  } else if (kind === 'mover') {
    const destination = moveDestination(ctx, actor, target, String(proposal.frontmatter['destino_modulo']));
    next.frontmatter['modulo'] = linkTo(ctx, actor, destination.module.id, ['modulo']);
    path = destination.path;
  } else if (kind === 'cambiar_campos') {
    const operations = proposedOperations(proposal);
    assertEditable(actor, target);
    next = applyOperations(ctx, actor, current, operations);
    setFields = fieldsSetBy(operations);
  } else if (kind === 'retirar') {
    // Obsolete: out of the searches and the lists; a read of it by ID says which one replaces it, and that one says what it replaces.
    next.frontmatter['estado'] = 'obsoleto';
    const replacementId = textField(proposal.frontmatter, 'reemplazo');
    if (replacementId) {
      const replacement = replacementOf(ctx, actor, target, replacementId);
      next.frontmatter['reemplazada_por'] = linkTo(ctx, actor, replacement.id);
      const link = await replacementLink(ctx, actor, replacement.id, target.id, true);
      if (link) extra.push(link);
    }
  } else if (kind === 'reactivar' && target.type === 'proyecto') {
    // A retired project back to active (SC-2026-064): its closing note stays in its history.
    next.frontmatter['estado_proyecto'] = 'activo';
    delete next.frontmatter['cierre'];
  } else if (kind === 'reactivar') {
    // Back to the current reading: what replaced it no longer does, and stops saying so.
    next.frontmatter['estado'] = 'vigente';
    const replacementId = ctx.deps.index.resolveLink(linkTarget(current.frontmatter['reemplazada_por']) ?? '');
    delete next.frontmatter['reemplazada_por'];
    if (replacementId && ctx.deps.index.get(replacementId)) {
      const link = await replacementLink(ctx, actor, replacementId, target.id, false);
      if (link) extra.push(link);
    }
  } else if (kind === 'marcar_restringida') {
    const flags = proposal.frontmatter['cumplimiento_propuesto'];
    next.frontmatter = withRestriction(
      next.frontmatter,
      proposal.frontmatter['confidencialidad_propuesta'] === 'restringida',
      Array.isArray(flags) ? flags.map(String) : undefined,
    );
  }
  settleUpdate(ctx, actor, path, current, next, setFields, reasonOf(proposal));
  const raw = serializeNote(next.frontmatter, next.body);
  if (path === target.path) return { writes: [{ path, raw, before: targetRaw }, ...extra] };

  // The note changes folder: the old file goes, the new one comes, in one commit; a document's attachment travels with it.
  await assertPathFree(ctx, path);
  const writes: VaultWrite[] = [
    { path: target.path, before: targetRaw },
    { path, raw },
  ];
  if (target.type === 'documento') {
    const attachmentPath = documentFilePath(target);
    const attachment = await ctx.deps.repo.readBytes(attachmentPath);
    if (attachment) {
      const movedAttachment = documentFilePath({ path, frontmatter: next.frontmatter });
      if ((await ctx.deps.repo.readBytes(movedAttachment)) !== undefined) {
        throw new KbError('POSSIBLE_DUPLICATE', `La ruta ${movedAttachment} ya está ocupada por otro archivo`, undefined, 'avisar_administrador');
      }
      writes.push({ path: attachmentPath, before: attachment }, { path: movedAttachment, raw: attachment });
    }
  }
  return { writes, ruta_nueva: path };
}

/** The entry a `crear` proposal asks for, as its body keeps it; a block edited by hand into something else is refused. */
function proposedEntry(proposal: ParsedNote): NewEntryInput {
  const block = PROPOSED_JSON.exec(proposal.body);
  let parsed: unknown;
  try {
    parsed = block ? JSON.parse(block[1]!) : undefined;
  } catch {
    parsed = undefined;
  }
  const entry = parsed as Partial<NewEntryInput> | undefined;
  const known = (AGENT_CREATABLE_TYPES as readonly string[]).includes(String(entry?.tipo));
  if (!entry || typeof entry !== 'object' || typeof entry.titulo !== 'string' || !known) {
    throw new KbError('INVALID_ARGUMENT', 'La propuesta no contiene la entrada a crear');
  }
  return entry as NewEntryInput;
}

/**
 * What approving a `crear` proposal writes: the entry, composed again today by the reviewer and credited
 * to whoever asked for it (a record ID carries the date of the approval). Its path must still be free.
 */
async function approvedCreation(ctx: ServiceContext, actor: Actor, proposal: ParsedNote): Promise<{ id: string; writes: VaultWrite[] }> {
  const entry = proposedEntry(proposal);
  const code = projectCodeFromId(linkTarget(proposal.frontmatter['proyecto']) ?? '');
  const requester = linkTarget(proposal.frontmatter['solicitante'])?.replace(/^USR-/, '');
  if (!code || !requester) throw new KbError('INVALID_ARGUMENT', 'La propuesta no dice el proyecto o el solicitante');
  const origin = proposal.frontmatter['origen_propuesto'] === 'ia' ? 'ia' : 'humano';
  const composed = composeEntry(ctx, actor, { ...entry, project: code }, origin, { user: requester });
  await assertPathFree(ctx, composed.path);
  return { id: composed.id, writes: [{ path: composed.path, raw: serializeNote(composed.note.frontmatter, composed.note.body) }] };
}

/**
 * Which delicate change a proposal is, if it is one (SC-2026-063): deleting, or lifting a protection of its entry, which
 * is leaving it internal or taking away a compliance flag it has on (security review, SEC-1).
 */
function delicacyOf(proposal: Pick<ParsedNote, 'frontmatter'>, target: Pick<ParsedNote, 'frontmatter'> | undefined): DelicateChange | undefined {
  const kind = proposal.frontmatter['tipo_cambio'];
  if (kind === 'eliminar') return 'eliminar';
  if (kind !== 'marcar_restringida') return undefined;
  if (proposal.frontmatter['confidencialidad_propuesta'] === 'interna') return 'quitar_restriccion';
  const kept = proposal.frontmatter['cumplimiento_propuesto'];
  const dropsFlag = Array.isArray(kept) && COMPLIANCE_FLAGS.some((flag) => target?.frontmatter[flag] === true && !kept.includes(flag));
  return dropsFlag ? 'quitar_restriccion' : undefined;
}

/** Whether a proposal needs two approvals of two people: its change is among `propuestas.delicadas` of the configuration. */
export function isDelicate(ctx: ServiceContext, proposal: Pick<ParsedNote, 'frontmatter'>, target?: Pick<ParsedNote, 'frontmatter'>): boolean {
  const entry = target ?? ctx.deps.index.get(String(proposal.frontmatter['entrada'] ?? ''));
  const delicacy = delicacyOf(proposal, entry);
  return delicacy !== undefined && ctx.deps.config.propuestas.delicadas.includes(delicacy);
}

/**
 * What an approval approves (security review, SEC-3): the entry as it is, without what nobody reviews, and what the
 * proposal asks of it. An approval of something else (the entry changed, or the proposal was edited) does not count.
 */
function approvalKey(proposal: Pick<ParsedNote, 'frontmatter'>, target: ParsedNote): string {
  const asked = ['tipo_cambio', 'entrada', 'confidencialidad_propuesta', 'cumplimiento_propuesto', 'reemplazo', 'titulo_propuesto', 'destino_modulo'].map(
    (field) => proposal.frontmatter[field] ?? null,
  );
  return createHash('sha256')
    .update(`${fingerprint(target)}\n${JSON.stringify(asked)}`)
    .digest('hex');
}

/** An approval of a delicate change: who, when, and the fingerprint of the entry it approved. */
interface DelicateApproval {
  por: string;
  fecha: string;
  huella?: string;
}

function approvalsOf(proposal: Pick<ParsedNote, 'frontmatter'>): DelicateApproval[] {
  const list = proposal.frontmatter['aprobaciones'];
  if (!Array.isArray(list)) return [];
  return list.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const { por, fecha, huella } = item as Record<string, unknown>;
    return typeof por === 'string' && typeof fecha === 'string' ? [{ por, fecha, ...(typeof huella === 'string' ? { huella } : {}) }] : [];
  });
}

/** The approvals that count now: of the entry as it is and of what the proposal asks now (SEC-3, SEC-5). */
function validApprovals(ctx: ServiceContext, proposal: Pick<ParsedNote, 'frontmatter'>, target?: ParsedNote): DelicateApproval[] {
  const entry = target ?? ctx.deps.index.get(String(proposal.frontmatter['entrada'] ?? ''));
  if (!entry) return [];
  const key = approvalKey(proposal, { frontmatter: entry.frontmatter, body: entry.body });
  return approvalsOf(proposal).filter((one) => one.huella === key);
}

/** The approvals as the panel shows them: who (without `USR-`) and when; a pending one, only those that still count. */
function shownApprovals(ctx: ServiceContext, proposal: Pick<ParsedNote, 'frontmatter'>): Array<{ por: string; fecha: string }> {
  const list = proposal.frontmatter['estado_propuesta'] === 'pendiente' ? validApprovals(ctx, proposal) : approvalsOf(proposal);
  return list.map((approval) => ({ por: linkTarget(approval.por)?.replace(/^USR-/, '') ?? approval.por, fecha: approval.fecha }));
}

/** A pending proposal the actor can see, as the index has it. */
function pendingProposal(ctx: ServiceContext, actor: Actor, id: string): Entry {
  const proposal = entryOrThrow(ctx, actor, id);
  if (proposal.type !== 'propuesta') throw new KbError('INVALID_ARGUMENT', `${id} no es una propuesta`);
  if (proposal.frontmatter['estado_propuesta'] !== 'pendiente') throw new KbError('INVALID_ARGUMENT', 'La propuesta ya fue resuelta');
  return proposal;
}

/** Whether the proposal is the actor's. */
function isOwn(proposal: Pick<Entry, 'frontmatter'>, actor: Actor): boolean {
  return linkTarget(proposal.frontmatter['solicitante']) === `USR-${actor.user}`;
}

/**
 * Approves or rejects a pending proposal; approving applies it in the same commit. Never by its own author, never by an
 * agent. A proposal `otro` of before changes no note: approving it records the decision.
 */
export function review(ctx: ServiceContext, actor: Actor, input: ReviewInput) {
  return trackOperation(ctx, actor, 'review_proposal', 'write', async () => {
    requireRole(actor, 'revisor');
    requirePerson(actor);
    const proposal = pendingProposal(ctx, actor, input.id);
    if (isOwn(proposal, actor)) throw new KbError('FORBIDDEN', 'Una propuesta no la puede revisar quien la hizo');
    const approve = input.decision === 'aprobar';
    let confirmed = false;
    const result = await ctx.mutex.run(async (): Promise<ReviewResult> => {
      const proposalRaw = await ctx.deps.repo.read(proposal.path);
      if (proposalRaw === undefined) throw new KbError('NOT_FOUND', `La propuesta ${proposal.id} ya no existe`);
      const proposalNote = parseStoredNote(proposal.id, proposalRaw);
      // Someone may have resolved it while this waited for the lock (security review, SEC-2).
      if (proposalNote.frontmatter['estado_propuesta'] !== 'pendiente') throw new KbError('INVALID_ARGUMENT', 'La propuesta ya fue resuelta');
      const kind = proposalNote.frontmatter['tipo_cambio'] as ChangeKind;
      const targetId = proposalNote.frontmatter['entrada'];
      let entryId = typeof targetId === 'string' ? targetId : undefined;
      let approval: Approval = { writes: [] };
      // A delicate change takes two approvals of two people (SC-2026-063): the first applies nothing.
      let approvals = 0;
      const delicateTarget = approve && entryId ? ctx.deps.index.get(entryId) : undefined;
      if (approve && entryId && delicateTarget && isDelicate(ctx, proposalNote, delicateTarget)) {
        const target = entryOrThrow(ctx, actor, entryId);
        const { note } = await storedNote(ctx, target);
        const huella = approvalKey(proposalNote, note);
        // An approval of other content, or of another request, is no approval: it was of something else.
        const valid = validApprovals(ctx, proposalNote, note);
        const me = userLink(actor);
        if (valid.some((one) => linkTarget(one.por) === linkTarget(me))) {
          throw new KbError('FORBIDDEN', 'Usted ya aprobó esta propuesta: la segunda aprobación la da otra persona, que no la hizo ni la aprobó');
        }
        if (!valid.length) {
          // It must apply now, as it would with the second: the same checks, nothing written but the approval.
          await approvedChanges(ctx, actor, proposalNote, entryId, kind);
          proposalNote.frontmatter['aprobaciones'] = [{ por: me, fecha: today(ctx), huella }];
          touch(ctx, actor, proposalNote.frontmatter);
          proposalNote.body = replaceSection(
            proposalNote.body,
            'Aprobaciones',
            [`**Aprobada 1 de 2** por ${me} el ${today(ctx)}.`, input.comentario].join('\n\n'),
          );
          const files = [{ path: proposal.path, raw: serializeNote(proposalNote.frontmatter, proposalNote.body), before: proposalRaw }];
          const commit = await writeAndCommit(ctx, actor, files, `kb(revisar): ${proposal.id} aprobada 1 de 2`, 'aprobar-1-de-2', {
            'KB-Aprobado-por': actor.user,
          });
          return { commit, estado: 'pendiente', entrada: entryId, aprobaciones: 1, falta: 1 };
        }
        // The second applies it: with the session confirmed with the second factor, as an operation of high risk.
        confirmed = requireConfirmation(ctx, actor);
        proposalNote.frontmatter['aprobaciones'] = [...valid, { por: me, fecha: today(ctx), huella }];
        approvals = 2;
      }
      if (approve && kind === 'crear') {
        // The entry is born now: the proposal records which one, as a deletion records which one went.
        const creation = await approvedCreation(ctx, actor, proposalNote);
        entryId = creation.id;
        approval = { writes: creation.writes };
        proposalNote.frontmatter['entrada'] = creation.id;
      } else if (approve && entryId && kind !== 'otro') {
        approval = await approvedChanges(ctx, actor, proposalNote, entryId, kind);
      }

      const estado = approve ? 'aprobada' : 'rechazada';
      proposalNote.frontmatter['estado_propuesta'] = estado;
      proposalNote.frontmatter['revisado_por'] = userLink(actor);
      proposalNote.frontmatter['fecha_revision'] = today(ctx);
      touch(ctx, actor, proposalNote.frontmatter);
      const broken = approval.enlaces_rotos ?? [];
      proposalNote.body = replaceSection(
        proposalNote.body,
        'Resolución',
        [
          `**${approve ? 'Aprobada' : 'Rechazada'}** por ${userLink(actor)} el ${today(ctx)}.`,
          input.comentario,
          ...(broken.length ? [`Enlaces que quedaron rotos: ${codes(broken)}.`] : []),
        ].join('\n\n'),
      );
      const changed = [...approval.writes, { path: proposal.path, raw: serializeNote(proposalNote.frontmatter, proposalNote.body), before: proposalRaw }];

      const commit = await writeAndCommit(ctx, actor, changed, `kb(revisar): ${proposal.id} ${estado}`, approve ? `aprobar-${kind}` : 'rechazar', {
        'KB-Aprobado-por': actor.user,
      });
      return {
        commit,
        estado,
        entrada: entryId,
        ...(approval.ruta_nueva ? { ruta_nueva: approval.ruta_nueva } : {}),
        ...(broken.length ? { enlaces_rotos: broken } : {}),
        ...(approvals ? { aprobaciones: approvals, falta: 0 } : {}),
      };
    });
    return {
      value: { id: proposal.id, ...result },
      ids: [proposal.id, ...(result.entrada ? [result.entrada] : [])],
      commit: result.commit,
      ...(confirmed ? { confirmed } : {}),
    };
  });
}

/** What reviewing a proposal answers: its state and, of a delicate change, how many approvals it has and how many it lacks. */
interface ReviewResult {
  commit: string;
  estado: string;
  entrada: string | undefined;
  ruta_nueva?: string;
  enlaces_rotos?: string[];
  aprobaciones?: number;
  falta?: number;
}

export interface RefreshInput {
  id: string;
}

/**
 * Makes a pending proposal again over the current version of its entry (SC-2026-022): its checks run again on what the entry
 * is now, and it keeps that version, so the reviewer decides on the comparison with the current content instead of
 * rejecting it. A reviewer or its author, from the panel.
 */
export function refreshProposal(ctx: ServiceContext, actor: Actor, input: RefreshInput) {
  return trackOperation(ctx, actor, 'actualizar_propuesta', 'write', async () => {
    requireRole(actor, 'contribuidor');
    requirePerson(actor);
    const proposal = pendingProposal(ctx, actor, input.id);
    if (!isOwn(proposal, actor)) requireRole(actor, 'revisor');
    const targetId = proposal.frontmatter['entrada'];
    const kind = proposal.frontmatter['tipo_cambio'];
    if (typeof targetId !== 'string' || kind === 'crear' || kind === 'otro') {
      throw new KbError('INVALID_ARGUMENT', 'Esta propuesta no cambia una entrada que exista: no hay versión que actualizar');
    }
    const result = await ctx.mutex.run(async () => {
      const proposalRaw = await ctx.deps.repo.read(proposal.path);
      if (proposalRaw === undefined) throw new KbError('NOT_FOUND', `La propuesta ${proposal.id} ya no existe`);
      const proposalNote = parseStoredNote(proposal.id, proposalRaw);
      const target = entryOrThrow(ctx, actor, targetId);
      const { raw, note } = await storedNote(ctx, target);
      const version = contentVersion(raw);
      if (version === proposalNote.frontmatter['version_base']) return { version_base: version, commit: undefined, sin_cambios: true };
      checkChange(ctx, actor, target, note, requestOf(proposalNote));
      proposalNote.frontmatter['version_base'] = version;
      proposalNote.frontmatter['huella_base'] = fingerprint(note);
      // What was approved was the entry as it was: a delicate change is approved again, twice (SC-2026-063).
      delete proposalNote.frontmatter['aprobaciones'];
      touch(ctx, actor, proposalNote.frontmatter);
      const files = [{ path: proposal.path, raw: serializeNote(proposalNote.frontmatter, proposalNote.body), before: proposalRaw }];
      const commit = await writeAndCommit(ctx, actor, files, `kb(proponer): ${proposal.id} sobre la versión actual de ${target.id}`, 'actualizar-propuesta');
      return { version_base: version, commit, sin_cambios: false };
    });
    return { value: { id: proposal.id, entrada: targetId, ...result }, ids: [proposal.id, targetId], commit: result.commit };
  });
}

/** Whether a pending proposal still applies to its entry, and, if not, what changed since (SC-2026-022). */
export interface Standing {
  al_dia: boolean;
  version_actual: string;
  diferencia?: Difference | null;
}

/** A proposal as get_entry reads it, with `vigencia` while it waits. */
export interface ProposalRead {
  frontmatter: Frontmatter;
  vigencia?: Standing;
  [field: string]: unknown;
}

/** A proposal as the panel shows it: the note and, while it waits, whether approving it would apply over the current entry. */
export async function getProposal(ctx: ServiceContext, actor: Actor, input: { id: string; limit?: number }): Promise<ProposalRead> {
  const entryRead: ProposalRead = await getEntry(ctx, actor, { id: input.id, limit: input.limit });
  const proposal = ctx.deps.index.get(input.id);
  // Whether it takes two approvals, and who approved (SC-2026-063).
  const read: ProposalRead =
    proposal?.type === 'propuesta' ? { ...entryRead, delicada: isDelicate(ctx, proposal), aprobaciones: shownApprovals(ctx, proposal) } : entryRead;
  const targetId = proposal?.frontmatter['entrada'];
  const kind = proposal?.frontmatter['tipo_cambio'];
  const waits = proposal?.type === 'propuesta' && proposal.frontmatter['estado_propuesta'] === 'pendiente';
  if (!proposal || !waits || typeof targetId !== 'string' || kind === 'crear' || kind === 'otro') return read;
  const target = ctx.deps.index.get(targetId);
  if (!target || (target.projectCode !== undefined && !canAccessProject(actor, target.projectCode))) return read;
  const stored = await storedNote(ctx, target).catch(() => undefined);
  if (!stored) return read;
  const proposalNote = { frontmatter: proposal.frontmatter, body: proposal.body };
  const version = contentVersion(stored.raw);
  const vigencia: Standing = stillApplies(proposalNote, stored.raw, stored.note)
    ? { al_dia: true, version_actual: version }
    : { al_dia: false, version_actual: version, diferencia: await differenceSince(ctx, target, String(proposal.frontmatter['version_base']), stored.note) };
  return { ...read, vigencia };
}

export type ProposalState = 'pendiente' | 'aprobada' | 'rechazada';

export interface ProposalQuery {
  estado?: ProposalState;
  project?: string;
  /** Only the proposals on this entry. */
  entrada?: string;
  limit: number;
  cursor?: string;
}

/** The pending proposals the actor can see, by the entry each one changes: what the queue and the entry page warn about. */
export function pendingProposalsByEntry(ctx: ServiceContext, actor: Pick<Actor, 'projects'>): Map<string, string[]> {
  const byEntry = new Map<string, string[]>();
  for (const proposal of ctx.deps.index.list({ projects: actor.projects, types: ['propuesta'] }).sort(byId)) {
    const entry = proposal.frontmatter['entrada'];
    if (proposal.frontmatter['estado_propuesta'] !== 'pendiente' || typeof entry !== 'string') continue;
    byEntry.set(entry, [...(byEntry.get(entry) ?? []), proposal.id]);
  }
  return byEntry;
}

/** How many of its own proposals «Mi cuenta» shows: the latest. */
const OWN_PROPOSALS = 100;

/**
 * What the actor proposed, the latest changed first, with how each was resolved (SC-2026-026): «Mis propuestas» in
 * «Mi cuenta», for every role, within its projects.
 */
export function ownProposals(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'ver_mis_propuestas', 'read', async () => {
    const mine = ctx.deps.index
      .list({ projects: actor.projects, types: ['propuesta'] })
      .filter((proposal) => isOwn(proposal, actor))
      .sort((a, b) => (b.updated ?? '').localeCompare(a.updated ?? '') || b.id.localeCompare(a.id));
    const propuestas = mine.slice(0, OWN_PROPOSALS).map((proposal) => ({
      ...proposalSummary(proposal),
      fecha_revision: proposal.frontmatter['fecha_revision'] ?? null,
      // A pending one has only the template's marker there.
      resolucion: proposal.frontmatter['estado_propuesta'] === 'pendiente' ? null : getSection(proposal.body, 'Resolución')?.trim() || null,
    }));
    return { value: { total: mine.length, propuestas } };
  });
}

/** The proposals the actor can see, by ID (project, then date), optionally only those in one state or on one entry, with how far their entry is verified. */
export function listProposals(ctx: ServiceContext, actor: Actor, input: ProposalQuery) {
  return trackOperation(ctx, actor, 'listar_propuestas', 'read', async () => {
    const project = input.project?.toUpperCase();
    requireProject(actor, project);
    const proposals = ctx.deps.index
      .list({ projects: actor.projects, project, types: ['propuesta'] })
      .filter((entry) => !input.estado || entry.frontmatter['estado_propuesta'] === input.estado)
      .filter((entry) => !input.entrada || entry.frontmatter['entrada'] === input.entrada)
      .sort(byId);
    const { page, next_cursor } = paginate(proposals, input.cursor, input.limit);
    const verificationOf = (entry: Entry) => {
      const target = ctx.deps.index.get(String(entry.frontmatter['entrada'] ?? ''));
      return target ? { verificacion_entrada: target.frontmatter['verificacion'] } : {};
    };
    // How long a pending one has been waiting, since it was made (SC-2026-050): a proposal redone keeps its wait.
    const at = now(ctx);
    const waitOf = (entry: Entry) => (entry.frontmatter['estado_propuesta'] === 'pendiente' ? { dias_en_espera: daysSinceDay(createdDay(entry), at) } : {});
    // Who answers for a pending one and until when (SC-2026-052).
    const assigned = await assignments(ctx);
    const day = today(ctx);
    const assignmentOf = (entry: Entry) => (entry.frontmatter['estado_propuesta'] === 'pendiente' ? assignmentView(assigned[entry.id], day) : {});
    // A delicate change and how many approvals it has (SC-2026-063).
    const approvalOf = (entry: Entry) => (isDelicate(ctx, entry) ? { delicada: true, aprobaciones: shownApprovals(ctx, entry).length } : {});
    const propuestas = page.map((entry) => ({
      ...proposalSummary(entry),
      ...verificationOf(entry),
      ...waitOf(entry),
      ...assignmentOf(entry),
      ...approvalOf(entry),
    }));
    return { value: { total: proposals.length, propuestas, next_cursor } };
  });
}
