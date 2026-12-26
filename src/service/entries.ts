import { createHash } from 'node:crypto';
import { canAccessProject, hasRole, type Actor } from '../access/roles.ts';
import { documentFilePath, namesOwnAttachment } from '../knowledge/documents.ts';
import { EVIDENCE_FIELDS, EVIDENCED_TYPES, isChangeOfMind, isResolvedChange, missingEvidence } from '../knowledge/evidence.ts';
import { codeSlug, MODULE_CODE, projectCodeFromId, recordId, slugify } from '../knowledge/ids.ts';
import { appendToSection, getSection, linkTarget, listSections, normalizeTitle, replaceSection, serializeNote, type ParsedNote } from '../knowledge/note.ts';
import { isProtectedField, isRestrictionField, keepRestriction } from '../knowledge/sensitivity.ts';
import { TABLE_GENERATED_FIELDS, TABLE_GENERATED_SECTIONS } from '../knowledge/tables.ts';
import { buildBody } from '../knowledge/templates.ts';
import { REVIEWED_TYPES } from '../knowledge/freshness.ts';
import { entryReviewDate } from './review-period.ts';
import { routeView } from './induction.ts';
import { isRetired, retiredMark } from './project-lifecycle.ts';
import { tableChangeOf } from './db-map-imports.ts';
import { ENTRY_ID_FORM } from '../knowledge/ids.ts';
import { confidenceOf, needsReverification, resetVerification } from '../knowledge/verification.ts';
import {
  isIntegrationDraft,
  CHANGE_STATES,
  CHANGE_TYPES,
  CONTROL_ANSWER_TEXT,
  DECISION_STATES,
  ENTRY_TYPES,
  INACTIVE_STATES,
  STATE_FIELD,
  VERDICT_NOTE,
  VERIFIABLE_TYPES,
  type AgentCreatableType,
  type ControlAnswer,
  type Entry,
  type EntryType,
  type Frontmatter,
  type Verdict,
} from '../knowledge/types.ts';
import { checklistOf } from '../config.ts';
import { moduleViews } from '../knowledge/views.ts';
import { fileNameFor, folderFor, moduleFolderOf, projectSlugOf } from '../knowledge/layout.ts';
import { contentVersion } from '../vault/repository.ts';
import type { EntryFilter } from '../vault/search-index.ts';
import { checkArea, personLink, reviewerLink } from './card-fields.ts';
import { assertEvidenceFound, evidenceOf } from './evidence-check.ts';
import { integrationOf } from './integration.ts';
import { myWorkSummary } from './work.ts';
import { countZeroResult, entryUsage } from './usage.ts';

/**
 * A summary of a listing, with what the server found of its commits when it declares them (SC-2026-020) and, once
 * verified, whether they reached the main branch (SC-2026-045).
 */
function withEvidence(ctx: ServiceContext, entry: Entry) {
  const evidencia = evidenceOf(ctx, entry);
  const integracion = integrationOf(ctx, entry);
  return { ...listingSummary(entry), ...(evidencia ? { evidencia } : {}), ...(integracion ? { integracion } : {}) };
}
import {
  assertNotSensitive,
  assertPathFits,
  assertSize,
  assertValid,
  assertVersion,
  baseFrontmatter,
  entryNotFound,
  entryOrThrow,
  issuesFor,
  linkTo,
  motivoTrailer,
  now,
  parseStoredNote,
  projectOrThrow,
  requireEntryProject,
  requirePerson,
  requireRole,
  today,
  touch,
  userLink,
  writeAndCommit,
  type Author,
  type ServiceContext,
  type VaultWrite,
} from './context.ts';
import { KbError } from './errors.ts';
import { assertRepositoriesFree, assertRepositoryOf, checkRepoUrl, isProjectCode, normalizeRepoUrl, projectsNamed, shownRepoUrl } from './repositories.ts';
import { similarByTitle, similarEntries, type SimilarEntry } from './similar.ts';
import { authorOf, listingSummary, moduleSummary, paginate, summary } from './summaries.ts';
import { trackOperation } from './tracking.ts';
import { indexDocumentText } from './document-text.ts';
import { seesDraft } from './drafts.ts';

type FieldValue = string | number | boolean | string[] | null;

export type UpdateOperation =
  | { op: 'set_field'; campo: string; valor: FieldValue }
  | { op: 'replace_section'; seccion: string; contenido: string }
  | { op: 'append_section'; seccion: string; contenido: string }
  | { op: 'add_relation'; campo: 'afecta' | 'relacionados' | 'reemplaza' | 'tablas'; destino_id: string }
  | { op: 'set_verdict'; veredicto: Verdict; nota: string; control?: Array<{ punto: string; respuesta: ControlAnswer }> | undefined };

export interface CreateInput {
  project: string;
  tipo: AgentCreatableType;
  titulo: string;
  campos?: Record<string, FieldValue>;
  secciones?: Record<string, string>;
  modulo?: string;
  afecta?: string[];
  relacionados?: string[];
  /** The tables of the map of the database it touches (TBL-…), of the same project (ADR-024). */
  tablas?: string[];
  origen?: 'ia' | 'humano';
  /**
   * To create it although similar entries exist (SC-2026-035): the one it relates to (it goes to `relacionados`), or
   * why it is not the same (it goes to the commit). A plain `true` passes only when nothing stops the creation.
   */
  allow_similar?: AllowSimilar;
  /** The git remote the writer works in; it must be one of the project's repositories, and a change keeps it as evidence (ADR-020). */
  repositorio?: string;
  /** How far a change or a decision got, as the writer knows it; required for a fix, a functionality and a decision (ADR-017). */
  estado?: string;
}

export interface UpdateInput {
  id: string;
  expected_version: string;
  operaciones: UpdateOperation[];
  motivo?: string;
}

export type { SimilarEntry };

/** How a writer goes ahead despite similar entries (SC-2026-035). */
export type AllowSimilar = boolean | { relacionada_con: string } | { distinta_porque: string };

const NOT_AGENT_EDITABLE: ReadonlySet<EntryType> = new Set(['indice', 'usuario', 'propuesta', 'documento', 'solicitud']);
const MANAGED_FIELDS = new Set([
  'actualizado',
  'actualizado_por',
  'verificado_por',
  'fecha_verificacion',
  'verificacion_grupo',
  'nota_verificacion',
  'aliases',
  // A retirement writes it, with `reemplaza` in the other entry, and a reactivation takes it off (SC-2026-022).
  'reemplazada_por',
]);
const RELATION_FIELDS = new Set(['afecta', 'relacionados', 'reemplaza', 'modulo', 'tablas']);
/** The types that name the tables of the database they touch (ADR-024). */
const TABLE_LINK_TYPES: ReadonlySet<string> = new Set(['modulo', 'opcion', 'fix', 'funcionalidad', 'opcion-nueva', 'conocimiento']);
/**
 * The types whose entries take a repository by an edit: a change, as its evidence, and a module, as where its code
 * lives. Knowledge keeps the one its code paths are in only from its creation (SC-2026-035).
 */
const REPOSITORY_FIELD_TYPES: ReadonlySet<string> = new Set([...EVIDENCED_TYPES, 'modulo']);
/** The types that name the files they speak of (SC-2026-035): what tells, one day, that their code changed. */
const CODE_PATH_TYPES: ReadonlySet<string> = new Set(REVIEWED_TYPES);
/** How many files an entry names at most, and how long a path is. */
const MAX_CODE_PATHS = 30;
const MAX_CODE_PATH = 200;

/**
 * The code paths an entry names (SC-2026-035), each relative to its repository with forward slashes: `.\src\a.ts`
 * becomes `src/a.ts`; an absolute path, one that goes up (`..`) or one too long is refused.
 */
export function codePaths(value: unknown): string[] {
  const list = Array.isArray(value) ? value : typeof value === 'string' ? value.split('\n') : undefined;
  const problem = (message: string) =>
    new KbError('INVALID_ARGUMENT', message, { problemas: [{ campo: 'rutas_codigo', mensaje: message }] }, 'corregir_campos');
  if (!list) throw problem('Las rutas de código son una lista de rutas dentro del repositorio');
  const paths = list.map((item) => {
    if (typeof item !== 'string') throw problem('Cada ruta de código es un texto');
    return item
      .trim()
      .replaceAll('\\', '/')
      .replace(/^(\.\/)+/, '');
  });
  const kept = [...new Set(paths.filter(Boolean))];
  for (const path of kept) {
    if (path.startsWith('/') || /^[A-Za-z]:/.test(path)) throw problem(`La ruta ${path} es absoluta: va relativa a la raíz del repositorio`);
    if (path.split('/').includes('..')) throw problem(`La ruta ${path} sale del repositorio`);
    if (path.length > MAX_CODE_PATH) throw problem(`Una ruta de código tiene a lo sumo ${MAX_CODE_PATH} caracteres`);
  }
  if (kept.length > MAX_CODE_PATHS) throw problem(`Una entrada nombra a lo sumo ${MAX_CODE_PATHS} rutas de código`);
  return kept;
}
/** The fields whose change makes a resolved entry show its evidence again. */
const EVIDENCE_TOUCH: ReadonlySet<string> = new Set(['estado_cambio', ...EVIDENCE_FIELDS]);
/** What an agent reads of a body at most: its context is limited. */
const MAX_RESPONSE_CHARS = 60_000;
/**
 * What the panel reads of a body at most (SC-2026-028): far above `limits.maxBodyBytes`, so only a file edited by hand
 * on the server reaches it, and the panel reads and edits every other note whole.
 */
export const PANEL_READ_CHARS = 1_000_000;

function isRestricted(entry: Entry): boolean {
  const level = entry.frontmatter['confidencialidad'];
  return level !== undefined && level !== 'interna';
}

// ---------------------------------------------------------------- inputs of the reads (and of restore)
// Each function is named after the MCP tool that calls it, so the audit line and the code read alike.

export interface SearchInput {
  query: string;
  project?: string;
  /** A family of projects (ADR-022): every project of it the actor sees; not together with `project`. */
  familia?: string;
  tipo?: EntryType[];
  /** Types left out, of `tipo` or of every type (SC-2026-030). */
  excluir_tipo?: EntryType[];
  modulo?: string;
  estado?: string[];
  tags?: string[];
  /** Also the obsolete or archived entries and the resolved proposals; a filter by `estado` includes them anyway. */
  incluir_inactivas?: boolean;
  /** Only what a person verified (SC-2026-021). */
  solo_verificadas?: boolean;
  /** The verdict, the last update and who wrote it first (SC-2026-054): the search applies them before ranking. */
  verificacion?: string;
  actualizado_desde?: string;
  autor?: string;
  limit: number;
  cursor?: string;
}

