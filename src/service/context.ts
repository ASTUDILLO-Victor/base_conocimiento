import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { canAccessProject, hasRole, type Actor, type Role } from '../access/roles.ts';
import type { KbConfig } from '../config.ts';
import { isoDate, PROJECT_CODE } from '../knowledge/ids.ts';
import { NoteFormatError, noteName, parseNote, serializeNote, wikilink, type ParsedNote } from '../knowledge/note.ts';
import { classifyChange } from '../knowledge/sensitivity.ts';
import { type Entry, type EntryType, type Frontmatter, VERIFIABLE_TYPES } from '../knowledge/types.ts';
import { validateNote, type ValidationIssue } from '../knowledge/validation.ts';
import { contributionsBody } from '../knowledge/views.ts';
import { fileNameFor, folderFor } from '../knowledge/layout.ts';
import { type GitProblem, GitTimeoutError } from '../vault/git.ts';
import { relativePathIssues } from '../vault/paths.ts';
import { toEntry, type LoadProblem } from '../vault/repository.ts';
import { KbError, type Suggestion } from './errors.ts';
import { PasswordHasher } from '../access/passwords.ts';
import type { AccountPort, AuditPort, GitPort, IndexPort, OAuthPort, UserPort, VaultPort } from './ports.ts';
import type { SupervisorLink } from '../supervisor/protocol.ts';
import { RejectedTokens } from './rejected-tokens.ts';
import { currentRequestId } from './request-context.ts';
import { UploadTickets } from './upload-tickets.ts';
import type { CodeVersion } from '../backup/codigo.ts';
import { BUILDER_STATE_FILE, BuilderStateFile } from '../graph/builder-state.ts';
import { GRAPH_CONFIG_FILE, GraphConfigFile } from '../graph/config.ts';
import { GRAPHS_DIR, GraphStore } from '../graph/store.ts';
import { KIT_ACTIVITY_FILE, KitActivity } from '../kit/activity.ts';
import { UsageStore } from '../usage/usage.ts';
import { EVIDENCE_FILE, EvidenceCache } from '../knowledge/evidence-cache.ts';
import { INTEGRATION_FILE, IntegrationCache } from '../knowledge/integration-cache.ts';
import type { QuestionBody } from '../builder/ipc.ts';
import { BACKUP_HISTORY_FILE, BackupHistory, type BackupRuntime } from '../backup/historial.ts';

export interface ServiceDeps {
  config: KbConfig;
  repo: VaultPort;
  git: GitPort;
  index: IndexPort;
  audit: AuditPort;
  users: UserPort;
  /** Passwords and panel sessions; absent with `usuarios.json`. */
  accounts?: AccountPort;
  /** OAuth clients and tokens, next to the accounts; absent with `usuarios.json`. */
  oauth?: OAuthPort;
  /** Checks passwords; a test passes cheaper parameters. */
  passwords?: PasswordHasher;
  /** The code graphs; by default in `<configDir>/grafos`. */
  graphs?: GraphStore;
  /**
   * What code this server runs (SC-2026-037), read once when it starts: a commit that reaches its folder
   * later is not what runs until the next start. Absent in a one-shot command.
   */
  code?: CodeVersion;
  now?: () => Date;
  /**
   * Who answers a question for the builder (SC-2026-020): by default the builder the server runs. A test answers in
   * this same process, with the builder's own code over local repositories.
   */
  askBuilder?: (question: QuestionBody, timeoutMs: number) => Promise<unknown>;
  /**
   * The supervisor that started this server (SC-2026-023): what restarts it and keeps its secrets. Absent when the
   * server was started by hand.
   */
  supervisor?: SupervisorLink;
  /**
   * The backup the server makes itself (SC-2026-025): its passphrase, only in memory (from the supervisor, or from
   * KB_RESPALDO_CLAVE when started by hand); the environment where the password of the accounts' database is read for
   * their export; the folder of the server's code, which travels too; where the copy is assembled before encrypting;
   * and how that clear copy is removed, which the tests make fail (SC-2026-048).
   */
  backups?: { passphrase?: string; env?: NodeJS.ProcessEnv; codeDir?: string; tmpdir?: string; removeFolder?: (folder: string) => Promise<void> };
}

