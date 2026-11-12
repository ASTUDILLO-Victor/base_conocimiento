import { canAccessProject, hasRole, type Actor } from '../access/roles.ts';
import { documentFilePath } from '../knowledge/documents.ts';
import { projectCodeFromId, recordId } from '../knowledge/ids.ts';
import { linkTarget, replaceSection, serializeNote, type ParsedNote } from '../knowledge/note.ts';
import { scanSecrets } from '../knowledge/secrets.ts';
import { classifyChange } from '../knowledge/sensitivity.ts';
import { buildBody } from '../knowledge/templates.ts';
import { AGENT_CREATABLE_TYPES, type ChangeKind, type Entry, type EntryType, type Frontmatter } from '../knowledge/types.ts';
import { needsReverification, resetVerification } from '../knowledge/verification.ts';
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
import { assertPathFree, composeEntry, originOf, type CreateInput } from './entries.ts';
import { KbError } from './errors.ts';
import { byId, paginate, proposalSummary } from './summaries.ts';
import { trackOperation } from './tracking.ts';

export type { ChangeKind } from '../knowledge/types.ts';

/** The entry a `crear` proposal asks for: what a creation takes, minus the project, which the proposal names. */
export type NewEntryInput = Omit<CreateInput, 'project'>;

export interface ProposeInput {
  id?: string;
  project?: string;
  tipo_cambio: ChangeKind;
  expected_version?: string;
  contenido_propuesto?: string;
  nuevo_titulo?: string;
  destino_modulo?: string;
  nueva_entrada?: NewEntryInput;
  motivo: string;
}

export interface ReviewInput {
  id: string;
  decision: 'aprobar' | 'rechazar';
  comentario: string;
}

/** Only the administrator may propose changes on these; a document may be proposed for deletion by anyone. */
const NOT_PROPOSABLE: ReadonlySet<EntryType> = new Set(['proyecto', 'indice', 'usuario', 'propuesta']);
/** The proposed body travels in a four-backtick fence, so it may hold ``` blocks of its own. */
const PROPOSED_BLOCK = /````markdown\n([\s\S]*?)\n````/;
/** The entry a `crear` proposal asks for travels as JSON in a four-backtick fence; `web/core/proposals.js` reads the same block. */
const PROPOSED_ENTRY = /````json\n([\s\S]*?)\n````/;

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