export interface ListInput {
  project?: string;
  /** A family of projects (ADR-022): every project of it the actor sees; not together with `project`. */
  familia?: string;
  tipo?: EntryType[];
  /** Types left out, of `tipo` or of every type (SC-2026-030). */
  excluir_tipo?: EntryType[];
  modulo?: string;
  estado?: string[];
  verificacion?: string;
  actualizado_desde?: string;
  tags?: string[];
  orden?: EntryOrder;
  /** Who wrote the entry first (SC-2026-050), the user of its `creado_por`. */
  autor?: string;
  /** Where it came from (SC-2026-060): `integracion` for the drafts from GitLab. */
  origen?: string;
  incluir_inactivas?: boolean;
  solo_verificadas?: boolean;
  limit: number;
  cursor?: string;
}

/** How a list of entries is ordered (SC-2026-027): most recently updated (as always), most recently created, or by title. */
export const ENTRY_ORDERS = ['actualizado', 'creado', 'titulo'] as const;
export type EntryOrder = (typeof ENTRY_ORDERS)[number];

const ORDERS: Record<EntryOrder, (a: Entry, b: Entry) => number> = {
  actualizado: (a, b) => (b.updated ?? '').localeCompare(a.updated ?? ''),
  creado: (a, b) => String(b.frontmatter['creado'] ?? '').localeCompare(String(a.frontmatter['creado'] ?? '')),
  titulo: (a, b) => a.title.localeCompare(b.title, 'es', { sensitivity: 'base' }),
};

function inOrder(entries: Entry[], order: EntryOrder = 'actualizado'): Entry[] {
  return [...entries].sort((a, b) => ORDERS[order](a, b) || a.id.localeCompare(b.id));
}

/**
 * The selection «Pendientes» lists (SC-2026-027): the facade hands in the one of the verification queue, so a list and
 * the queue count the same; without it, the list compares the verdict field as any other.
 */
export type PendingSelection = (filter: EntryFilter) => Promise<Entry[]>;

/**
 * The projects of a family the actor can see: the forks of one product (murano-v2 for ERP, ASM, BVG and
 * CASAV), searched together (ADR-022). A family none of them has, or none the actor sees, is not found.
 */
function familyProjects(ctx: ServiceContext, actor: Actor, family: string): ReadonlySet<string> {
  const codes = ctx.deps.index
    .list({ types: ['proyecto'], projects: actor.projects })
    .filter((project) => project.frontmatter['familia'] === family)
    .map((project) => project.projectCode!);
  if (!codes.length) throw new KbError('NOT_FOUND', `Ningún proyecto de la familia ${family}`);
  return new Set(codes);
}

/** The filter both reads share: the project must exist and be visible, and what is no longer current stays out unless asked for. */
function readFilter(ctx: ServiceContext, actor: Actor, input: SearchInput | ListInput): EntryFilter {
  if (input.project && input.familia) throw new KbError('INVALID_ARGUMENT', 'Indique el proyecto o la familia, no los dos');
  return {
    projects: input.familia ? familyProjects(ctx, actor, input.familia) : actor.projects,
    project: input.project ? projectOrThrow(ctx, actor, input.project).projectCode : undefined,
    types: input.excluir_tipo?.length ? (input.tipo ?? ENTRY_TYPES).filter((type) => !input.excluir_tipo!.includes(type)) : input.tipo,
    moduleId: input.modulo,
    states: input.estado,
    activeOnly: !input.estado?.length && !input.incluir_inactivas,
    verifiedOnly: input.solo_verificadas,
  };
}

/**
 * What an agent is told when a page carries entries nobody verified (SC-2026-021): they are a hypothesis until it
 * checks them in the code.
 */
function unverifiedNotice(entries: Entry[]): { aviso?: string } {
  const unverified = entries.filter((entry) => confidenceOf(entry) !== 'verificada').length;
  if (!unverified) return {};
  const count = `${unverified} de ${entries.length} ${entries.length === 1 ? 'resultado' : 'resultados'}`;
  return {
    aviso:
      unverified === 1
        ? `${count} no está verificado: trátelo como hipótesis y compruébelo en el código`
        : `${count} no están verificados: trátelos como hipótesis y compruébelos en el código`,
  };
}

export interface GetInput {
  id: string;
  section?: string;
  /** How much of the body to return at most: only the panel passes it (`PANEL_READ_CHARS`); MCP never can. */
  limit?: number;
}

export interface ProjectQuery {
  project: string;
}

export interface RelatedInput {
  id: string;
  depth: number;
  /** Only what a person verified, besides the entry asked for (SC-2026-021). */
  solo_verificadas?: boolean;
}

export interface HistoryInput {
  id?: string;
  project?: string;
  since?: string;
  limit: number;
  /** How many commits the pages before this one showed (SC-2026-027). */
  cursor?: string;
  autor?: string;
  diff?: { from: string; to: string };
}

export interface ValidateInput {
  id?: string;
  tipo?: EntryType;
  frontmatter?: Frontmatter;
  body?: string;
  titulo?: string;
}

export interface RestoreInput {
  id: string;
  /** Required for an entry that exists; for a deleted one, absent means its last version before the deletion. */
  commit?: string;
  /** Required for an entry that exists (its optimistic lock); absent for a deleted one, which has no current version. */
  expected_version?: string;
  motivo: string;
}

// ---------------------------------------------------------------- reads

export function searchKnowledge(ctx: ServiceContext, actor: Actor, input: SearchInput) {
  return trackOperation(ctx, actor, 'search_knowledge', 'read', async () => {
    const filter = readFilter(ctx, actor, input);
    const { hits, total } = ctx.deps.index.search(
      input.query,
      {
        ...filter,
        tags: input.tags,
        // SC-2026-054: these filter what is found, before it is ranked by relevance.
        ...(input.verificacion ? { verification: input.verificacion } : {}),
        ...(input.actualizado_desde ? { updatedSince: input.actualizado_desde } : {}),
        ...(input.autor ? { author: input.autor } : {}),
      },
      input.limit,
    );
    // What is missing (SC-2026-059): a first page that finds nothing counts for its day and project.
    if (!hits.length && !input.cursor) await countZeroResult(ctx, actor, filter.project);
    // A draft from a merge is seen by its responsible and the reviewers only (SC-2026-060).
    const seen = hits.filter((hit) => seesDraft(actor, hit.entry));
    const { page, next_cursor } = paginate(seen, input.cursor, input.limit);
    return {
      value: {
        total: total - (hits.length - seen.length),
        results: page.map((hit) => ({ ...withEvidence(ctx, hit.entry), ...retiredMark(ctx, hit.entry), score: hit.score, fragmento: hit.snippet })),
        next_cursor,
        ...unverifiedNotice(page.map((hit) => hit.entry)),
      },
      restricted: page.some((hit) => isRestricted(hit.entry)),
      ids: page.filter((hit) => isRestricted(hit.entry)).map((hit) => hit.entry.id),
    };
  });
}

export function listEntries(ctx: ServiceContext, actor: Actor, input: ListInput, pending?: PendingSelection) {
  return trackOperation(ctx, actor, 'list_entries', 'read', async () => {
    const filter: EntryFilter = { ...readFilter(ctx, actor, input), tags: input.tags, updatedSince: input.actualizado_desde };
    const selected =
      input.verificacion === 'pendiente' && pending ? await pending(filter) : ctx.deps.index.list({ ...filter, verification: input.verificacion });
    const entries = inOrder(
      selected.filter(
        (entry) =>
          (input.autor === undefined || authorOf(entry) === input.autor) &&
          (input.origen === undefined || entry.frontmatter['origen'] === input.origen) &&
          seesDraft(actor, entry),
      ),
      input.orden,
    );
    const { page, next_cursor } = paginate(entries, input.cursor, input.limit);
    return { value: { total: entries.length, entries: page.map((entry) => withEvidence(ctx, entry)), next_cursor, ...unverifiedNotice(page) } };
  });
}

/**
 * What a read of a retired or archived entry says first (SC-2026-022): that it is out of the current reading and, when
 * another one replaces it, which.
 */
function retiredNotice(ctx: ServiceContext, entry: Entry): { aviso?: string; reemplazada_por?: string } {
  const state = String(entry.frontmatter['estado']);
  if (!INACTIVE_STATES.has(state)) return {};
  const replacement = ctx.deps.index.resolveLink(linkTarget(entry.frontmatter['reemplazada_por']) ?? '');
  if (replacement) return { aviso: `Entrada retirada (${state}): la reemplaza ${replacement}; lea esa`, reemplazada_por: replacement };
  return { aviso: `Entrada ${state === 'archivado' ? 'archivada' : 'retirada (obsoleto)'}: ya no forma parte de la lectura actual` };
}

/** Whether a linked ID is one the user may read: of none of the projects, or of one of its own. A link to nothing stays. */
function visibleTo(ctx: ServiceContext, actor: Actor): (id: string) => boolean {
  return (id) => {
    const linked = ctx.deps.index.get(id);
    return linked?.projectCode === undefined || canAccessProject(actor, linked.projectCode);
  };
}

export function getEntry(ctx: ServiceContext, actor: Actor, input: GetInput) {
  return trackOperation(ctx, actor, 'get_entry', 'read', async () => {
    const entry = entryOrThrow(ctx, actor, input.id);
    let body = entry.body;
    if (input.section) {
      const section = getSection(entry.body, input.section);
      if (section === undefined) throw new KbError('NOT_FOUND', `La entrada ${entry.id} no tiene la sección "${input.section}"`);
      body = section;
    }
    const limit = input.limit ?? MAX_RESPONSE_CHARS;
    const truncated = body.length > limit;
    const read = {
      id: entry.id,
      ruta: entry.path,
      version: entry.version,
      frontmatter: entry.frontmatter,
      [input.section ? 'section' : 'body']: truncated ? body.slice(0, limit) : body,
      sections: listSections(entry.body).map((section) => section.title),
      // Only links the user may follow: an entry of another project is not named (SC-2026-041).
      links: { out: ctx.deps.index.outgoing(entry.id).filter(visibleTo(ctx, actor)), in: ctx.deps.index.incoming(entry.id).filter(visibleTo(ctx, actor)) },
      truncated,
    };
    return {
      // What the server found of the commits it declares (SC-2026-020; absent when it declares none), and how much it is
      // read and what its consumers reported, for a reviewer (SC-2026-034).
      value: Object.assign(
        read,
        retiredNotice(ctx, entry),
        reviewNotice(ctx, entry),
        // An entry of a retired project is still read, marked (SC-2026-064).
        retiredMark(ctx, entry),
        // A table it names changed in the last 30 days (SC-2026-067).
        await tableChangeOf(ctx, entry),
        // What a reviewer answers to verify it (SC-2026-062).
        hasRole(actor.role, 'revisor') && checklistOf(ctx.deps.config, entry.type).length ? { lista_control: checklistOf(ctx.deps.config, entry.type) } : {},
        { evidencia: evidenceOf(ctx, entry), integracion: integrationOf(ctx, entry) },
        hasRole(actor.role, 'revisor') ? await entryUsage(ctx, entry.id) : {},
        // What a project or a module holds: with something inside, it is archived, not removed (SC-2026-027).
        entry.type === 'proyecto' || entry.type === 'modulo' ? { contiene: heldBy(ctx, entry) } : {},
      ),
      restricted: isRestricted(entry),
      ids: [entry.id],
    };
  });
}