/** Serializes the vault writes: one at a time, in arrival order, failures included. */
export class Mutex {
  private tail: Promise<unknown> = Promise.resolve();

  run<T>(task: () => Promise<T>): Promise<T> {
    const result = this.tail.then(task, task);
    this.tail = result.catch(() => undefined);
    return result;
  }
}

/**
 * What Salud keeps between requests (SC-2026-031): the last report of the vault, the SHA-256 of each attachment while
 * its size and date do not change, and the edits `git status` found a moment ago.
 */
export interface HealthMemory {
  /** The last report, the commit it was made at and when (ms). */
  report?: { value: unknown; head: string; at: number };
  /** The report being made now: a second request waits for it instead of making another one. */
  running?: Promise<unknown>;
  sums: Map<string, { size: number; mtimeMs: number; sha256: string }>;
  /** What `git status` found, when, and at which commit: a commit (a sync, a write) makes it old at once. */
  pending?: { paths: string[]; at: number; head: string };
}

/** What the server knows about the vault it serves. */
export interface ServiceState {
  /** Commit the index was built from; every response and audit line names it. */
  head: string;
  problems: LoadProblem[];
  /** When the last check for manual edits finished (ISO 8601); absent until the first one. */
  lastSync?: string;
  /** When `start()` loaded the vault (ISO 8601). */
  startedAt?: string;
  /** Why git refuses commits right now (a merge half done, a stale lock…), as the last check found it. */
  vaultProblem?: GitProblem;
  /** Why the last attempt to commit manual edits failed; cleared by the next one that works. */
  syncError?: string;
  /** Since when the accounts database does not answer (SC-2026-041), as the check of every minute found it. */
  accountsDown?: { since: string; detail: string };
}

/** Counts the operations in flight, so a server can wait for the last one, audit line included, before it stops. */
export class Inflight {
  private count = 0;
  private waiters: Array<() => void> = [];

  enter(): void {
    this.count++;
  }

  leave(): void {
    this.count--;
    if (this.count > 0) return;
    const waiters = this.waiters;
    this.waiters = [];
    for (const wake of waiters) wake();
  }

  /** Resolves once nothing is running; at once when nothing is. */
  idle(): Promise<void> {
    return this.count === 0 ? Promise.resolve() : new Promise((resolve) => this.waiters.push(resolve));
  }
}

/**
 * Shared by every use case: the adapters, the write lock, the operations in flight, the rejected tokens,
 * the password checks (one limit for the whole process) and the served state.
 */
export interface ServiceContext {
  readonly deps: ServiceDeps;
  readonly mutex: Mutex;
  readonly inflight: Inflight;
  readonly rejected: RejectedTokens;
  readonly passwords: PasswordHasher;
  /** The upload tickets of `/kb:doc`, in memory (ADR-023). */
  readonly uploads: UploadTickets;
  /** The code graphs of the projects (ADR-025), outside the vault. */
  readonly graphs: GraphStore;
  /** What the builder graphs, next to the graphs (SC-2026-002). */
  readonly graphConfig: GraphConfigFile;
  /** What the graph builder last reported, and the rebuilds asked of it (SC-2026-004). */
  readonly builderState: BuilderStateFile;
  /**
   * The panel sessions confirmed with the second factor (SC-2026-016): the hash of each token, in hex, and until when
   * (ms). In memory: a restarted server asks for the code again.
   */
  readonly confirmations: Map<string, number>;
  /** Who has which kit and when they last used the base by MCP (SC-2026-033). */
  readonly kitActivity: KitActivity;
  /** How the base is used: searches, reads and graph queries per day and person, reads per entry, reports (SC-2026-034). */
  readonly usage: UsageStore;
  /** What the server found of the commits each entry declares (SC-2026-020). */
  readonly evidence: EvidenceCache;
  /** Whether each verified change reached its main branch (SC-2026-045). */
  readonly integration: IntegrationCache;
  /** The backups the server made and what runs now (SC-2026-025). */
  readonly backups: BackupRuntime;
  /** The report of Salud and what makes it cheap to make again (SC-2026-031). */
  readonly health: HealthMemory;
  readonly state: ServiceState;
}