/** Records a change that needs a reviewer (ADR-007): it is written as a PRP note, nothing else changes yet. */
export function propose(ctx: ServiceContext, actor: Actor, input: ProposeInput) {
  return trackOperation(ctx, actor, 'propose_change', 'write', async () => {
    requireRole(actor, 'contribuidor');
    const creation = input.tipo_cambio === 'crear';
    if (creation && input.id) throw new KbError('INVALID_ARGUMENT', 'Una propuesta de crear no lleva id: la entrada todavía no existe');
    const entry = input.id ? entryOrThrow(ctx, actor, input.id) : undefined;
    if (!entry && !creation && input.tipo_cambio !== 'otro') throw new KbError('INVALID_ARGUMENT', 'Este tipo de cambio requiere el id de la entrada');
    if (entry && NOT_PROPOSABLE.has(entry.type) && !hasRole(actor.role, 'admin')) {
      throw new KbError('FORBIDDEN', `Las entradas de tipo ${entry.type} las administra el administrador`);
    }
    const code = entry?.projectCode ?? input.project?.toUpperCase();
    if (!code) throw new KbError('INVALID_ARGUMENT', 'Indique el proyecto');
    projectOrThrow(ctx, actor, code);
    if (entry && input.expected_version) assertVersion(entry.version, input.expected_version);
    if (input.tipo_cambio === 'reemplazar_cuerpo' && !input.contenido_propuesto) throw new KbError('INVALID_ARGUMENT', 'Falta contenido_propuesto');
    if (input.tipo_cambio === 'renombrar' && !input.nuevo_titulo) throw new KbError('INVALID_ARGUMENT', 'Falta nuevo_titulo');
    if (input.tipo_cambio === 'archivar' && entry?.frontmatter['estado'] === 'archivado') throw new KbError('INVALID_ARGUMENT', 'La entrada ya está archivada');
    if (input.tipo_cambio === 'mover' && entry) {
      if (!input.destino_modulo) throw new KbError('INVALID_ARGUMENT', 'Falta destino_modulo');
      moveDestination(ctx, actor, entry, input.destino_modulo);
    }
    const draft = creation ? draftOf(ctx, actor, code, input) : undefined;
    // What a deletion leaves behind is known now: the reviewer sees it, and the writer may prefer to archive.
    const incoming = input.tipo_cambio === 'eliminar' && entry ? visibleIncoming(ctx, actor, entry.id) : undefined;
    assertSize(ctx, input.contenido_propuesto, 'El contenido propuesto');
    if (scanSecrets(`${input.contenido_propuesto ?? ''}\n${input.motivo}`).length) {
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
    const frontmatter: Frontmatter = {
      // A person's proposal is theirs (from the panel); an agent's is `ia`, as for any entry (ADR-005).
      ...baseFrontmatter(ctx, actor, 'propuesta', id, title, code, originOf(actor, {})),
      estado_propuesta: 'pendiente',
      tipo_cambio: input.tipo_cambio,
      solicitante: userLink(actor),
      ...(entry ? { entrada: entry.id, version_base: input.expected_version ?? entry.version } : {}),
      ...(input.nuevo_titulo ? { nuevo_titulo: input.nuevo_titulo } : {}),
      ...(input.destino_modulo ? { destino_modulo: input.destino_modulo } : {}),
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

/**
 * What approving a proposal writes on the entry it targets. The entry must still be at the version the
 * proposal was made against; otherwise the reviewer would approve something nobody saw.
 */
async function approvedChanges(ctx: ServiceContext, actor: Actor, proposal: ParsedNote, targetId: string, kind: ChangeKind): Promise<Approval> {
  const target = entryOrThrow(ctx, actor, targetId);
  const targetRaw = await ctx.deps.repo.read(target.path);
  if (targetRaw === undefined) throw new KbError('NOT_FOUND', `La entrada ${targetId} ya no existe`);
  assertVersion(
    contentVersion(targetRaw),
    String(proposal.frontmatter['version_base']),
    'La entrada cambió desde que se hizo la propuesta',
    'rechazar_y_proponer',
  );

  if (kind === 'eliminar') {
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

  const current = parseStoredNote(target.id, targetRaw);
  const next: ParsedNote = { frontmatter: structuredClone(current.frontmatter), body: current.body };
  let path = target.path;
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
  }
  // A new body or title is content the entry's reviewer did not check; archiving or moving it is not (ADR-020).
  if (needsReverification(current, next)) resetVerification(next.frontmatter);
  touch(ctx, actor, next.frontmatter);
  assertValid(ctx, path, next);
  const raw = serializeNote(next.frontmatter, next.body);
  if (path === target.path) return { writes: [{ path, raw, before: targetRaw }] };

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
  const block = PROPOSED_ENTRY.exec(proposal.body);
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

/** Approves or rejects a pending proposal; approving applies it in the same commit. Never by its own author, never by an agent. */
export function review(ctx: ServiceContext, actor: Actor, input: ReviewInput) {
  return trackOperation(ctx, actor, 'review_proposal', 'write', async () => {
    requireRole(actor, 'revisor');
    requirePerson(actor);
    const proposal = entryOrThrow(ctx, actor, input.id);
    if (proposal.type !== 'propuesta') throw new KbError('INVALID_ARGUMENT', `${input.id} no es una propuesta`);
    if (proposal.frontmatter['estado_propuesta'] !== 'pendiente') throw new KbError('INVALID_ARGUMENT', 'La propuesta ya fue resuelta');
    if (linkTarget(proposal.frontmatter['solicitante']) === `USR-${actor.user}`) {
      throw new KbError('FORBIDDEN', 'Una propuesta no la puede revisar quien la hizo');
    }
    const approve = input.decision === 'aprobar';
    const result = await ctx.mutex.run(async () => {
      const proposalRaw = await ctx.deps.repo.read(proposal.path);
      if (proposalRaw === undefined) throw new KbError('NOT_FOUND', `La propuesta ${proposal.id} ya no existe`);
      const proposalNote = parseStoredNote(proposal.id, proposalRaw);
      const kind = proposalNote.frontmatter['tipo_cambio'] as ChangeKind;
      const targetId = proposalNote.frontmatter['entrada'];
      let entryId = typeof targetId === 'string' ? targetId : undefined;
      let approval: Approval = { writes: [] };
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
      };
    });
    return {
      value: { id: proposal.id, ...result },
      ids: [proposal.id, ...(result.entrada ? [result.entrada] : [])],
      commit: result.commit,
    };
  });
}

export type ProposalState = 'pendiente' | 'aprobada' | 'rechazada';

export interface ProposalQuery {
  estado?: ProposalState;
  project?: string;
  limit: number;
  cursor?: string;
}

/** The proposals the actor can see, by ID (project, then date), optionally only those in one state. */
export function listProposals(ctx: ServiceContext, actor: Actor, input: ProposalQuery) {
  return trackOperation(ctx, actor, 'listar_propuestas', 'read', async () => {
    const project = input.project?.toUpperCase();
    requireProject(actor, project);
    const proposals = ctx.deps.index
      .list({ projects: actor.projects, project, types: ['propuesta'] })
      .filter((entry) => !input.estado || entry.frontmatter['estado_propuesta'] === input.estado)
      .sort(byId);
    const { page, next_cursor } = paginate(proposals, input.cursor, input.limit);
    return { value: { total: proposals.length, propuestas: page.map(proposalSummary), next_cursor } };
  });
}