/**
 * When verified knowledge is reviewed again (SC-2026-035), and whether that day came: then a reviewer gives the verdict
 * again. Nothing for what never comes due.
 */
function reviewNotice(ctx: ServiceContext, entry: Entry): { revisar_en?: string; revision_vencida?: true } {
  const due = entryReviewDate(ctx, entry);
  if (!due) return {};
  return { revisar_en: due, ...(due <= today(ctx) ? { revision_vencida: true as const } : {}) };
}

/**
 * What a project or a module still holds (SC-2026-027): its modules, entries and documents, whatever their state. The
 * generated index of a project goes with it.
 */
export function heldBy(ctx: ServiceContext, entry: Entry): number {
  if (entry.type === 'proyecto' && entry.projectCode) {
    return ctx.deps.index.list({ project: entry.projectCode }).filter((held) => held.id !== entry.id && held.type !== 'indice').length;
  }
  if (entry.type === 'modulo') return ctx.deps.index.list({ moduleId: entry.id }).filter((held) => held.id !== entry.id).length;
  return 0;
}

export function getProject(ctx: ServiceContext, actor: Actor, input: ProjectQuery) {
  return trackOperation(ctx, actor, 'get_project', 'read', async () => {
    const wanted = input.project.trim();
    // By a repository: the first project that lists it, and the others the actor sees, if a card was edited to share it.
    const [project, ...others] = projectsNamed(ctx, actor, wanted);
    const code = project.projectCode!;
    // What is retired is not part of the project's picture: an archived module or decision stays out.
    const current = (types: EntryType[]) => ctx.deps.index.list({ project: code, types, activeOnly: true });
    const listOf = (types: EntryType[], limit: number, keep: (entry: Entry) => boolean = () => true) =>
      current(types).filter(keep).slice(0, limit).map(summary);
    const modules = current(['modulo']);
    const repository = isProjectCode(wanted) ? undefined : normalizeRepoUrl(wanted);
    return {
      value: {
        // What to read first on arriving at the project (SC-2026-061), before anything else.
        ruta_induccion: routeView(ctx, project),
        ficha: { ...summary(project), frontmatter: project.frontmatter, secciones: listSections(project.body).map((section) => section.title) },
        otros_proyectos: others.map((other) => other.projectCode!),
        // In a project of several repositories, the modules whose code lives in the one asked for (ADR-022).
        modulos_del_repositorio: repository
          ? modules
              .filter((module) => typeof module.frontmatter['repositorio'] === 'string' && normalizeRepoUrl(module.frontmatter['repositorio']) === repository)
              .map(moduleSummary)
          : [],
        modulos: modules.slice(0, 200).map(moduleSummary),
        cambios_recientes: listOf([...CHANGE_TYPES], 10),
        // A proposed, replaced or rejected decision is not one to follow.
        decisiones_vigentes: listOf(['decision'], 10, (entry) => entry.frontmatter['estado_decision'] === 'aceptada'),
        documentos: listOf(['documento'], 50),
        mapa_bd: databaseMap(ctx, code),
        // How many code graphs the project has (ADR-025): they are asked on the MCP server of their own, kb-grafos.
        grafos: (await ctx.graphs.list(code)).length,
        pendientes_de_verificacion: ctx.deps.index.list({ project: code, types: [...VERIFIABLE_TYPES], verification: 'pendiente', activeOnly: true }).length,
        // What a reviewer sent back to whoever asks (SC-2026-019): what is wrong, before anything else.
        devueltas: returnedTo(ctx, actor, code),
        // Whether the actor is stopped in the cycle and why (SC-2026-045): the agent does not take new work until it is not.
        mi_trabajo: myWorkSummary(ctx, actor),
        // The drafts from GitLab (SC-2026-060), for their responsible and the reviewers.
        borradores: ctx.deps.index
          .list({ project: code, types: [...CHANGE_TYPES] })
          .filter((entry) => isIntegrationDraft(entry.frontmatter) && seesDraft(actor, entry))
          .slice(0, 20)
          .map(summary),
      },
    };
  });
}

/**
 * The entries of a project a reviewer returned to `actor`, because it wrote them or edited them last
 * (SC-2026-019), with the reason, who returned them and when.
 */
function returnedTo(ctx: ServiceContext, actor: Actor, code?: string) {
  const me = `USR-${actor.user}`;
  return ctx.deps.index
    .list({ ...(code ? { project: code } : { projects: actor.projects }), types: [...VERIFIABLE_TYPES], verification: 'devuelta', activeOnly: true })
    .filter((entry) => [entry.frontmatter['creado_por'], entry.frontmatter['actualizado_por']].some((link) => linkTarget(link) === me))
    .map((entry) => ({
      id: entry.id,
      titulo: entry.title,
      motivo: entry.frontmatter['nota_verificacion'] ?? '',
      devuelta_por: linkTarget(entry.frontmatter['verificado_por'])?.replace(/^USR-/, '') ?? '',
      fecha: entry.frontmatter['fecha_verificacion'] ?? '',
    }));
}

/**
 * What a reviewer returned to the actor in every project it reaches (SC-2026-026): «Devueltas a usted» in «Mi cuenta»,
 * for every role, with the project of each.
 */
export function returnedToMe(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'ver_mis_devueltas', 'read', async () => {
    const devueltas = returnedTo(ctx, actor).map((entry) => ({ ...entry, proyecto: projectCodeFromId(entry.id) ?? null }));
    return { value: { devueltas } };
  });
}

/**
 * The map of the database of a project (ADR-024), or null when it has none: its schema, how many tables are
 * current, and the newest extraction that changed one, so an agent can tell how old the map is.
 */
function databaseMap(ctx: ServiceContext, code: string): { esquema: string; tablas: number; generado_en: string } | null {
  const tables = ctx.deps.index.list({ project: code, types: ['tabla'], activeOnly: true });
  if (!tables.length) return null;
  const dates = tables.map((table) => String(table.frontmatter['generado_en'] ?? '')).sort();
  return { esquema: String(tables[0]!.frontmatter['esquema']), tablas: tables.length, generado_en: dates.at(-1)! };
}

export function getRelated(ctx: ServiceContext, actor: Actor, input: RelatedInput) {
  return trackOperation(ctx, actor, 'get_related', 'read', async () => {
    const root = entryOrThrow(ctx, actor, input.id);
    const nodes = new Map<string, Entry>([[root.id, root]]);
    const edges: Array<{ from: string; to: string }> = [];
    let frontier = [root.id];
    for (let level = 0; level < input.depth && nodes.size < 100; level++) {
      const next: string[] = [];
      for (const id of frontier) {
        for (const target of ctx.deps.index.outgoing(id)) edges.push({ from: id, to: target });
        for (const source of ctx.deps.index.incoming(id)) edges.push({ from: source, to: id });
        for (const neighbor of [...ctx.deps.index.outgoing(id), ...ctx.deps.index.incoming(id)]) {
          const entry = ctx.deps.index.get(neighbor);
          const hidden = entry?.projectCode !== undefined && !canAccessProject(actor, entry.projectCode);
          if (!entry || nodes.has(neighbor) || hidden) continue;
          nodes.set(neighbor, entry);
          next.push(neighbor);
        }
      }
      frontier = next;
    }
    if (input.solo_verificadas) {
      for (const [id, entry] of nodes) if (id !== root.id && confidenceOf(entry) !== 'verificada') nodes.delete(id);
    }
    const visible = edges.filter((edge) => nodes.has(edge.from) && nodes.has(edge.to));
    const unique = [...new Map(visible.map((edge) => [`${edge.from}>${edge.to}`, edge])).values()];
    return { value: { nodes: [...nodes.values()].map(summary), edges: unique, ...unverifiedNotice([...nodes.values()]) } };
  });
}

/** The entry when the index has it; undefined when it does not. An ID in two files is still an error. */
function liveEntry(ctx: ServiceContext, actor: Actor, id: string): Entry | undefined {
  try {
    return entryOrThrow(ctx, actor, id);
  } catch (error) {
    if (error instanceof KbError && error.code === 'NOT_FOUND') return undefined;
    throw error;
  }
}

/** Where an entry used to live, and the commit that removed it. */
interface Deletion {
  sha: string;
  /** The last commit where the entry still existed. */
  parent: string;
  path: string;
}

/**
 * The newest commit that removed the note of `id`, if the history has one. The note is `<ID>.md` or
 * `<ID> <slug>.md`, and the globs say exactly that: `MOD-ERP-ROLES.md` is never the note of `MOD-ERP-ROL`.
 */
async function deletedEntry(ctx: ServiceContext, id: string): Promise<Deletion | undefined> {
  const deletions = await ctx.deps.git.deletedPaths({ limit: 5, pathspecs: [`:(glob)**/${id}.md`, `:(glob)**/${id} *.md`] });
  for (const deletion of deletions) {
    const path = deletion.paths.find((file) => file.endsWith('.md'));
    if (path && deletion.parent) return { sha: deletion.sha, parent: deletion.parent, path };
  }
  return undefined;
}

/** The project a stored note declares, or the one its id names; undefined when neither names one. */
function projectOf(id: string, note: ParsedNote): string | undefined {
  return projectCodeFromId(linkTarget(note.frontmatter['proyecto']) ?? id);
}