export function createContext(deps: ServiceDeps): ServiceContext {
  const graphs = deps.graphs ?? new GraphStore(path.join(deps.config.configDir, GRAPHS_DIR), deps.config.graphs);
  return {
    deps,
    mutex: new Mutex(),
    inflight: new Inflight(),
    rejected: new RejectedTokens(),
    passwords: deps.passwords ?? new PasswordHasher(),
    uploads: new UploadTickets(),
    graphs,
    graphConfig: new GraphConfigFile(path.join(graphs.root, GRAPH_CONFIG_FILE)),
    builderState: new BuilderStateFile(path.join(graphs.root, BUILDER_STATE_FILE)),
    confirmations: new Map(),
    kitActivity: new KitActivity(path.join(deps.config.configDir, KIT_ACTIVITY_FILE)),
    usage: new UsageStore(deps.config.configDir),
    evidence: new EvidenceCache(path.join(deps.config.configDir, EVIDENCE_FILE)),
    integration: new IntegrationCache(path.join(deps.config.configDir, INTEGRATION_FILE)),
    backups: { history: new BackupHistory(path.join(deps.config.configDir, BACKUP_HISTORY_FILE)) },
    health: { sums: new Map() },
    state: { head: '', problems: [] },
  };
}

export function now(ctx: ServiceContext): Date {
  return ctx.deps.now?.() ?? new Date();
}

export function today(ctx: ServiceContext): string {
  return isoDate(now(ctx));
}

// ---------------------------------------------------------------- access

export function requireRole(actor: Actor, minimum: Role): void {
  if (!hasRole(actor.role, minimum)) throw new KbError('FORBIDDEN', `Esta operación requiere el rol "${minimum}"`);
}

/**
 * What acts on the whole server (its configuration, the audit, the backups, a restart, the start-up secrets, the repairs
 * of Salud) is for a person who administers every project (SC-2026-041): an administrator of some projects administers
 * those, not the server.
 */
export function requireWholeServer(actor: Actor, message = 'Esta operación del servidor la hace un administrador de todos los proyectos'): void {
  requireRole(actor, 'admin');
  requirePerson(actor);
  if (actor.projects !== 'all') throw new KbError('FORBIDDEN', message);
}

/** Verifying an entry and reviewing a proposal are acts of a person: an agent acting on a reviewer's behalf is refused (ADR-018). */
export function requirePerson(actor: Actor): void {
  if (actor.agent) {
    throw new KbError('FORBIDDEN', 'Verificar y aprobar lo hace una persona, no un agente que actúa en su nombre', undefined, 'revisar_como_persona');
  }
}

export function requireProject(actor: Actor, code: string | undefined): void {
  if (code !== undefined && !canAccessProject(actor, code)) {
    throw new KbError('FORBIDDEN', `Sin acceso al proyecto ${code}`, undefined, 'pedir_acceso');
  }
}

/** The answer to an ID that does not exist, and to one of a project the user does not have (SC-2026-041): the same. */
export function entryNotFound(id: string): KbError {
  return new KbError('NOT_FOUND', `No existe la entrada ${id}`);
}

/**
 * An entry asked for by its ID, of a project the user does not have, answers as if it did not exist (SC-2026-041): who
 * has no access to a project does not learn which of its IDs exist. A request that names the project says it.
 */
export function requireEntryProject(actor: Actor, id: string, code: string | undefined): void {
  if (code !== undefined && !canAccessProject(actor, code)) throw entryNotFound(id);
}

