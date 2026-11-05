import { hasRole, type Actor } from '../access/roles.ts';
import { documentFilePath } from '../knowledge/documents.ts';
import { recordId } from '../knowledge/ids.ts';
import { linkTarget, replaceSection, serializeNote, type ParsedNote } from '../knowledge/note.ts';
import { scanSecrets } from '../knowledge/secrets.ts';
import { buildBody } from '../knowledge/templates.ts';
import type { EntryType, Frontmatter } from '../knowledge/types.ts';
import { fileNameFor, folderFor } from '../knowledge/layout.ts';
import { contentVersion } from '../vault/repository.ts';
import {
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
import { KbError } from './errors.ts';
import { byId, paginate, proposalSummary } from './summaries.ts';
import { trackOperation } from './tracking.ts';

export type ChangeKind = 'eliminar' | 'reemplazar_cuerpo' | 'renombrar' | 'mover' | 'otro';

export interface ProposeInput {
  id?: string;
  project?: string;
  tipo_cambio: ChangeKind;
  expected_version?: string;
  contenido_propuesto?: string;
  nuevo_titulo?: string;
  destino_modulo?: string;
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

/** Records a change that needs a reviewer (ADR-007): it is written as a PRP note, nothing else changes yet. */
export function propose(ctx: ServiceContext, actor: Actor, input: ProposeInput) {
  return trackOperation(ctx, actor, 'propose_change', 'write', async () => {
    requireRole(actor, 'contribuidor');
    const entry = input.id ? entryOrThrow(ctx, actor, input.id) : undefined;
    if (!entry && input.tipo_cambio !== 'otro') throw new KbError('INVALID_ARGUMENT', 'Este tipo de cambio requiere el id de la entrada');
    if (entry && NOT_PROPOSABLE.has(entry.type) && !hasRole(actor.role, 'admin')) {
      throw new KbError('FORBIDDEN', `Las entradas de tipo ${entry.type} las administra el administrador`);
    }
    const code = entry?.projectCode ?? input.project?.toUpperCase();
    if (!code) throw new KbError('INVALID_ARGUMENT', 'Indique el proyecto');
    projectOrThrow(ctx, actor, code);
    if (entry && input.expected_version) assertVersion(entry.version, input.expected_version);
    if (input.tipo_cambio === 'reemplazar_cuerpo' && !input.contenido_propuesto) throw new KbError('INVALID_ARGUMENT', 'Falta contenido_propuesto');
    if (input.tipo_cambio === 'renombrar' && !input.nuevo_titulo) throw new KbError('INVALID_ARGUMENT', 'Falta nuevo_titulo');
    if (input.tipo_cambio === 'mover') {
      if (!input.destino_modulo) throw new KbError('INVALID_ARGUMENT', 'Falta destino_modulo');
      linkTo(ctx, actor, input.destino_modulo, ['modulo']);
    }
    assertSize(ctx, input.contenido_propuesto, 'El contenido propuesto');
    if (scanSecrets(`${input.contenido_propuesto ?? ''}\n${input.motivo}`).length) {
      throw new KbError('SECRET_DETECTED', 'La propuesta parece incluir secretos');
    }

    const id = recordId('propuesta', code, now(ctx));
    const title = `Propuesta: ${input.tipo_cambio} ${entry?.title ?? ''}`.trim().slice(0, 120);
    const proposed: string[] = [];
    if (input.nuevo_titulo) proposed.push(`Nuevo título: ${input.nuevo_titulo}`);
    if (input.destino_modulo) proposed.push(`Módulo destino: ${input.destino_modulo}`);
    if (input.contenido_propuesto) proposed.push(`\`\`\`\`markdown\n${input.contenido_propuesto.trim()}\n\`\`\`\``);
    const frontmatter: Frontmatter = {
      ...baseFrontmatter(ctx, actor, 'propuesta', id, title, code, 'ia'),
      estado_propuesta: 'pendiente',
      tipo_cambio: input.tipo_cambio,
      solicitante: userLink(actor),
      ...(entry ? { entrada: entry.id, version_base: input.expected_version ?? entry.version } : {}),
      ...(input.nuevo_titulo ? { nuevo_titulo: input.nuevo_titulo } : {}),
      ...(input.destino_modulo ? { destino_modulo: input.destino_modulo } : {}),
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
    return { value: { id, ruta: path, estado: 'pendiente', commit }, ids: [id, ...(entry ? [entry.id] : [])], commit };
  });
}

/**
 * What approving a proposal writes on the entry it targets. The entry must still be at the version the
 * proposal was made against; otherwise the reviewer would approve something nobody saw.
 */
async function approvedChanges(ctx: ServiceContext, actor: Actor, proposal: ParsedNote, targetId: string, kind: ChangeKind): Promise<VaultWrite[]> {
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
    return removals;
  }

  const current = parseStoredNote(target.id, targetRaw);
  const next: ParsedNote = { frontmatter: structuredClone(current.frontmatter), body: current.body };
  if (kind === 'reemplazar_cuerpo') {
    const block = PROPOSED_BLOCK.exec(proposal.body);
    if (!block) throw new KbError('INVALID_ARGUMENT', 'La propuesta no contiene el bloque de contenido');
    next.body = `${block[1]!.trim()}\n`;
  } else if (kind === 'renombrar') {
    // The file keeps its name (it starts with the ID); the old title stays as an alias so links and searches still find it.
    const newTitle = String(proposal.frontmatter['nuevo_titulo']);
    next.frontmatter['titulo'] = newTitle;
    next.frontmatter['aliases'] = [...new Set([newTitle, ...((current.frontmatter['aliases'] as string[]) ?? [])])];
  } else if (kind === 'mover') {
    next.frontmatter['modulo'] = linkTo(ctx, actor, String(proposal.frontmatter['destino_modulo']), ['modulo']);
  }
  touch(ctx, actor, next.frontmatter);
  assertValid(ctx, target.path, next);
  return [{ path: target.path, raw: serializeNote(next.frontmatter, next.body), before: targetRaw }];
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
      const targetId = proposalNote.frontmatter['entrada'];
      const kind = proposalNote.frontmatter['tipo_cambio'] as ChangeKind;
      const changed = approve && typeof targetId === 'string' && kind !== 'otro' ? await approvedChanges(ctx, actor, proposalNote, targetId, kind) : [];

      const estado = approve ? 'aprobada' : 'rechazada';
      proposalNote.frontmatter['estado_propuesta'] = estado;
      proposalNote.frontmatter['revisado_por'] = userLink(actor);
      proposalNote.frontmatter['fecha_revision'] = today(ctx);
      touch(ctx, actor, proposalNote.frontmatter);
      proposalNote.body = replaceSection(
        proposalNote.body,
        'Resolución',
        `**${approve ? 'Aprobada' : 'Rechazada'}** por ${userLink(actor)} el ${today(ctx)}.\n\n${input.comentario}`,
      );
      changed.push({ path: proposal.path, raw: serializeNote(proposalNote.frontmatter, proposalNote.body), before: proposalRaw });

      const commit = await writeAndCommit(ctx, actor, changed, `kb(revisar): ${proposal.id} ${estado}`, approve ? `aprobar-${kind}` : 'rechazar', {
        'KB-Aprobado-por': actor.user,
      });
      return { commit, estado, entrada: targetId };
    });
    return {
      value: { id: proposal.id, ...result },
      ids: [proposal.id, ...(typeof result.entrada === 'string' ? [result.entrada] : [])],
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