export function getChangeHistory(ctx: ServiceContext, actor: Actor, input: HistoryInput) {
  return trackOperation(ctx, actor, 'get_change_history', 'read', async () => {
    let path: string;
    let deletion: Deletion | undefined;
    let restricted = false;
    if (input.id) {
      // An ID, never a glob: a deleted note is looked for with it in a pathspec of git (SC-2026-053, security review).
      if (!ENTRY_ID_FORM.test(input.id)) throw entryNotFound(input.id);
      const live = liveEntry(ctx, actor, input.id);
      if (live) {
        path = live.path;
        restricted = isRestricted(live);
      } else {
        // Deleted: its file still has a history, and whoever asks must have had access to its project; a note that names
        // no project (a user's) is nobody's to read here, as in the papelera.
        deletion = await deletedEntry(ctx, input.id);
        if (!deletion) throw entryNotFound(input.id);
        const note = parseStoredNote(input.id, await ctx.deps.git.show(deletion.parent, deletion.path));
        const project = projectOf(input.id, note);
        if (!project || !canAccessProject(actor, project)) throw entryNotFound(input.id);
        restricted = note.frontmatter['confidencialidad'] !== undefined && note.frontmatter['confidencialidad'] !== 'interna';
        path = deletion.path;
      }
    } else if (input.project) path = `Proyectos/${projectSlugOf(projectOrThrow(ctx, actor, input.project))}/`;
    else throw new KbError('INVALID_ARGUMENT', 'Indique id o project');
    if (input.autor && !/^[\w.@ -]{2,60}$/.test(input.autor)) throw new KbError('INVALID_ARGUMENT', 'Filtro de autor inválido');
    // One more than the page says whether there is another one, back to the first commit (SC-2026-027).
    const skip = input.cursor ? Number.parseInt(input.cursor, 10) || 0 : 0;
    const found = await ctx.deps.git.log({ path, since: input.since, limit: input.limit + 1, skip, author: input.autor });
    // Who wrote each commit: by name for everyone, its email only for a reviewer (SC-2026-053, security review).
    const commits = found.slice(0, input.limit).map((commit) => (hasRole(actor.role, 'revisor') ? commit : { ...commit, email: '' }));
    const next_cursor = found.length > input.limit ? String(skip + input.limit) : undefined;
    let diff: { diff: string; truncated: boolean } | undefined;
    if (input.diff) {
      if (!input.id) throw new KbError('INVALID_ARGUMENT', 'El diff requiere el id de una entrada');
      const valid = (await ctx.deps.git.isCommit(input.diff.from)) && (await ctx.deps.git.isCommit(input.diff.to));
      if (!valid) throw new KbError('INVALID_ARGUMENT', 'from y to deben ser commits existentes');
      diff = await ctx.deps.git.diff(input.diff.from, input.diff.to, path, ctx.deps.config.limits.maxDiffBytes);
    }
    return {
      value: {
        ruta: path,
        ...(deletion ? { eliminada: true, eliminada_en: deletion.sha, ultima_version: deletion.parent } : {}),
        commits,
        ...(next_cursor ? { next_cursor } : {}),
        ...(diff ? { diff } : {}),
      },
      // Reading a restricted entry's history (its diff carries the content) is audited, as reading the entry is.
      restricted,
      ...(input.id ? { ids: [input.id] } : {}),
    };
  });
}

/** How far back «Qué cambió desde que se verificó» looks for the last verified version, in commits of the entry. */
const VERIFIED_LOOKBACK = 50;

/**
 * «Qué cambió desde que se verificó» (SC-2026-053), for every role that reads the entry: the last version of it a person
 * verified (the newest commit where its verdict was `verificado`) and the diff from it to today's. Without changes it
 * says so; never verified, it says that too. The same access as reading it: another project's is not found.
 */
export interface VerifiedChange {
  id: string;
  verificada: boolean;
  commit?: string;
  actual?: string;
  fecha_verificacion?: string;
  verificado_por?: string;
  sin_cambios?: boolean;
  diff?: { diff: string; truncated: boolean };
}

export function changeSinceVerified(ctx: ServiceContext, actor: Actor, id: string) {
  return trackOperation<VerifiedChange>(ctx, actor, 'cambio_desde_verificada', 'read', async () => {
    const entry = entryOrThrow(ctx, actor, id);
    const commits = await ctx.deps.git.log({ path: entry.path, limit: VERIFIED_LOOKBACK });
    let verified: { sha: string; frontmatter: Frontmatter } | undefined;
    for (const commit of commits) {
      const raw = await ctx.deps.git.show(commit.sha, entry.path).catch(() => undefined);
      if (raw === undefined) continue;
      const note = parseStoredNote(entry.id, raw);
      if (note.frontmatter['verificacion'] === 'verificado') {
        verified = { sha: commit.sha, frontmatter: note.frontmatter };
        break;
      }
    }
    const restricted = isRestricted(entry);
    if (!verified || !commits[0]) return { value: { id: entry.id, verificada: false }, restricted, ids: [entry.id] };
    const head = commits[0].sha;
    const diff = verified.sha === head ? undefined : await ctx.deps.git.diff(verified.sha, head, entry.path, ctx.deps.config.limits.maxDiffBytes);
    const by = linkTarget(verified.frontmatter['verificado_por']);
    return {
      value: {
        id: entry.id,
        verificada: true,
        commit: verified.sha,
        actual: head,
        ...(typeof verified.frontmatter['fecha_verificacion'] === 'string' ? { fecha_verificacion: verified.frontmatter['fecha_verificacion'] } : {}),
        ...(by ? { verificado_por: by.replace(/^USR-/, '') } : {}),
        sin_cambios: !diff?.diff.trim(),
        ...(diff?.diff.trim() ? { diff } : {}),
      },
      restricted,
      ids: [entry.id],
    };
  });
}

export interface DeletedInput {
  project?: string;
  /** Commits that removed files, per page. */
  limit: number;
  cursor?: string;
}

/** An entry that is no longer in the vault, as the papelera lists it (SC-2026-027). */
export interface DeletedEntry {
  id: string;
  titulo: string;
  tipo: string;
  proyecto?: string;
  eliminada_por: string;
  eliminada_en: string;
  /** The commit that removed it. */
  commit: string;
  /** The approved proposal that removed it, and its reason. */
  propuesta?: string;
  motivo?: string;
}

/** Notes that are not entries a person restores: users have their page, proposals are resolved, indexes are generated. */
const NOT_IN_PAPELERA = new Set(['usuario', 'propuesta', 'indice', 'solicitud']);
const APPROVED_PROPOSAL = /^kb\(revisar\): (PRP-\S+) aprobada/;

/**
 * The entries removed from the vault, newest first, in pages of commits: who removed each one, when, and the reason of
 * the proposal that did it. What exists again (restored, or created with the same ID) and what the actor's projects
 * do not include are left out; an entry removed twice appears once, by its last removal.
 */
export function listDeleted(ctx: ServiceContext, actor: Actor, input: DeletedInput) {
  return trackOperation(ctx, actor, 'ver_eliminadas', 'read', async () => {
    requireRole(actor, 'revisor');
    const folder = input.project ? `Proyectos/${projectSlugOf(projectOrThrow(ctx, actor, input.project))}/` : '';
    const skip = input.cursor ? Number.parseInt(input.cursor, 10) || 0 : 0;
    // The pages before this one are read and left out here (see `deletedPaths`): removals are few next to commits.
    const found = (await ctx.deps.git.deletedPaths({ limit: skip + input.limit + 1, pathspecs: [`:(glob)${folder}**/*.md`] })).slice(skip);
    const results: DeletedEntry[] = [];
    for (const commit of found.slice(0, input.limit)) {
      if (!commit.parent) continue;
      for (const file of commit.paths) {
        const id = file.split('/').pop()!.replace(/\.md$/, '').split(' ')[0]!;
        if (ctx.deps.index.get(id)) continue;
        // Removed, restored and removed again: it is listed once, on whichever page holds its last removal.
        if ((await deletedEntry(ctx, id))?.sha !== commit.sha) continue;
        let note: ParsedNote;
        try {
          note = parseStoredNote(id, await ctx.deps.git.show(commit.parent, file));
        } catch {
          continue;
        }
        const tipo = note.frontmatter['tipo'];
        if (note.frontmatter['id'] !== id || typeof tipo !== 'string' || NOT_IN_PAPELERA.has(tipo)) continue;
        const proyecto = projectOf(id, note);
        if (!canAccessProject(actor, proyecto)) continue;
        const propuesta = APPROVED_PROPOSAL.exec(commit.subject)?.[1];
        const motivo = propuesta ? getSection(ctx.deps.index.get(propuesta)?.body ?? '', 'Motivo')?.trim() : undefined;
        results.push({
          id,
          titulo: typeof note.frontmatter['titulo'] === 'string' ? note.frontmatter['titulo'] : id,
          tipo,
          ...(proyecto ? { proyecto } : {}),
          eliminada_por: commit.author,
          eliminada_en: commit.date,
          commit: commit.sha,
          ...(propuesta ? { propuesta } : {}),
          ...(motivo ? { motivo } : {}),
        });
      }
    }
    const next_cursor = found.length > input.limit ? String(skip + input.limit) : undefined;
    return { value: { results, ...(next_cursor ? { next_cursor } : {}) } };
  });
}

export function validateEntry(ctx: ServiceContext, actor: Actor, input: ValidateInput) {
  return trackOperation(ctx, actor, 'validate_entry', 'read', async () => {
    if (input.id) {
      const entry = entryOrThrow(ctx, actor, input.id);
      const issues = issuesFor(ctx, entry.path, entry);
      const broken = ctx.deps.index.brokenLinks(entry.id).map((link) => ({ field: 'enlaces', message: `enlace roto: ${link}` }));
      return { value: { valid: issues.length + broken.length === 0, errors: [...issues, ...broken], similar: [] as SimilarEntry[] } };
    }
    if (!input.frontmatter) throw new KbError('INVALID_ARGUMENT', 'Indique id o frontmatter (y body)');
    const frontmatter: Frontmatter = { ...input.frontmatter, ...(input.tipo ? { tipo: input.tipo } : {}) };
    const id = typeof frontmatter['id'] === 'string' ? frontmatter['id'] : 'BORRADOR';
    const issues = issuesFor(ctx, `${id}.md`, { frontmatter, body: input.body ?? '' }).filter((issue) => !issue.message.includes('nombre del archivo'));
    const title = input.titulo ?? (typeof frontmatter['titulo'] === 'string' ? frontmatter['titulo'] : '');
    const similar = title ? similarByTitle(ctx, title, { projects: actor.projects }) : [];
    return { value: { valid: issues.length === 0, errors: issues, similar } };
  });
}