export function entryOrThrow(ctx: ServiceContext, actor: Actor, id: string): Entry {
  const entry = ctx.deps.index.get(id);
  if (!entry) throw entryNotFound(id);
  // Access before anything that says the ID exists, as an ID in two files does (SC-2026-041).
  requireEntryProject(actor, id, entry.projectCode);
  if (ctx.deps.index.duplicates().some((duplicate) => duplicate.id === id)) {
    throw new KbError('AMBIGUOUS_ID', `El ID ${id} aparece en más de un archivo; un administrador debe resolverlo`, undefined, 'avisar_administrador');
  }
  return entry;
}

export function projectOrThrow(ctx: ServiceContext, actor: Actor, code: string): Entry {
  const normalized = code.trim().toUpperCase();
  if (!PROJECT_CODE.test(normalized)) throw new KbError('INVALID_ARGUMENT', `Código de proyecto inválido: ${code}`);
  requireProject(actor, normalized);
  const project = ctx.deps.index.projectEntry(normalized);
  if (!project) throw new KbError('NOT_FOUND', `El proyecto ${normalized} no está registrado en la base de conocimiento`);
  return project;
}

// ---------------------------------------------------------------- validation

export function issuesFor(ctx: ServiceContext, path: string, note: ParsedNote): ValidationIssue[] {
  return validateNote({ path, frontmatter: note.frontmatter, body: note.body, maxBodyBytes: ctx.deps.config.limits.maxBodyBytes });
}

export function assertValid(ctx: ServiceContext, path: string, note: ParsedNote): void {
  const issues = issuesFor(ctx, path, note);
  const secrets = issues.filter((issue) => issue.message.startsWith('posible secreto'));
  if (secrets.length) {
    throw new KbError(
      'SECRET_DETECTED',
      'El contenido parece incluir secretos: quite las credenciales y documente solo el nombre de la variable',
      { hallazgos: secrets },
      'quitar_secretos',
    );
  }
  if (issues.length) {
    throw new KbError('VALIDATION_FAILED', 'La entrada no cumple el esquema o las reglas del vault', { problemas: issues }, 'corregir_campos');
  }
}

/** A path the server derived from a title can still be too long for the vault, or carry a name Windows reserves. */
export function assertPathFits(path: string): void {
  const issues = relativePathIssues(path);
  if (issues.length) throw new KbError('INVALID_ARGUMENT', `La ruta ${path} no sirve: ${issues.join('; ')}`, { ruta: path }, 'cambiar_titulo');
}

/** A note on disk the server cannot read (an edit by hand broke it) is a fact to report, not an internal error. */
export function parseStoredNote(id: string, raw: string): ParsedNote {
  try {
    return parseNote(raw);
  } catch (error) {
    if (!(error instanceof NoteFormatError)) throw error;
    throw new KbError('VALIDATION_FAILED', `El archivo de ${id} no se puede leer: ${error.message}`, undefined, 'avisar_administrador');
  }
}

/** A sensitive change (ADR-007) is refused with the way to propose it: in general, or the creation of a new entry. */
export function assertNotSensitive(previous: ParsedNote | undefined, next: ParsedNote, suggestion: Suggestion = 'proponer'): void {
  const sensitivity = classifyChange(previous, next);
  if (sensitivity.sensitive) {
    throw new KbError('SENSITIVE_CHANGE', 'Cambio sensible: necesita una propuesta que apruebe un revisor', { motivos: sensitivity.reasons }, suggestion);
  }
}

export function assertSize(ctx: ServiceContext, text: string | undefined, label: string): void {
  if (text && Buffer.byteLength(text, 'utf8') > ctx.deps.config.limits.maxBodyBytes) {
    throw new KbError('TOO_LARGE', `${label} supera ${ctx.deps.config.limits.maxBodyBytes} bytes`, undefined, 'acortar');
  }
}

/** Optimistic concurrency: the caller states the version it read; a different one on disk rejects the write. */
export function assertVersion(current: string, expected: string, message = 'La entrada cambió desde que se leyó', suggestion: Suggestion = 'releer'): void {
  if (current !== expected) throw new KbError('VERSION_CONFLICT', message, { version_actual: current }, suggestion);
}