// ---------------------------------------------------------------- writes

/**
 * Whether a new entry goes ahead despite its similar ones (SC-2026-035). A candidate with a motive (a title very alike,
 * the same incident, a shared commit) stops it unless the writer says which one it relates to, which goes to
 * `relacionados`, or why it is not the same, which goes to the commit. A plain `true` says neither: it passes only when
 * nothing stops the creation, as before.
 */
export function goAheadDespite(similar: readonly SimilarEntry[], allow: AllowSimilar | undefined): { related?: string; trailers: Record<string, string> } {
  const stopping = similar.filter((candidate) => candidate.motivos.length);
  if (!stopping.length) return { trailers: {} };
  if (allow === undefined || allow === false) {
    throw new KbError('POSSIBLE_DUPLICATE', 'Hay entradas muy similares a esta', { similar }, 'actualizar_o_permitir_similares');
  }
  if (allow === true) {
    throw new KbError(
      'INVALID_ARGUMENT',
      'Hay entradas muy similares a esta: para crearla igual, diga con cuál se relaciona o por qué es distinta (en 20 caracteres o más)',
      { similar },
      'actualizar_o_permitir_similares',
    );
  }
  if ('relacionada_con' in allow) return { related: allow.relacionada_con, trailers: {} };
  const ids = stopping.map((candidate) => candidate.id).join(', ');
  return { trailers: { 'KB-Similar': ids, 'KB-Distinta-Porque': allow.distinta_porque.replace(/\s+/g, ' ').trim() } };
}

/** An agent (MCP) always records `ia`; a person through the CLI or the panel records `humano` unless stated. */
export function originOf(actor: Actor, input: Pick<CreateInput, 'origen'>): 'ia' | 'humano' {
  return actor.agent ? 'ia' : (input.origen ?? 'humano');
}

/** A new entry as `createEntry` would write it: its ID, its path, its note and the similar entries found. */
export interface ComposedEntry {
  id: string;
  path: string;
  title: string;
  note: ParsedNote;
  similar: SimilarEntry[];
  /** What the commit carries besides who and how: why the writer says it is not one of its similar entries. */
  trailers: Record<string, string>;
}

/**
 * Everything `createEntry` settles before writing: the project and the repository, the fields, the ID
 * and the path, the duplicates, the frontmatter and the body, and that the note fits the schema and
 * carries no secret. Nothing is written, and whether the content is sensitive is not asked here: a
 * proposal of creation composes the entry at both ends, to validate it when it is made and to write
 * it when it is approved, by the reviewer (`actor`) and credited to whoever asked (`author`).
 */
/** A change declared resolved carries its evidence; without a pushed commit, the honest state is en-analisis (ADR-020). */
function assertBacked(frontmatter: Frontmatter): void {
  if (!isResolvedChange(frontmatter)) return;
  const missing = missingEvidence(frontmatter);
  if (missing.length) {
    throw new KbError(
      'VALIDATION_FAILED',
      `Un cambio resuelto lleva su evidencia y falta ${missing.join(', ')}; sin un commit subido, el estado real es en-analisis`,
      { faltan: missing },
      'declarar_evidencia',
    );
  }
}

export function composeEntry(ctx: ServiceContext, actor: Actor, input: CreateInput, origin: string, author: Author = actor): ComposedEntry {
  const project = projectOrThrow(ctx, actor, input.project);
  // A retired project takes no new entries (SC-2026-064): it is reopened with a proposal first.
  if (isRetired(project)) {
    throw new KbError(
      'PROJECT_RETIRED',
      `El proyecto ${project.projectCode} está retirado: no recibe entradas nuevas; pida reabrirlo`,
      undefined,
      'proponer_reactivar',
    );
  }
  const fields = { ...(input.campos ?? {}) };
  // The repository comes as a parameter from an agent, or among the fields from the panel; either way it must be one of the project's.
  const fieldRepository = typeof fields['repositorio'] === 'string' ? fields['repositorio'] : undefined;
  const repository = input.repositorio ?? fieldRepository;
  delete fields['repositorio'];
  for (const given of new Set([input.repositorio, fieldRepository])) if (given !== undefined) assertRepositoryOf(ctx, actor, project, given);
  const code = project.projectCode!;
  const projectSlug = projectSlugOf(project);
  const title = input.titulo.trim();
  for (const field of Object.keys(fields)) {
    if (isProtectedField(field) || MANAGED_FIELDS.has(field) || field === 'verificacion' || field === 'titulo') {
      throw new KbError('INVALID_ARGUMENT', `El campo "${field}" lo administra el servidor`);
    }
    if (RELATION_FIELDS.has(field)) {
      throw new KbError('INVALID_ARGUMENT', `Use el parámetro "${field}" (con IDs) en lugar de campos.${field}`);
    }
    if (field === 'estado_cambio' || field === 'estado_decision') {
      throw new KbError('INVALID_ARGUMENT', `Use el parámetro "estado" en lugar de campos.${field}`);
    }
  }
  const stateField = STATE_FIELD[input.tipo];
  if (input.estado !== undefined) {
    if (!stateField) throw new KbError('INVALID_ARGUMENT', `Las entradas de tipo ${input.tipo} no tienen estado`);
    fields[stateField] = input.estado;
  } else if (stateField) {
    // The writer states how far the change or the decision got; the server never assumes it (ADR-017).
    const allowed = stateField === 'estado_cambio' ? CHANGE_STATES : DECISION_STATES;
    throw new KbError(
      'INVALID_ARGUMENT',
      `Falta el estado real de la entrada (${allowed.join(', ')})`,
      { problemas: [{ field: 'estado', message: 'campo obligatorio ausente' }] },
      'corregir_campos',
    );
  }
  for (const text of Object.values(input.secciones ?? {})) assertSize(ctx, text, 'Una sección');

  let id: string;
  let folder: string;
  let moduleLink: string | undefined;
  if (input.tipo === 'modulo') {
    const moduleCode = String(fields['codigo_modulo'] ?? '').toUpperCase();
    if (!MODULE_CODE.test(moduleCode)) throw new KbError('INVALID_ARGUMENT', 'El código del módulo debe tener de 2 a 8 letras o números');
    fields['codigo_modulo'] = moduleCode;
    id = `MOD-${code}-${moduleCode}`;
    folder = folderFor({ type: 'modulo', projectSlug, moduleFolder: slugify(title) });
  } else if (input.tipo === 'opcion') {
    if (!input.modulo) throw new KbError('INVALID_ARGUMENT', 'Una opción requiere el módulo (modulo: MOD-…)');
    const moduleEntry = entryOrThrow(ctx, actor, input.modulo);
    if (moduleEntry.type !== 'modulo' || moduleEntry.projectCode !== code) {
      throw new KbError('INVALID_ARGUMENT', `${input.modulo} no es un módulo del proyecto ${code}`);
    }
    id = `OPC-${code}-${String(moduleEntry.frontmatter['codigo_modulo'])}-${codeSlug(title)}`;
    folder = folderFor({ type: 'opcion', projectSlug, moduleFolder: moduleFolderOf(moduleEntry) });
    moduleLink = linkTo(ctx, actor, moduleEntry.id, ['modulo']);
  } else if (input.tipo === 'arquitectura') {
    id = `ARQ-${code}-${codeSlug(title)}`;
    folder = folderFor({ type: 'arquitectura', projectSlug });
  } else {
    id = recordId(input.tipo, code, now(ctx));
    folder = folderFor({ type: input.tipo, projectSlug });
  }
  if (ctx.deps.index.get(id)) {
    throw new KbError(
      'POSSIBLE_DUPLICATE',
      `Ya existe ${id}`,
      { similar: [{ id, titulo: ctx.deps.index.get(id)!.title, similitud: 1 }] },
      'actualizar_existente',
    );
  }

  const similar = similarEntries(ctx, actor, { title, type: input.tipo, project: code, incidencia: fields['incidencia'], commits: fields['commits'] });
  const { related, trailers } = goAheadDespite(similar, input.allow_similar);

  const frontmatter = { ...baseFrontmatter(ctx, actor, input.tipo, id, title, code, origin, author), ...fields };
  if (moduleLink) frontmatter['modulo'] = moduleLink;
  else if (input.modulo) frontmatter['modulo'] = linkTo(ctx, actor, input.modulo, ['modulo']);
  if (input.afecta?.length) frontmatter['afecta'] = input.afecta.map((target) => linkTo(ctx, actor, target));
  const relations = [...new Set([...(input.relacionados ?? []), ...(related ? [related] : [])])];
  if (relations.length) frontmatter['relacionados'] = relations.map((target) => linkTo(ctx, actor, target));
  if (input.tablas?.length) frontmatter['tablas'] = input.tablas.map((target) => tableLink(ctx, actor, input.tipo, code, target));
  if (CHANGE_TYPES.has(input.tipo)) frontmatter['responsable'] ??= userLink(author);
  if (EVIDENCED_TYPES.has(input.tipo)) {
    // The repository is part of the evidence of a change, kept without credentials (ADR-020).
    if (repository !== undefined) frontmatter['repositorio'] = shownRepoUrl(repository);
    if (isResolvedChange(frontmatter)) frontmatter['fecha_resolucion'] ??= today(ctx);
  }
  // Knowledge names the files it speaks of, in the repository it gives (SC-2026-035): the paths say nothing without it.
  if (CODE_PATH_TYPES.has(input.tipo) && frontmatter['rutas_codigo'] !== undefined && frontmatter['rutas_codigo'] !== null) {
    frontmatter['rutas_codigo'] = codePaths(frontmatter['rutas_codigo']);
    if (repository === undefined) {
      const message = 'Las rutas de código son de un repositorio: indique el repositorio en que están';
      throw new KbError('INVALID_ARGUMENT', message, { problemas: [{ campo: 'repositorio', mensaje: message }] }, 'corregir_campos');
    }
    frontmatter['repositorio'] = shownRepoUrl(repository);
  }
  // A module keeps the repository its code lives in only when it is declared as such, never the one the writer works in (ADR-022).
  if (input.tipo === 'modulo' && fieldRepository !== undefined) frontmatter['repositorio'] = shownRepoUrl(fieldRepository);
  if (input.tipo === 'opcion-nueva') {
    const option = String(fields['opcion'] ?? '');
    if (!option) throw new KbError('INVALID_ARGUMENT', 'Una opción nueva requiere campos.opcion (OPC-…)');
    const optionEntry = entryOrThrow(ctx, actor, option);
    frontmatter['opcion'] = linkTo(ctx, actor, option, ['opcion']);
    frontmatter['modulo'] ??= optionEntry.frontmatter['modulo'];
    frontmatter['fecha_creacion'] ??= today(ctx);
  }
  if (input.tipo === 'conocimiento') frontmatter['subtipo'] ??= 'hallazgo';

  const sections = input.tipo === 'modulo' ? { ...moduleViews(projectSlug, folder, id), ...input.secciones } : input.secciones;
  const note: ParsedNote = { frontmatter, body: buildBody(input.tipo, title, sections) };
  const path = `${folder}/${fileNameFor(input.tipo, id, title)}`;
  assertPathFits(path);
  assertValid(ctx, path, note);
  assertBacked(frontmatter);
  return { id, path, title, note, similar, trailers };
}

/** The index may lag behind the disk: the path of a new entry must be free there too. Called under the write lock. */
export async function assertPathFree(ctx: ServiceContext, path: string): Promise<void> {
  if ((await ctx.deps.repo.read(path)) !== undefined) throw new KbError('POSSIBLE_DUPLICATE', `Ya existe el archivo ${path}`);
}

export function createEntry(ctx: ServiceContext, actor: Actor, input: CreateInput) {
  return trackOperation(ctx, actor, 'create_entry', 'write', async () => {
    requireRole(actor, 'contribuidor');
    const { id, path, title, note, similar, trailers } = composeEntry(ctx, actor, input, originOf(actor, input));
    // Sensitive content is not published by whoever writes it: it is proposed, and a reviewer creates it (ADR-007).
    assertNotSensitive(undefined, note, 'proponer_crear');
    const raw = serializeNote(note.frontmatter, note.body);

    const commit = await ctx.mutex.run(async () => {
      await assertPathFree(ctx, path);
      return writeAndCommit(ctx, actor, [{ path, raw }], `kb(crear): ${id} ${title}`, 'crear', trailers);
    });
    return { value: { id, ruta: path, version: contentVersion(raw), commit, similar }, ids: [id], commit };
  });
}

/** The card of the project an entry belongs to, by the link in its frontmatter. */
function projectCardOf(ctx: ServiceContext, actor: Actor, frontmatter: Frontmatter): Entry {
  return projectOrThrow(ctx, actor, projectCodeFromId(linkTarget(frontmatter['proyecto']) ?? '') ?? '');
}

/**
 * What changing the state of a change asks for: leaving resuelto or descartado, or entering descartado,
 * is explained with the reason (it goes to the history); entering resuelto dates the resolution and
 * leaving it undates it, unless the writer set the date in the same update (ADR-020).
 */
function settleStateChange(ctx: ServiceContext, previous: Frontmatter, next: Frontmatter, setFields: ReadonlySet<string>, motivo: string | undefined): void {
  const before = previous['estado_cambio'];
  const after = next['estado_cambio'];
  if (before === after) return;
  if (isChangeOfMind(before, after) && !motivo?.trim()) {
    throw new KbError('INVALID_ARGUMENT', `Pasar de ${String(before)} a ${String(after)} se explica: falta el motivo`, undefined, 'indicar_motivo');
  }
  if (setFields.has('fecha_resolucion')) return;
  if (after === 'resuelto') next['fecha_resolucion'] = today(ctx);
  else if (before === 'resuelto') delete next['fecha_resolucion'];
}

/** The project of a note, by the link in its frontmatter. */
function projectCodeOf(frontmatter: Frontmatter): string | undefined {
  return projectCodeFromId(linkTarget(frontmatter['proyecto']) ?? '');
}

/**
 * A link in `tablas`: from an entry of a type that names the tables it touches, to a table of the map of the
 * database of its own project (ADR-024).
 */
function tableLink(ctx: ServiceContext, actor: Actor, type: unknown, projectCode: string | undefined, id: string): string {
  if (typeof type !== 'string' || !TABLE_LINK_TYPES.has(type)) {
    throw new KbError('INVALID_ARGUMENT', `Las entradas de tipo ${String(type)} no enlazan tablas de la base de datos`);
  }
  const target = entryOrThrow(ctx, actor, id);
  if (target.type !== 'tabla' || target.projectCode !== projectCode) {
    throw new KbError('INVALID_ARGUMENT', `${id} no es una tabla del mapa de la base de datos del proyecto ${projectCode ?? '(sin proyecto)'}`);
  }
  return linkTo(ctx, actor, id);
}

/** In a `tabla` note, what `kb bd importar` writes: the next import would overwrite any other edit (ADR-024). */
function assertNotGenerated(note: ParsedNote, operation: UpdateOperation): void {
  if (note.frontmatter['tipo'] !== 'tabla') return;
  let part: string | undefined;
  if (operation.op === 'set_field' && TABLE_GENERATED_FIELDS.has(operation.campo)) part = operation.campo;
  if (operation.op === 'replace_section' || operation.op === 'append_section') {
    const wanted = normalizeTitle(operation.seccion);
    if (TABLE_GENERATED_SECTIONS.some((title) => normalizeTitle(title) === wanted)) part = operation.seccion;
  }
  if (part !== undefined) {
    throw new KbError(
      'INVALID_ARGUMENT',
      `"${part}" lo escribe la importación del mapa de la base de datos (kb bd importar); lo propio va en Descripción o Notas`,
    );
  }
}

/**
 * A reviewer's verdict on an entry of the queue (SC-2026-019): who, when and the note of what was checked, for the three of
 * them. Whoever wrote the entry or edited it last does not mark it verified; it may return it or mark it unverifiable.
 * A verdict on the entry itself replaces the acceptance of its group (SC-2026-018).
 */
/**
 * The note of a verdict with the answers to the checklist of its type (SC-2026-062). To verify, every point is answered
 * and none with «No»: a «No» says the entry is not ready, and it is returned instead. The answers go in the note, so the
 * entry and its history keep them.
 */
function noteWithChecklist(
  ctx: ServiceContext,
  type: string,
  verdict: { veredicto: Verdict; nota: string; control?: Array<{ punto: string; respuesta: ControlAnswer }> | undefined },
  note: string,
): string {
  const list = checklistOf(ctx.deps.config, type);
  const answers = verdict.control ?? [];
  if (verdict.veredicto === 'verificado' && list.length) {
    const refuse = (message: string) => new KbError('INVALID_ARGUMENT', message, { problemas: [{ campo: 'control', mensaje: message }] });
    const missing = list.filter((point) => !answers.some((answer) => answer.punto === point));
    if (missing.length)
      throw refuse(`Para verificar, responda cada punto de la lista de control de ${type}: falta ${missing.map((point) => `«${point}»`).join(', ')}`);
    const unknown = answers.filter((answer) => !list.includes(answer.punto));
    if (unknown.length) throw refuse(`${unknown.map((answer) => `«${answer.punto}»`).join(', ')} no está en la lista de control de ${type}`);
    const no = answers.filter((answer) => answer.respuesta === 'no');
    if (no.length) {
      throw refuse(`${no.map((answer) => `«${answer.punto}»`).join(', ')} tiene «No»: la entrada no se verifica así; devuélvala diciendo qué falta`);
    }
  }
  if (!answers.length) return note;
  const ordered = list.length ? list.flatMap((point) => answers.filter((answer) => answer.punto === point)) : answers;
  const rest = answers.filter((answer) => !ordered.includes(answer));
  const text = `${note}\n\nLista de control: ${[...ordered, ...rest].map((answer) => `${answer.punto}: ${CONTROL_ANSWER_TEXT[answer.respuesta]}`).join('; ')}.`;
  if (text.length > VERDICT_NOTE.max) {
    const message = `La nota y la lista de control pasan de ${VERDICT_NOTE.max} caracteres: acorte la nota`;
    throw new KbError('INVALID_ARGUMENT', message, { problemas: [{ campo: 'nota', mensaje: message }] });
  }
  return text;
}

function applyVerdict(
  ctx: ServiceContext,
  actor: Actor,
  frontmatter: Frontmatter,
  verdict: { veredicto: Verdict; nota: string; control?: Array<{ punto: string; respuesta: ControlAnswer }> | undefined },
): void {
  requireRole(actor, 'revisor');
  requirePerson(actor);
  const type = String(frontmatter['tipo']);
  if (!VERIFIABLE_TYPES.includes(type as EntryType)) throw new KbError('INVALID_ARGUMENT', `Las entradas de tipo ${type} no se verifican`);
  const note = verdict.nota.trim();
  if (note.length < VERDICT_NOTE.min || note.length > VERDICT_NOTE.max) {
    const message = `La nota dice qué se comprobó: de ${VERDICT_NOTE.min} a ${VERDICT_NOTE.max} caracteres`;
    throw new KbError('INVALID_ARGUMENT', message, { problemas: [{ campo: 'nota', mensaje: message }] });
  }
  const me = `USR-${actor.user}`;
  const own = [frontmatter['creado_por'], frontmatter['actualizado_por']].some((link) => linkTarget(link) === me);
  if (verdict.veredicto === 'verificado' && own) {
    throw new KbError(
      'OWN_ENTRY',
      'Quien escribió la entrada o la editó por última vez no la verifica: puede devolverla o marcarla no verificable, y la verifica otro revisor',
    );
  }
  const recorded = noteWithChecklist(ctx, type, verdict, note);
  delete frontmatter['verificacion_grupo'];
  frontmatter['verificacion'] = verdict.veredicto;
  frontmatter['verificado_por'] = userLink(actor);
  frontmatter['fecha_verificacion'] = today(ctx);
  frontmatter['nota_verificacion'] = recorded;
}

/** Whether the actor may edit an entry of this type: the administrator, or anyone outside the types the administrator manages. */
export function assertEditable(actor: Actor, entry: Entry): void {
  if (NOT_AGENT_EDITABLE.has(entry.type) && !hasRole(actor.role, 'admin')) {
    throw new KbError('FORBIDDEN', `Las entradas de tipo ${entry.type} las administra el administrador`);
  }
}