// ---------------------------------------------------------------- notes

/** Who writes, or is credited with, a note: an actor, or just the user a stored link names. */
export type Author = Pick<Actor, 'user'>;

export function userLink(author: Author): string {
  return wikilink(`USR-${author.user}`);
}

export function linkTo(ctx: ServiceContext, actor: Actor, id: string, expectedTypes?: EntryType[]): string {
  const target = entryOrThrow(ctx, actor, id);
  if (expectedTypes && !expectedTypes.includes(target.type)) {
    throw new KbError('INVALID_ARGUMENT', `${id} debe ser de tipo ${expectedTypes.join(' o ')}`);
  }
  return wikilink(noteName(target.path), target.title);
}

/**
 * The fields every note starts with. `author` is credited with the creation when it is not the actor
 * writing it: an approved proposal of creation is written by the reviewer for whoever asked for it.
 */
export function baseFrontmatter(
  ctx: ServiceContext,
  actor: Actor,
  type: EntryType,
  id: string,
  title: string,
  projectCode: string | undefined,
  origin: string,
  author: Author = actor,
): Frontmatter {
  const date = today(ctx);
  return {
    id,
    tipo: type,
    titulo: title,
    aliases: [title],
    ...(projectCode ? { proyecto: wikilink(`PRY-${projectCode}`) } : {}),
    estado: 'vigente',
    origen: origin,
    // Only what a reviewer checks waits for a verdict; a user, an index or a proposal never does (SC-2026-018).
    verificacion: VERIFIABLE_TYPES.includes(type) ? 'pendiente' : 'no-verificable',
    confidencialidad: 'interna',
    creado: date,
    actualizado: date,
    creado_por: userLink(author),
    actualizado_por: userLink(actor),
  };
}

/** Marks a note as updated today by the actor; returns the same object. */
export function touch(ctx: ServiceContext, actor: Actor, frontmatter: Frontmatter): Frontmatter {
  frontmatter['actualizado'] = today(ctx);
  frontmatter['actualizado_por'] = userLink(actor);
  return frontmatter;
}

/** The reason the caller gave, as a commit trailer: one line, bounded. */
export function motivoTrailer(motivo: string | undefined): Record<string, string> {
  return motivo ? { 'KB-Motivo': motivo.replace(/\s+/g, ' ').slice(0, 200) } : {};
}

// ---------------------------------------------------------------- writes

/** A file to write (text or bytes), or to remove when `raw` is absent; `before` restores it if the commit fails. */
export interface VaultWrite {
  path: string;
  raw?: string | Uint8Array;
  before?: string | Uint8Array;
}

/** Who a USR profile describes; `active: false` is a revoked user, whose note stays archived. */
export interface ProfileSubject {
  user: string;
  name: string;
  role: Role;
  active?: boolean;
}

export function profilePath(user: string): string {
  return `${folderFor({ type: 'usuario', user })}/${fileNameFor('usuario', `USR-${user}`, '')}`;
}

export function contributionsPath(user: string): string {
  return `${folderFor({ type: 'usuario', user })}/Contribuciones.md`;
}

/** The USR note and its contributions view for `subject`, credited to `author` (the subject itself, or the administrator). */
export function profileFiles(ctx: ServiceContext, author: Actor, subject: ProfileSubject): Array<{ path: string; raw: string }> {
  const frontmatter: Frontmatter = {
    ...baseFrontmatter(ctx, author, 'usuario', `USR-${subject.user}`, subject.name, undefined, 'humano'),
    estado: subject.active === false ? 'archivado' : 'vigente',
    usuario: subject.user,
    nombre: subject.name,
    rol: subject.role,
  };
  return [
    { path: profilePath(subject.user), raw: serializeNote(frontmatter, `# ${subject.name}\n\nPerfil registrado por la base de conocimiento.\n`) },
    { path: contributionsPath(subject.user), raw: contributionsBody(subject) },
  ];
}