/** What field and section operations make of a note; the rules that look at the result as a whole come after (`settleUpdate`). */
export function applyOperations(ctx: ServiceContext, actor: Actor, note: ParsedNote, operations: UpdateOperation[]): ParsedNote {
  const frontmatter: Frontmatter = structuredClone(note.frontmatter);
  let body = note.body;
  for (const operation of operations) {
    assertNotGenerated(note, operation);
    switch (operation.op) {
      case 'set_field': {
        const { campo, valor } = operation;
        if (isProtectedField(campo) || MANAGED_FIELDS.has(campo) || campo === 'opcion') {
          throw new KbError('INVALID_ARGUMENT', `El campo "${campo}" no se puede modificar`);
        }
        if (isRestrictionField(campo))
          throw new KbError(
            'SENSITIVE_CHANGE',
            `El campo "${campo}" cambia solo con una propuesta de restringir o quitar la restricción, que aprueba un revisor`,
            undefined,
            'proponer_restringir',
          );
        if (campo === 'titulo')
          throw new KbError('SENSITIVE_CHANGE', 'Cambiar el título es un cambio sensible: necesita una propuesta de renombre', undefined, 'proponer_renombrar');
        if (campo === 'modulo')
          throw new KbError('SENSITIVE_CHANGE', 'Cambiar el módulo es un cambio sensible: necesita una propuesta de mover', undefined, 'proponer_mover');
        // A project is retired with its guided closing, and comes back with a proposal (SC-2026-064).
        if (campo === 'estado_proyecto' && valor === 'retirado' && frontmatter['estado_proyecto'] !== 'retirado') {
          throw new KbError('SENSITIVE_CHANGE', 'Un proyecto se retira con «Cerrar el proyecto», que revisa lo pendiente y pide la nota de cierre');
        }
        if (campo === 'estado_proyecto' && frontmatter['estado_proyecto'] === 'retirado' && valor !== 'retirado') {
          throw new KbError(
            'SENSITIVE_CHANGE',
            'Un proyecto retirado vuelve con una propuesta de reactivarlo, que aprueba otra persona',
            undefined,
            'proponer_reactivar',
          );
        }
        // A move to or from a retired state has a proposal of its own (SC-2026-022).
        if (campo === 'estado' && valor === 'archivado')
          throw new KbError(
            'SENSITIVE_CHANGE',
            'Archivar una entrada es un cambio sensible: necesita una propuesta de archivar',
            undefined,
            'proponer_archivar',
          );
        if (campo === 'estado' && valor === 'obsoleto')
          throw new KbError('SENSITIVE_CHANGE', 'Retirar una entrada es un cambio sensible: necesita una propuesta de retirar', undefined, 'proponer_retirar');
        if (campo === 'estado' && INACTIVE_STATES.has(String(frontmatter['estado'])) && !INACTIVE_STATES.has(String(valor)))
          throw new KbError(
            'SENSITIVE_CHANGE',
            'Sacar una entrada de obsoleto o archivado es un cambio sensible: necesita una propuesta de reactivar',
            undefined,
            'proponer_reactivar',
          );
        // The code paths of knowledge, as when creating it (SC-2026-035).
        if (campo === 'rutas_codigo' && valor !== null && CODE_PATH_TYPES.has(String(frontmatter['tipo']))) {
          frontmatter['rutas_codigo'] = codePaths(valor);
          break;
        }
        // The repository must be one of the project's, as when creating, and is kept without credentials.
        if (campo === 'repositorio' && valor !== null) {
          const type = String(frontmatter['tipo']);
          if (!REPOSITORY_FIELD_TYPES.has(type)) throw new KbError('INVALID_ARGUMENT', `Las entradas de tipo ${type} no llevan repositorio`);
          if (typeof valor !== 'string') throw new KbError('INVALID_ARGUMENT', 'El campo "repositorio" es la URL del remoto git, en texto');
          assertRepositoryOf(ctx, actor, projectCardOf(ctx, actor, frontmatter), valor);
          frontmatter['repositorio'] = shownRepoUrl(valor);
          break;
        }
        // The repositories of a project's card, as when creating it (SC-2026-015): the one form of an address, and none
        // that the card of another project lists.
        if (campo === 'repositorios' && valor !== null) {
          if (!Array.isArray(valor) || valor.some((value) => typeof value !== 'string')) {
            throw new KbError('INVALID_ARGUMENT', 'El campo "repositorios" es una lista de direcciones https de repositorios');
          }
          const repositorios = (valor as string[]).map(checkRepoUrl);
          assertRepositoriesFree(ctx, actor, repositorios, String(frontmatter['id']));
          frontmatter['repositorios'] = repositorios;
          break;
        }
        // A list of links gets the checks of add_relation (existence, access, canonical form); this is how a relation is removed.
        if (RELATION_FIELDS.has(campo) && valor !== null) {
          if (!Array.isArray(valor)) {
            throw new KbError('INVALID_ARGUMENT', `El campo "${campo}" es una lista de enlaces a entradas`, undefined, 'usar_relacion');
          }
          frontmatter[campo] = valor.map((value) => {
            // One of a project the user does not have reads as one that does not exist (SC-2026-041): the same text.
            const missing = () => new KbError('NOT_FOUND', `No existe la entrada enlazada en "${campo}": ${value}`);
            const id = ctx.deps.index.resolveLink(linkTarget(value) ?? value);
            if (!id) throw missing();
            try {
              return campo === 'tablas' ? tableLink(ctx, actor, frontmatter['tipo'], projectCodeOf(frontmatter), id) : linkTo(ctx, actor, id);
            } catch (error) {
              if (error instanceof KbError && error.code === 'NOT_FOUND') throw missing();
              throw error;
            }
          });
          break;
        }
        // The area of a project is one of the configuration's, and who keeps a document up to date an active person (SC-2026-049).
        if (campo === 'area' && valor !== null && frontmatter['tipo'] === 'proyecto') {
          frontmatter['area'] = checkArea(ctx, valor);
          break;
        }
        // Who reviews what is new of a project, and its substitute (SC-2026-052): reviewers of it.
        if ((campo === 'revisor_titular' || campo === 'revisor_suplente') && valor !== null && frontmatter['tipo'] === 'proyecto') {
          frontmatter[campo] = reviewerLink(ctx, valor, String(frontmatter['codigo'] ?? ''), campo);
          break;
        }
        if (campo === 'responsable' && valor !== null && frontmatter['tipo'] === 'documento') {
          frontmatter['responsable'] = personLink(ctx, valor);
          break;
        }
        // The verdict says what was checked (SC-2026-019): it is given with set_verdict and its note, never as a field.
        if (campo === 'verificacion') {
          throw new KbError('INVALID_ARGUMENT', 'El veredicto se da con la operación set_verdict, con una nota de lo que se comprobó');
        }
        if (valor === null) delete frontmatter[campo];
        else frontmatter[campo] = valor;
        break;
      }
      case 'set_verdict':
        applyVerdict(ctx, actor, frontmatter, operation);
        break;
      case 'replace_section':
        assertSize(ctx, operation.contenido, 'El contenido');
        body = replaceSection(body, operation.seccion, operation.contenido);
        break;
      case 'append_section':
        assertSize(ctx, operation.contenido, 'El contenido');
        body = appendToSection(body, operation.seccion, operation.contenido);
        break;
      case 'add_relation': {
        const link =
          operation.campo === 'tablas'
            ? tableLink(ctx, actor, frontmatter['tipo'], projectCodeOf(frontmatter), operation.destino_id)
            : linkTo(ctx, actor, operation.destino_id);
        const current = Array.isArray(frontmatter[operation.campo]) ? (frontmatter[operation.campo] as string[]) : [];
        const targetId = operation.destino_id;
        const already = current.some((value) => ctx.deps.index.resolveLink(linkTarget(value) ?? '') === targetId);
        if (!already) frontmatter[operation.campo] = [...current, link];
        break;
      }
    }
  }
  return { frontmatter, body };
}

/**
 * The rules of an edit that look at the note as it is left: back to the queue if it claims something new (ADR-020), who
 * edited it, the schema, what a change of state asks for and, if the state or the evidence was touched, the evidence it
 * shows. `setFields` are the fields the edit set; `motivo`, why. An approved proposal goes through the same (SC-2026-022).
 */
export function settleUpdate(
  ctx: ServiceContext,
  actor: Actor,
  path: string,
  previous: ParsedNote,
  next: ParsedNote,
  setFields: ReadonlySet<string>,
  motivo: string | undefined,
): void {
  if (needsReverification(previous, next)) resetVerification(next.frontmatter);
  touch(ctx, actor, next.frontmatter);
  assertValid(ctx, path, next);
  // The state is valid by now: what it asks for comes after the schema, as when creating.
  settleStateChange(ctx, previous.frontmatter, next.frontmatter, setFields, motivo);
  // A change resolved before the rule keeps being completed by sections; once its state or evidence is touched, it shows its evidence.
  if ([...setFields].some((field) => EVIDENCE_TOUCH.has(field))) assertBacked(next.frontmatter);
}

/** The fields an edit sets with set_field. */
export function fieldsSetBy(operations: readonly UpdateOperation[]): Set<string> {
  return new Set(operations.flatMap((operation) => (operation.op === 'set_field' ? [operation.campo] : [])));
}

export function updateEntry(ctx: ServiceContext, actor: Actor, input: UpdateInput) {
  // A verdict goes alone (SC-2026-019): it is not an edit of the content, and its audit line names it.
  const verdict = input.operaciones.find((operation) => operation.op === 'set_verdict');
  return trackOperation(ctx, actor, verdict ? 'verificar_entrada' : 'update_entry', 'write', async () => {
    requireRole(actor, 'contribuidor');
    if (input.operaciones.length === 0) throw new KbError('INVALID_ARGUMENT', 'Indique al menos una operación');
    if (input.operaciones.length > ctx.deps.config.limits.maxOperations) throw new KbError('TOO_LARGE', 'Demasiadas operaciones en una sola actualización');
    if (verdict && input.operaciones.length > 1) throw new KbError('INVALID_ARGUMENT', 'El veredicto va solo, sin otros cambios en la misma actualización');
    const entry = entryOrThrow(ctx, actor, input.id);
    if (!verdict) assertEditable(actor, entry);
    if (entry.type === 'proyecto') requireRole(actor, 'revisor');
    // Commits that are not on their branch are not verified (SC-2026-020).
    if (verdict?.veredicto === 'verificado') assertEvidenceFound(ctx, entry);

    const result = await ctx.mutex.run(async () => {
      const raw = await ctx.deps.repo.read(entry.path);
      if (raw === undefined) throw new KbError('NOT_FOUND', `La entrada ${entry.id} ya no existe`);
      const current = contentVersion(raw);
      assertVersion(current, input.expected_version);
      const previous = parseStoredNote(entry.id, raw);
      const next = applyOperations(ctx, actor, previous, input.operaciones);
      if (serializeNote(next.frontmatter, next.body) === serializeNote(previous.frontmatter, previous.body)) {
        return { version: current, commit: undefined, sin_cambios: true };
      }
      if (verdict) {
        // Who edited the entry last stays as it was: that is whom the rule of the own entry looks at. A verdict is
        // not a sensitive change: a reviewer who reads a restricted note verifies it.
        assertValid(ctx, entry.path, next);
        const updated = serializeNote(next.frontmatter, next.body);
        const files = [{ path: entry.path, raw: updated, before: raw }];
        const commit = await writeAndCommit(ctx, actor, files, `kb(verificar): ${entry.id} ${entry.title} (${verdict.veredicto})`, 'verificar');
        // The verdict attends what consumers reported of the entry (SC-2026-034): it leaves the queue.
        await ctx.usage.closeReports(entry.id, actor.user, now(ctx).toISOString());
        return { version: contentVersion(updated), commit, sin_cambios: false };
      }
      settleUpdate(ctx, actor, entry.path, previous, next, fieldsSetBy(input.operaciones), input.motivo);
      assertNotSensitive(previous, next);
      const updated = serializeNote(next.frontmatter, next.body);
      const files = [{ path: entry.path, raw: updated, before: raw }];
      const commit = await writeAndCommit(ctx, actor, files, `kb(actualizar): ${entry.id} ${entry.title}`, 'actualizar', motivoTrailer(input.motivo));
      return { version: contentVersion(updated), commit, sin_cambios: false };
    });
    return {
      value: { id: entry.id, ruta: entry.path, ...result },
      ids: [entry.id],
      commit: result.commit,
      ...(verdict ? { verdict: verdict.veredicto } : {}),
    };
  });
}

/**
 * The attachment of a document as it was at `commit`, byte for byte, only if its sum is the one its note recorded then
 * (SC-2026-029): a note restored without its file names a file that is not there, or describes another one.
 */
async function attachmentAt(ctx: ServiceContext, commit: string, path: string, frontmatter: Frontmatter): Promise<Buffer> {
  if (!namesOwnAttachment(frontmatter)) {
    throw new KbError('ATTACHMENT_NOT_IN_HISTORY', 'La ficha de esa versión nombra un archivo fuera de su carpeta doc/: el documento no vuelve a ella');
  }
  const name = path.slice(path.lastIndexOf('/') + 1);
  const bytes = await ctx.deps.git.showBytes(commit, path).catch(() => undefined);
  if (!bytes) throw new KbError('ATTACHMENT_NOT_IN_HISTORY', `El archivo de esa versión (${name}) no está en el historial: el documento no vuelve a ella`);
  if (createHash('sha256').update(bytes).digest('hex') !== frontmatter['sha256']) {
    throw new KbError('ATTACHMENT_NOT_IN_HISTORY', `El archivo de esa versión (${name}) no es el que registró su ficha: el documento no vuelve a ella`);
  }
  return bytes;
}

/**
 * What a document's attachment becomes when the document goes back to `commit`: the file of that version, written
 * with its name; and, when the current one has another name, the current one removed, as a new version does.
 */
async function restoredAttachment(ctx: ServiceContext, commit: string, notePath: string, current: Frontmatter, restored: Frontmatter): Promise<VaultWrite[]> {
  const path = documentFilePath({ path: notePath, frontmatter: restored });
  const bytes = await attachmentAt(ctx, commit, path, restored);
  // The current file may be removed below: never one outside the note's own folder.
  if (!namesOwnAttachment(current)) {
    throw new KbError(
      'WRITE_FAILED',
      'La ficha vigente nombra un archivo fuera de su carpeta doc/: corríjala antes de volver a una versión',
      undefined,
      'avisar_administrador',
    );
  }
  const currentPath = documentFilePath({ path: notePath, frontmatter: current });
  const currentBytes = await ctx.deps.repo.readBytes(currentPath);
  const before = currentBytes ? { before: currentBytes } : {};
  if (path === currentPath) return [{ path, raw: bytes, ...before }];
  if ((await ctx.deps.repo.readBytes(path)) !== undefined) {
    throw new KbError('WRITE_FAILED', `La ruta ${path} ya está ocupada por otro archivo; el adjunto no se restaura encima`, undefined, 'avisar_administrador');
  }
  return [
    { path, raw: bytes },
    { path: currentPath, ...before },
  ];
}

export function restoreVersion(ctx: ServiceContext, actor: Actor, input: RestoreInput) {
  return trackOperation(ctx, actor, 'restore_version', 'write', async () => {
    requireRole(actor, 'admin');
    const live = liveEntry(ctx, actor, input.id);
    if (live) return restoreLiveEntry(ctx, actor, live, input);
    const deletion = await deletedEntry(ctx, input.id);
    if (!deletion) throw new KbError('NOT_FOUND', `No existe la entrada ${input.id}`);
    return restoreDeletedEntry(ctx, actor, deletion, input);
  });
}

/** An entry that exists goes back to a commit of its choice, under its optimistic lock. */
async function restoreLiveEntry(ctx: ServiceContext, actor: Actor, entry: Entry, input: RestoreInput) {
  const { commit, expected_version: expected } = input;
  if (commit === undefined) throw new KbError('INVALID_ARGUMENT', `La entrada ${entry.id} existe: indique el commit cuyo contenido quiere restaurar`);
  if (expected === undefined) {
    throw new KbError('INVALID_ARGUMENT', `La entrada ${entry.id} existe: indique su versión actual para no pisar un cambio ajeno`, undefined, 'releer');
  }
  if (!(await ctx.deps.git.isCommit(commit))) throw new KbError('INVALID_ARGUMENT', `${commit} no es un commit del historial`);
  const result = await ctx.mutex.run(async () => {
    const raw = await ctx.deps.repo.read(entry.path);
    if (raw === undefined) throw new KbError('NOT_FOUND', `La entrada ${entry.id} ya no existe`);
    assertVersion(contentVersion(raw), expected);
    let old: string;
    try {
      old = await ctx.deps.git.show(commit, entry.path);
    } catch {
      throw new KbError('NOT_FOUND', `La entrada no existía en ${commit}`);
    }
    const restored = parseStoredNote(entry.id, old);
    if (restored.frontmatter['id'] !== entry.id) throw new KbError('INVALID_ARGUMENT', 'La versión indicada corresponde a otra entrada');
    // Its content comes back; the restriction stays the one it has today (SC-2026-041).
    keepRestriction(restored.frontmatter, parseStoredNote(entry.id, raw).frontmatter);
    // The verdict a restored version carries was given at another time: a reviewer checks it again (ADR-020).
    resetVerification(restored.frontmatter);
    touch(ctx, actor, restored.frontmatter);
    assertValid(ctx, entry.path, restored);
    const updated = serializeNote(restored.frontmatter, restored.body);
    const files: VaultWrite[] = [{ path: entry.path, raw: updated, before: raw }];
    if (entry.type === 'documento')
      files.push(...(await restoredAttachment(ctx, commit, entry.path, parseStoredNote(entry.id, raw).frontmatter, restored.frontmatter)));
    const sha = await writeAndCommit(ctx, actor, files, `kb(restaurar): ${entry.id} desde ${commit.slice(0, 8)}`, 'restaurar', motivoTrailer(input.motivo));
    return { commit: sha, version: contentVersion(updated) };
  });
  // A document back to a version has the text of that version's file (SC-2026-068).
  if (entry.type === 'documento') await indexDocumentText(ctx, entry.id);
  return { value: { id: entry.id, ruta: entry.path, ...result }, ids: [entry.id], commit: result.commit };
}

/**
 * An entry the index no longer has comes back to its original path, from the commit asked for or from
 * the last one where it existed, with the attachment that was removed alongside it. There is no current
 * version to lock on; the path must be free.
 */
async function restoreDeletedEntry(ctx: ServiceContext, actor: Actor, deletion: Deletion, input: RestoreInput) {
  const commit = input.commit ?? deletion.parent;
  if (input.commit !== undefined && !(await ctx.deps.git.isCommit(input.commit))) {
    throw new KbError('INVALID_ARGUMENT', `${input.commit} no es un commit del historial`);
  }
  const result = await ctx.mutex.run(async () => {
    let old: string;
    try {
      old = await ctx.deps.git.show(commit, deletion.path);
    } catch {
      throw new KbError('NOT_FOUND', `La entrada no existía en ${commit}`);
    }
    const restored = parseStoredNote(input.id, old);
    if (restored.frontmatter['id'] !== input.id) throw new KbError('INVALID_ARGUMENT', 'La versión indicada corresponde a otra entrada');
    // Access before anything that names its path (SC-2026-041).
    requireEntryProject(actor, input.id, projectOf(input.id, restored));
    if ((await ctx.deps.repo.read(deletion.path)) !== undefined) {
      throw new KbError(
        'WRITE_FAILED',
        `La ruta ${deletion.path} ya está ocupada por otro archivo; la entrada eliminada no se restaura encima`,
        undefined,
        'avisar_administrador',
      );
    }
    // Its content comes back; the restriction stays the one of its last version (SC-2026-041).
    const last = commit === deletion.parent ? restored : parseStoredNote(input.id, await ctx.deps.git.show(deletion.parent, deletion.path));
    keepRestriction(restored.frontmatter, last.frontmatter);
    resetVerification(restored.frontmatter);
    touch(ctx, actor, restored.frontmatter);
    assertValid(ctx, deletion.path, restored);
    const updated = serializeNote(restored.frontmatter, restored.body);
    const files: VaultWrite[] = [{ path: deletion.path, raw: updated }];
    // A document's attachment went with its note and comes back with it, byte for byte, from the same commit.
    if (typeof restored.frontmatter['archivo'] === 'string' && restored.frontmatter['archivo']) {
      const attachment = documentFilePath({ path: deletion.path, frontmatter: restored.frontmatter });
      if ((await ctx.deps.repo.readBytes(attachment)) !== undefined) {
        throw new KbError(
          'WRITE_FAILED',
          `La ruta ${attachment} ya está ocupada por otro archivo; el adjunto no se restaura encima`,
          undefined,
          'avisar_administrador',
        );
      }
      files.push({ path: attachment, raw: await attachmentAt(ctx, commit, attachment, restored.frontmatter) });
    }
    const sha = await writeAndCommit(ctx, actor, files, `kb(restaurar): ${input.id} desde ${commit.slice(0, 8)}`, 'restaurar', motivoTrailer(input.motivo));
    return { commit: sha, version: contentVersion(updated) };
  });
  return { value: { id: input.id, ruta: deletion.path, ...result }, ids: [input.id], commit: result.commit };
}