/**
 * Writes the author's profile (USR note + contributions view) the first time they write, so every
 * `creado_por`/`actualizado_por` link resolves. Returns the written paths to include in the same commit.
 * A write that brings the profile itself (the first administrator registering itself) keeps its own.
 */
async function ensureProfile(ctx: ServiceContext, actor: Actor, writes: VaultWrite[]): Promise<Array<{ path: string; raw: string }>> {
  const notePath = profilePath(actor.user);
  if (writes.some((file) => file.path === notePath)) return [];
  if (ctx.deps.index.get(`USR-${actor.user}`)) return [];
  if ((await ctx.deps.repo.read(notePath)) !== undefined) return [];
  const files = profileFiles(ctx, actor, actor);
  for (const file of files) await ctx.deps.repo.writeAtomic(file.path, file.raw);
  return files;
}

/**
 * Writes the given files (notes as text, attachments as bytes; no content removes the file) plus the
 * author's profile when missing, commits them together and refreshes the index.
 */
export async function writeAndCommit(
  ctx: ServiceContext,
  actor: Actor,
  files: VaultWrite[],
  message: string,
  operation: string,
  extra: Record<string, string> = {},
): Promise<string> {
  // Checked now, not from the last tick: a merge half done or a stale lock fails every commit, and nothing must be written first.
  const blocked = await ctx.deps.git.check();
  if (blocked) throw new KbError('WRITE_FAILED', `El vault no admite escrituras: ${blocked.detail}`, undefined, 'avisar_administrador');
  const profile = await ensureProfile(ctx, actor, files);
  for (const file of files) {
    if (file.raw === undefined) await ctx.deps.repo.remove(file.path);
    else await ctx.deps.repo.writeAtomic(file.path, file.raw);
  }
  const paths = [...files.map((file) => file.path), ...profile.map((file) => file.path)];
  try {
    const sha = await commitChanges(ctx, paths, message, actor, operation, extra);
    // One rebuild of the links for the whole write: an import of the map of the database writes hundreds (SC-2026-041).
    ctx.deps.index.batch(() => {
      for (const file of [...files, ...profile]) {
        if (file.raw === undefined) ctx.deps.index.removePath(file.path);
        else if (typeof file.raw === 'string' && file.raw.startsWith('---')) ctx.deps.index.upsert(toEntry(file.path, file.raw));
      }
    });
    return sha;
  } catch (error) {
    for (const file of files) {
      if (file.before !== undefined) await ctx.deps.repo.writeAtomic(file.path, file.before);
      else await ctx.deps.repo.remove(file.path);
    }
    for (const file of profile) await ctx.deps.repo.remove(file.path);
    throw error;
  }
}

/** Commits the given paths as the actor, with the trailers that tie the commit to the audit line. */
async function commitChanges(
  ctx: ServiceContext,
  paths: string[],
  message: string,
  actor: Actor,
  operation: string,
  extra: Record<string, string> = {},
): Promise<string> {
  const trailers: Record<string, string> = {
    'KB-Actor': actor.user,
    'KB-Operation': operation,
    'KB-Request-Id': currentRequestId() ?? randomUUID(),
    ...(actor.client ? { 'KB-Client': actor.client } : {}),
    ...(actor.authenticated ? {} : { 'KB-Authenticated': 'false' }),
    ...extra,
  };
  try {
    ctx.state.head = await ctx.deps.git.commitPaths(paths, message, { name: actor.name, email: actor.email }, trailers);
    return ctx.state.head;
  } catch (error) {
    // A git that did not answer was cut (SC-2026-041): the request says so, with the lock already free.
    if (error instanceof GitTimeoutError) throw new KbError('GIT_TIMEOUT', error.message, undefined, 'reintentar');
    // git explains the failure on stderr; the message alone only repeats the command line.
    const stderr = String((error as { stderr?: unknown }).stderr ?? '').trim();
    throw new KbError(
      'WRITE_FAILED',
      'No se pudo registrar el cambio en el historial',
      { causa: (stderr || (error as Error).message).split('\n').slice(0, 3).join(' | ') },
      'reintentar',
    );
  }
}
