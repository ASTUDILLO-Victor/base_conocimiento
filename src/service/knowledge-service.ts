import { createHash, randomUUID } from 'node:crypto';
import { canAccessProject, hasRole, type Actor, type Role } from '../access/roles.ts';
import type { AuditLog } from '../access/audit.ts';
import type { KbConfig } from '../config.ts';
import { codeSlug, isoDate, MODULE_CODE, PROJECT_CODE, recordId, slugify } from '../knowledge/ids.ts';
import {
  appendToSection,
  getSection,
  linkTarget,
  listSections,
  parseNote,
  replaceSection,
  serializeNote,
  wikilink,
  type ParsedNote,
} from '../knowledge/note.ts';
import { attachmentFileName, inspectDocument, titleFromFileName } from '../knowledge/documents.ts';
import { scanSecrets } from '../knowledge/secrets.ts';
import { classifyChange, isProtectedField } from '../knowledge/sensitivity.ts';
import { buildBody } from '../knowledge/templates.ts';
import { CHANGE_TYPES, type AgentCreatableType, type Entry, type EntryType, type Frontmatter } from '../knowledge/types.ts';
import { validateNote, type ValidationIssue } from '../knowledge/validation.ts';
import type { LocalGit } from '../vault/git.ts';
import { fileNameFor, folderFor } from '../vault/paths.ts';
import { contentVersion, isEntryPath, toEntry, type LoadProblem, type VaultRepository } from '../vault/repository.ts';
import type { EntryFilter, KnowledgeIndex } from '../vault/search-index.ts';
import { KbError } from './errors.ts';

export interface ServiceDeps {
  config: KbConfig;
  repo: VaultRepository;
  git: LocalGit;
  index: KnowledgeIndex;
  audit: AuditLog;
  now?: () => Date;
}

type FieldValue = string | number | boolean | string[] | null;

export type UpdateOperation =
  | { op: 'set_field'; campo: string; valor: FieldValue }
  | { op: 'replace_section'; seccion: string; contenido: string }
  | { op: 'append_section'; seccion: string; contenido: string }
  | { op: 'add_relation'; campo: 'afecta' | 'relacionados' | 'reemplaza'; destino_id: string };

export interface CreateInput {
  project: string;
  tipo: AgentCreatableType;
  titulo: string;
  campos?: Record<string, FieldValue>;
  secciones?: Record<string, string>;
  modulo?: string;
  afecta?: string[];
  relacionados?: string[];
  origen?: 'ia' | 'humano';
  allow_similar?: boolean;
}

export interface UpdateInput {
  id: string;
  expected_version: string;
  operaciones: UpdateOperation[];
  motivo?: string;
}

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

export interface ProjectInput {
  codigo: string;
  nombre: string;
  slug?: string;
  descripcion: string;
  tecnologias: string[];
  repositorios: string[];
  familia?: string;
  secciones?: Record<string, string>;
}

export interface DocumentInput {
  project: string;
  /** MOD-… when the document belongs to a module. */
  modulo?: string;
  /** Original file name; the attachment keeps it as far as Windows allows. */
  fileName: string;
  bytes: Uint8Array;
  titulo?: string;
  resumen?: string;
  version?: string;
  fecha_documento?: string;
}

export interface DocumentVersionInput {
  id: string;
  fileName: string;
  bytes: Uint8Array;
  /** Required when the current version is not a plain number. */
  version?: string;
  notas?: string;
}

export interface SimilarEntry {
  id: string;
  titulo: string;
  similitud: number;
}

interface Tracked<T> {
  value: T;
  ids?: string[];
  commit?: string;
  restricted?: boolean;
}

const NOT_AGENT_EDITABLE: ReadonlySet<EntryType> = new Set(['indice', 'usuario', 'propuesta', 'documento']);
/** Only the administrator may propose changes on these; a document may be proposed for deletion by anyone. */
const NOT_PROPOSABLE: ReadonlySet<EntryType> = new Set(['proyecto', 'indice', 'usuario', 'propuesta']);
const MANAGED_FIELDS = new Set(['actualizado', 'actualizado_por', 'verificado_por', 'fecha_verificacion', 'aliases']);
const RELATION_FIELDS = new Set(['afecta', 'relacionados', 'reemplaza', 'modulo']);
const STOPWORDS = new Set(['de', 'la', 'el', 'en', 'y', 'a', 'los', 'las', 'del', 'al', 'por', 'para', 'con', 'un', 'una', 'que', 'se', 'su', 'sin', 'the']);
const PROPOSED_BLOCK = /````markdown\n([\s\S]*?)\n````/;
const MAX_RESPONSE_CHARS = 60_000;

class Mutex {
  private tail: Promise<unknown> = Promise.resolve();

  run<T>(task: () => Promise<T>): Promise<T> {
    const result = this.tail.then(task, task);
    this.tail = result.catch(() => undefined);
    return result;
  }
}

function tokens(text: string): Set<string> {
  return new Set(
    text
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((token) => token.length > 2 && !STOPWORDS.has(token)),
  );
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  const shared = [...a].filter((token) => b.has(token)).length;
  return shared / (a.size + b.size - shared);
}

function projectSlugOf(projectEntry: Entry): string {
  return projectEntry.path.split('/')[1]!;
}

function moduleFolderOf(moduleEntry: Entry): string {
  return moduleEntry.path.split('/')[3]!;
}

/** Vault path of a document's attachment: `archivo` is relative to the folder that owns `doc/`. */
function documentFilePath(document: Entry): string {
  const noteFolder = document.path.slice(0, document.path.lastIndexOf('/'));
  return `${noteFolder}/${String(document.frontmatter['archivo'] ?? '').replace(/^doc\//, '')}`;
}

function versionNote(version: string, date: string, text: string): string {
  return `- **v${version}** (${date}): ${text}`;
}

function baseView(name: string, filters: string[], columns: string[]): string {
  return ['```base', 'filters:', '  and:', ...filters.map((filter) => `    - ${filter}`), 'views:', '  - type: table', `    name: ${name}`, '    order:', ...columns.map((column) => `      - ${column}`), '```'].join('\n');
}

/** Bases views of a new module note: its options, the changes that link it and its documents. */
function moduleViews(projectSlug: string, moduleFolder: string, moduleId: string): Record<string, string> {
  return {
    Opciones: baseView('Opciones', [`file.inFolder("${moduleFolder}/Opciones")`], ['file.name', 'titulo', 'verificacion']),
    'Cambios que lo afectan': baseView(
      'Cambios',
      [`file.inFolder("Proyectos/${projectSlug}/Cambios")`, `file.hasLink("${moduleId}")`],
      ['file.name', 'tipo', 'titulo', 'estado_cambio', 'actualizado'],
    ),
    Documentos: baseView('Documentos', [`file.inFolder("${moduleFolder}/doc")`, `'tipo == "documento"'`], ['file.name', 'titulo', 'formato', 'version', 'actualizado']),
  };
}

function userLink(actor: Actor): string {
  return wikilink(`USR-${actor.user}`);
}

function normalizeRepoUrl(url: string): string {
  return url
    .trim()
    .toLowerCase()
    .replace(/^[a-z+]+:\/\//, '')
    .replace(/^[^@/]+@/, '')
    .replace(/\.git$/, '')
    .replace(/\/+$/, '')
    .replace(':', '/');
}

function paginate<T>(items: T[], cursor: string | undefined, limit: number): { page: T[]; next_cursor?: string } {
  const offset = cursor ? Number.parseInt(cursor, 10) || 0 : 0;
  const page = items.slice(offset, offset + limit);
  return { page, next_cursor: offset + limit < items.length ? String(offset + limit) : undefined };
}

function summary(entry: Entry) {
  return {
    id: entry.id,
    titulo: entry.title,
    tipo: entry.type,
    proyecto: entry.projectCode,
    modulo: entry.moduleId,
    estado: entry.frontmatter['estado_cambio'] ?? entry.frontmatter['estado_decision'] ?? entry.frontmatter['estado'],
    verificacion: entry.frontmatter['verificacion'],
    actualizado: entry.updated,
    version: entry.version,
  };
}

function isRestricted(entry: Entry): boolean {
  const level = entry.frontmatter['confidencialidad'];
  return level !== undefined && level !== 'interna';
}

/** Use cases of the knowledge base. Every write goes through the mutex, is validated and is committed. */
export class KnowledgeService {
  private readonly deps: ServiceDeps;
  private readonly mutex = new Mutex();
  private head = '';
  private problems: LoadProblem[] = [];

  constructor(deps: ServiceDeps) {
    this.deps = deps;
  }

  private now(): Date {
    return this.deps.now?.() ?? new Date();
  }

  private today(): string {
    return isoDate(this.now());
  }

  async start(): Promise<{ entries: number; problems: LoadProblem[] }> {
    if (!(await this.deps.git.isRepository())) {
      throw new KbError('VAULT_NOT_INITIALIZED', `El vault ${this.deps.config.vaultDir} no está inicializado`);
    }
    await this.syncManualChanges();
    await this.reload();
    return { entries: this.deps.index.size(), problems: this.problems };
  }

  async reload(): Promise<void> {
    const { entries, problems } = await this.deps.repo.loadAll();
    this.deps.index.rebuild(entries);
    this.problems = problems;
    this.head = await this.deps.git.head();
  }

  servedCommit(): string {
    return this.head;
  }

  // ---------------------------------------------------------------- access helpers

  private requireRole(actor: Actor, minimum: Role): void {
    if (!hasRole(actor.role, minimum)) throw new KbError('FORBIDDEN', `Esta operación requiere el rol "${minimum}"`);
  }

  private requireProject(actor: Actor, code: string | undefined): void {
    if (code !== undefined && !canAccessProject(actor, code)) {
      throw new KbError('FORBIDDEN', `Sin acceso al proyecto ${code}`);
    }
  }

  private entryOrThrow(actor: Actor, id: string): Entry {
    if (this.deps.index.duplicates().some((duplicate) => duplicate.id === id)) {
      throw new KbError('AMBIGUOUS_ID', `El ID ${id} aparece en más de un archivo; un administrador debe resolverlo`);
    }
    const entry = this.deps.index.get(id);
    if (!entry) throw new KbError('NOT_FOUND', `No existe la entrada ${id}`);
    this.requireProject(actor, entry.projectCode);
    return entry;
  }

  private projectOrThrow(actor: Actor, code: string): Entry {
    const normalized = code.trim().toUpperCase();
    if (!PROJECT_CODE.test(normalized)) throw new KbError('INVALID_ARGUMENT', `Código de proyecto inválido: ${code}`);
    this.requireProject(actor, normalized);
    const project = this.deps.index.projectEntry(normalized);
    if (!project) throw new KbError('NOT_FOUND', `El proyecto ${normalized} no está registrado en la base de conocimiento`);
    return project;
  }

  private projectFilter(actor: Actor): ReadonlySet<string> | 'all' {
    return actor.projects;
  }

  private async track<T>(actor: Actor, tool: string, kind: 'read' | 'write', task: () => Promise<Tracked<T>>): Promise<T> {
    try {
      const result = await task();
      if (kind === 'write' || result.restricted) {
        await this.deps.audit.record({
          user: actor.user,
          role: actor.role,
          authenticated: actor.authenticated,
          tool,
          ids: result.ids ?? [],
          result: 'ok',
          commit: result.commit,
          served: this.head,
        });
      }
      return result.value;
    } catch (error) {
      await this.deps.audit.record({
        user: actor.user,
        role: actor.role,
        authenticated: actor.authenticated,
        tool,
        ids: [],
        result: 'error',
        code: error instanceof KbError ? error.code : 'INTERNAL',
        served: this.head,
      });
      throw error;
    }
  }

  // ---------------------------------------------------------------- validation helpers

  private issuesFor(path: string, note: ParsedNote): ValidationIssue[] {
    return validateNote({ path, frontmatter: note.frontmatter, body: note.body, maxBodyBytes: this.deps.config.limits.maxBodyBytes });
  }

  private assertValid(path: string, note: ParsedNote): void {
    const issues = this.issuesFor(path, note);
    const secrets = issues.filter((issue) => issue.message.startsWith('posible secreto'));
    if (secrets.length) {
      throw new KbError('SECRET_DETECTED', 'El contenido parece incluir secretos; quitá credenciales y documentá solo el nombre de la variable', { hallazgos: secrets });
    }
    if (issues.length) throw new KbError('VALIDATION_FAILED', 'La entrada no cumple el esquema o las reglas del vault', { problemas: issues });
  }

  private assertNotSensitive(previous: ParsedNote | undefined, next: ParsedNote): void {
    const sensitivity = classifyChange(previous, next);
    if (sensitivity.sensitive) {
      throw new KbError('SENSITIVE_CHANGE', 'Cambio sensible: usá propose_change para que lo revise un revisor', { motivos: sensitivity.reasons });
    }
  }

  private assertSize(text: string | undefined, label: string): void {
    if (text && Buffer.byteLength(text, 'utf8') > this.deps.config.limits.maxBodyBytes) {
      throw new KbError('TOO_LARGE', `${label} supera ${this.deps.config.limits.maxBodyBytes} bytes`);
    }
  }

  private linkTo(actor: Actor, id: string, expectedTypes?: EntryType[]): string {
    const target = this.entryOrThrow(actor, id);
    if (expectedTypes && !expectedTypes.includes(target.type)) {
      throw new KbError('INVALID_ARGUMENT', `${id} debe ser de tipo ${expectedTypes.join(' o ')}`);
    }
    return wikilink(target.path.split('/').pop()!.replace(/\.md$/, ''), target.title);
  }

  private similarTo(title: string, filter: EntryFilter): SimilarEntry[] {
    const wanted = tokens(title);
    return this.deps.index
      .query(title, filter)
      .slice(0, 10)
      .map((hit) => ({ id: hit.entry.id, titulo: hit.entry.title, similitud: Math.round(jaccard(wanted, tokens(hit.entry.title)) * 100) / 100 }))
      .sort((a, b) => b.similitud - a.similitud)
      .slice(0, 5);
  }

  /**
   * Writes the author's profile (USR note + contributions view) the first time they write, so every
   * `creado_por`/`actualizado_por` link resolves. Returns the written paths to include in the same commit.
   */
  private async ensureProfile(actor: Actor): Promise<Array<{ path: string; raw: string }>> {
    const id = `USR-${actor.user}`;
    if (this.deps.index.get(id)) return [];
    const folder = folderFor({ type: 'usuario', user: actor.user });
    const profilePath = `${folder}/${fileNameFor('usuario', id, actor.name)}`;
    if ((await this.deps.repo.read(profilePath)) !== undefined) return [];
    const frontmatter: Frontmatter = {
      ...this.baseFrontmatter(actor, 'usuario', id, actor.name, undefined, 'humano'),
      usuario: actor.user,
      nombre: actor.name,
      rol: actor.role,
    };
    const files = [
      { path: profilePath, raw: serializeNote(frontmatter, `# ${actor.name}\n\nPerfil registrado por la base de conocimiento.\n`) },
      { path: `${folder}/Contribuciones.md`, raw: contributionsBody(actor) },
    ];
    for (const file of files) await this.deps.repo.writeAtomic(file.path, file.raw);
    return files;
  }

  /**
   * Writes the given files (notes as text, attachments as bytes; no content removes the file) plus the
   * author's profile when missing, commits them together and refreshes the index.
   */
  private async writeAndCommit(
    actor: Actor,
    files: Array<{ path: string; raw?: string | Uint8Array; before?: string | Uint8Array }>,
    message: string,
    operation: string,
    extra: Record<string, string> = {},
  ): Promise<string> {
    const profile = await this.ensureProfile(actor);
    for (const file of files) {
      if (file.raw === undefined) await this.deps.repo.remove(file.path);
      else await this.deps.repo.writeAtomic(file.path, file.raw);
    }
    const paths = [...files.map((file) => file.path), ...profile.map((file) => file.path)];
    try {
      const sha = await this.commit(paths, message, actor, operation, extra);
      for (const file of [...files, ...profile]) {
        if (file.raw === undefined) this.deps.index.removePath(file.path);
        else if (typeof file.raw === 'string' && file.raw.startsWith('---')) this.deps.index.upsert(toEntry(file.path, file.raw));
      }
      return sha;
    } catch (error) {
      for (const file of files) {
        if (file.before !== undefined) await this.deps.repo.writeAtomic(file.path, file.before);
        else await this.deps.repo.remove(file.path);
      }
      for (const file of profile) await this.deps.repo.remove(file.path);
      throw error;
    }
  }

  /** Registers the profile of a user created by the administrator (CLI). */
  registerProfile(actor: Actor) {
    return this.mutex.run(async () => {
      const profile = await this.ensureProfile(actor);
      if (!profile.length) return undefined;
      const sha = await this.commit(profile.map((file) => file.path), `kb(usuario): USR-${actor.user}`, actor, 'registrar-usuario');
      for (const file of profile) if (file.raw.startsWith('---')) this.deps.index.upsert(toEntry(file.path, file.raw));
      return sha;
    });
  }

  private async commit(paths: string[], message: string, actor: Actor, operation: string, extra: Record<string, string> = {}): Promise<string> {
    const trailers: Record<string, string> = {
      'KB-Actor': actor.user,
      'KB-Operation': operation,
      'KB-Request-Id': randomUUID(),
      ...(actor.client ? { 'KB-Client': actor.client } : {}),
      ...(actor.authenticated ? {} : { 'KB-Authenticated': 'false' }),
      ...extra,
    };
    try {
      this.head = await this.deps.git.commitPaths(paths, message, { name: actor.name, email: actor.email }, trailers);
      return this.head;
    } catch (error) {
      // git explains the failure on stderr; the message alone only repeats the command line.
      const stderr = String((error as { stderr?: unknown }).stderr ?? '').trim();
      throw new KbError('WRITE_FAILED', 'No se pudo registrar el cambio en el historial', { causa: (stderr || (error as Error).message).split('\n').slice(0, 3).join(' | ') });
    }
  }

  private baseFrontmatter(actor: Actor, type: EntryType, id: string, title: string, projectCode: string | undefined, origin: string): Frontmatter {
    const today = this.today();
    return {
      id,
      tipo: type,
      titulo: title,
      aliases: [title],
      ...(projectCode ? { proyecto: wikilink(`PRY-${projectCode}`) } : {}),
      estado: 'vigente',
      origen: origin,
      verificacion: 'pendiente',
      confidencialidad: 'interna',
      creado: today,
      actualizado: today,
      creado_por: userLink(actor),
      actualizado_por: userLink(actor),
    };
  }

  // ---------------------------------------------------------------- reads

  search(actor: Actor, input: { query: string; project?: string; tipo?: EntryType[]; modulo?: string; estado?: string[]; tags?: string[]; limit: number; cursor?: string }) {
    return this.track(actor, 'search_knowledge', 'read', async () => {
      if (input.project) this.requireProject(actor, input.project.toUpperCase());
      const hits = this.deps.index.query(input.query, {
        projects: this.projectFilter(actor),
        project: input.project?.toUpperCase(),
        types: input.tipo,
        moduleId: input.modulo,
        states: input.estado,
        tags: input.tags,
      });
      const { page, next_cursor } = paginate(hits, input.cursor, input.limit);
      return {
        value: {
          total: hits.length,
          results: page.map((hit) => ({ ...summary(hit.entry), score: hit.score, fragmento: hit.snippet })),
          next_cursor,
        },
        restricted: page.some((hit) => isRestricted(hit.entry)),
        ids: page.filter((hit) => isRestricted(hit.entry)).map((hit) => hit.entry.id),
      };
    });
  }

  list(actor: Actor, input: { project?: string; tipo?: EntryType[]; modulo?: string; estado?: string[]; verificacion?: string; actualizado_desde?: string; limit: number; cursor?: string }) {
    return this.track(actor, 'list_entries', 'read', async () => {
      if (input.project) this.requireProject(actor, input.project.toUpperCase());
      const entries = this.deps.index.list({
        projects: this.projectFilter(actor),
        project: input.project?.toUpperCase(),
        types: input.tipo,
        moduleId: input.modulo,
        states: input.estado,
        verification: input.verificacion,
        updatedSince: input.actualizado_desde,
      });
      const { page, next_cursor } = paginate(entries, input.cursor, input.limit);
      return { value: { total: entries.length, entries: page.map(summary), next_cursor } };
    });
  }

  get(actor: Actor, input: { id: string; section?: string }) {
    return this.track(actor, 'get_entry', 'read', async () => {
      const entry = this.entryOrThrow(actor, input.id);
      let body = entry.body;
      if (input.section) {
        const section = getSection(entry.body, input.section);
        if (section === undefined) throw new KbError('NOT_FOUND', `La entrada ${entry.id} no tiene la sección "${input.section}"`);
        body = section;
      }
      const truncated = body.length > MAX_RESPONSE_CHARS;
      return {
        value: {
          id: entry.id,
          ruta: entry.path,
          version: entry.version,
          frontmatter: entry.frontmatter,
          [input.section ? 'section' : 'body']: truncated ? body.slice(0, MAX_RESPONSE_CHARS) : body,
          sections: listSections(entry.body).map((section) => section.title),
          links: { out: this.deps.index.outgoing(entry.id), in: this.deps.index.incoming(entry.id) },
          truncated,
        },
        restricted: isRestricted(entry),
        ids: [entry.id],
      };
    });
  }

  project(actor: Actor, input: { project: string }) {
    return this.track(actor, 'get_project', 'read', async () => {
      const wanted = input.project.trim();
      let project: Entry | undefined;
      if (PROJECT_CODE.test(wanted.toUpperCase()) && !wanted.includes('/')) {
        project = this.projectOrThrow(actor, wanted);
      } else {
        const url = normalizeRepoUrl(wanted);
        project = this.deps.index
          .list({ types: ['proyecto'] })
          .find((candidate) => (candidate.frontmatter['repositorios'] as string[] | undefined)?.some((repo) => normalizeRepoUrl(repo) === url));
        if (!project) throw new KbError('NOT_FOUND', `Ningún proyecto declara el repositorio ${wanted}`);
        this.requireProject(actor, project.projectCode);
      }
      const code = project.projectCode!;
      const listOf = (types: EntryType[], limit: number) => this.deps.index.list({ project: code, types }).slice(0, limit).map(summary);
      return {
        value: {
          ficha: { ...summary(project), frontmatter: project.frontmatter, secciones: listSections(project.body).map((section) => section.title) },
          modulos: listOf(['modulo'], 200),
          cambios_recientes: listOf([...CHANGE_TYPES], 10),
          decisiones: listOf(['decision'], 10),
          documentos: listOf(['documento'], 50),
          pendientes_de_verificacion: this.deps.index.list({ project: code, verification: 'pendiente' }).length,
        },
      };
    });
  }

  related(actor: Actor, input: { id: string; depth: number }) {
    return this.track(actor, 'get_related', 'read', async () => {
      const root = this.entryOrThrow(actor, input.id);
      const nodes = new Map<string, Entry>([[root.id, root]]);
      const edges: Array<{ from: string; to: string }> = [];
      let frontier = [root.id];
      for (let level = 0; level < input.depth && nodes.size < 100; level++) {
        const next: string[] = [];
        for (const id of frontier) {
          for (const target of this.deps.index.outgoing(id)) edges.push({ from: id, to: target });
          for (const source of this.deps.index.incoming(id)) edges.push({ from: source, to: id });
          for (const neighbor of [...this.deps.index.outgoing(id), ...this.deps.index.incoming(id)]) {
            const entry = this.deps.index.get(neighbor);
            const hidden = entry?.projectCode !== undefined && !canAccessProject(actor, entry.projectCode);
            if (!entry || nodes.has(neighbor) || hidden) continue;
            nodes.set(neighbor, entry);
            next.push(neighbor);
          }
        }
        frontier = next;
      }
      const visible = edges.filter((edge) => nodes.has(edge.from) && nodes.has(edge.to));
      const unique = [...new Map(visible.map((edge) => [`${edge.from}>${edge.to}`, edge])).values()];
      return { value: { nodes: [...nodes.values()].map(summary), edges: unique } };
    });
  }

  history(actor: Actor, input: { id?: string; project?: string; since?: string; limit: number; autor?: string; diff?: { from: string; to: string } }) {
    return this.track(actor, 'get_change_history', 'read', async () => {
      let path: string;
      if (input.id) path = this.entryOrThrow(actor, input.id).path;
      else if (input.project) path = `Proyectos/${projectSlugOf(this.projectOrThrow(actor, input.project))}/`;
      else throw new KbError('INVALID_ARGUMENT', 'Indicá id o project');
      if (input.autor && !/^[\w.@ -]{2,60}$/.test(input.autor)) throw new KbError('INVALID_ARGUMENT', 'Filtro de autor inválido');
      const commits = await this.deps.git.log({ path, since: input.since, limit: input.limit, author: input.autor });
      let diff: { diff: string; truncated: boolean } | undefined;
      if (input.diff) {
        if (!input.id) throw new KbError('INVALID_ARGUMENT', 'El diff requiere el id de una entrada');
        const valid = (await this.deps.git.isCommit(input.diff.from)) && (await this.deps.git.isCommit(input.diff.to));
        if (!valid) throw new KbError('INVALID_ARGUMENT', 'from y to deben ser commits existentes');
        diff = await this.deps.git.diff(input.diff.from, input.diff.to, path, this.deps.config.limits.maxDiffBytes);
      }
      return { value: { ruta: path, commits, ...(diff ? { diff } : {}) } };
    });
  }

  validate(actor: Actor, input: { id?: string; tipo?: EntryType; frontmatter?: Frontmatter; body?: string; titulo?: string }) {
    return this.track(actor, 'validate_entry', 'read', async () => {
      if (input.id) {
        const entry = this.entryOrThrow(actor, input.id);
        const issues = this.issuesFor(entry.path, entry);
        const broken = this.deps.index.brokenLinks(entry.id).map((link) => ({ field: 'enlaces', message: `enlace roto: ${link}` }));
        return { value: { valid: issues.length + broken.length === 0, errors: [...issues, ...broken], similar: [] as SimilarEntry[] } };
      }
      if (!input.frontmatter) throw new KbError('INVALID_ARGUMENT', 'Indicá id o frontmatter (+ body)');
      const frontmatter: Frontmatter = { ...input.frontmatter, ...(input.tipo ? { tipo: input.tipo } : {}) };
      const id = typeof frontmatter['id'] === 'string' ? frontmatter['id'] : 'BORRADOR';
      const issues = this.issuesFor(`${id}.md`, { frontmatter, body: input.body ?? '' }).filter((issue) => !issue.message.includes('nombre del archivo'));
      const title = input.titulo ?? (typeof frontmatter['titulo'] === 'string' ? frontmatter['titulo'] : '');
      const similar = title ? this.similarTo(title, { projects: this.projectFilter(actor) }) : [];
      return { value: { valid: issues.length === 0, errors: issues, similar } };
    });
  }

  // ---------------------------------------------------------------- writes

  create(actor: Actor, input: CreateInput) {
    return this.track(actor, 'create_entry', 'write', async () => {
      this.requireRole(actor, 'contribuidor');
      const project = this.projectOrThrow(actor, input.project);
      const code = project.projectCode!;
      const projectSlug = projectSlugOf(project);
      const title = input.titulo.trim();
      const fields = { ...(input.campos ?? {}) };
      for (const field of Object.keys(fields)) {
        if (isProtectedField(field) || MANAGED_FIELDS.has(field) || field === 'verificacion' || field === 'titulo') {
          throw new KbError('INVALID_ARGUMENT', `El campo "${field}" lo administra el servidor`);
        }
        if (RELATION_FIELDS.has(field)) {
          throw new KbError('INVALID_ARGUMENT', `Usá el parámetro "${field}" (con IDs) en lugar de campos.${field}`);
        }
      }
      for (const text of Object.values(input.secciones ?? {})) this.assertSize(text, 'Una sección');

      let id: string;
      let folder: string;
      let moduleLink: string | undefined;
      if (input.tipo === 'modulo') {
        const moduleCode = String(fields['codigo_modulo'] ?? '').toUpperCase();
        if (!MODULE_CODE.test(moduleCode)) throw new KbError('INVALID_ARGUMENT', 'Un módulo requiere campos.codigo_modulo (2-8 letras o números)');
        fields['codigo_modulo'] = moduleCode;
        id = `MOD-${code}-${moduleCode}`;
        folder = folderFor({ type: 'modulo', projectSlug, moduleFolder: slugify(title) });
      } else if (input.tipo === 'opcion') {
        if (!input.modulo) throw new KbError('INVALID_ARGUMENT', 'Una opción requiere el módulo (modulo: MOD-…)');
        const moduleEntry = this.entryOrThrow(actor, input.modulo);
        if (moduleEntry.type !== 'modulo' || moduleEntry.projectCode !== code) {
          throw new KbError('INVALID_ARGUMENT', `${input.modulo} no es un módulo del proyecto ${code}`);
        }
        id = `OPC-${code}-${String(moduleEntry.frontmatter['codigo_modulo'])}-${codeSlug(title)}`;
        folder = folderFor({ type: 'opcion', projectSlug, moduleFolder: moduleFolderOf(moduleEntry) });
        moduleLink = this.linkTo(actor, moduleEntry.id, ['modulo']);
      } else if (input.tipo === 'arquitectura') {
        id = `ARQ-${code}-${codeSlug(title)}`;
        folder = folderFor({ type: 'arquitectura', projectSlug });
      } else {
        id = recordId(input.tipo, code, this.now());
        folder = folderFor({ type: input.tipo, projectSlug });
      }
      if (this.deps.index.get(id)) {
        throw new KbError('POSSIBLE_DUPLICATE', `Ya existe ${id}; actualizalo con update_entry`, { similar: [{ id, titulo: this.deps.index.get(id)!.title, similitud: 1 }] });
      }

      const similar = this.similarTo(title, { projects: this.projectFilter(actor), project: code, types: [input.tipo] });
      if (!input.allow_similar && similar.some((candidate) => candidate.similitud >= 0.6)) {
        throw new KbError('POSSIBLE_DUPLICATE', 'Hay entradas muy similares: actualizá una de ellas o reintentá con allow_similar=true', { similar });
      }

      // An agent (MCP) always records `ia`; a person through the CLI or the panel records `humano` unless stated.
      const origin = actor.agent ? 'ia' : (input.origen ?? 'humano');
      const frontmatter = { ...this.baseFrontmatter(actor, input.tipo, id, title, code, origin), ...fields };
      if (moduleLink) frontmatter['modulo'] = moduleLink;
      else if (input.modulo) frontmatter['modulo'] = this.linkTo(actor, input.modulo, ['modulo']);
      if (input.afecta?.length) frontmatter['afecta'] = input.afecta.map((target) => this.linkTo(actor, target));
      if (input.relacionados?.length) frontmatter['relacionados'] = input.relacionados.map((target) => this.linkTo(actor, target));
      if (CHANGE_TYPES.has(input.tipo)) {
        frontmatter['responsable'] ??= userLink(actor);
        if (input.tipo !== 'opcion-nueva') frontmatter['estado_cambio'] ??= 'resuelto';
      }
      if (input.tipo === 'opcion-nueva') {
        const option = String(fields['opcion'] ?? '');
        if (!option) throw new KbError('INVALID_ARGUMENT', 'Una opción nueva requiere campos.opcion (OPC-…)');
        const optionEntry = this.entryOrThrow(actor, option);
        frontmatter['opcion'] = this.linkTo(actor, option, ['opcion']);
        frontmatter['modulo'] ??= optionEntry.frontmatter['modulo'];
        frontmatter['fecha_creacion'] ??= this.today();
      }
      if (input.tipo === 'decision') frontmatter['estado_decision'] ??= 'aceptada';
      if (input.tipo === 'conocimiento') frontmatter['subtipo'] ??= 'hallazgo';

      const sections = input.tipo === 'modulo' ? { ...moduleViews(projectSlug, folder, id), ...input.secciones } : input.secciones;
      const note: ParsedNote = { frontmatter, body: buildBody(input.tipo, title, sections) };
      const path = `${folder}/${fileNameFor(input.tipo, id, title)}`;
      this.assertValid(path, note);
      this.assertNotSensitive(undefined, note);
      const raw = serializeNote(note.frontmatter, note.body);

      const commit = await this.mutex.run(async () => {
        if ((await this.deps.repo.read(path)) !== undefined) throw new KbError('POSSIBLE_DUPLICATE', `Ya existe el archivo ${path}`);
        return this.writeAndCommit(actor, [{ path, raw }], `kb(crear): ${id} ${title}`, 'crear');
      });
      return { value: { id, ruta: path, version: contentVersion(raw), commit, similar }, ids: [id], commit };
    });
  }

  private applyOperations(actor: Actor, note: ParsedNote, operations: UpdateOperation[]): ParsedNote {
    const frontmatter: Frontmatter = structuredClone(note.frontmatter);
    let body = note.body;
    for (const operation of operations) {
      switch (operation.op) {
        case 'set_field': {
          const { campo, valor } = operation;
          if (isProtectedField(campo) || MANAGED_FIELDS.has(campo)) throw new KbError('INVALID_ARGUMENT', `El campo "${campo}" no se puede modificar`);
          if (campo === 'titulo') throw new KbError('SENSITIVE_CHANGE', 'Cambiar el título es sensible: usá propose_change con tipo_cambio=renombrar');
          if (campo === 'verificacion') {
            this.requireRole(actor, 'revisor');
            if (valor === 'verificado') {
              frontmatter['verificado_por'] = userLink(actor);
              frontmatter['fecha_verificacion'] = this.today();
            } else {
              delete frontmatter['verificado_por'];
              delete frontmatter['fecha_verificacion'];
            }
          }
          if (valor === null) delete frontmatter[campo];
          else frontmatter[campo] = valor;
          break;
        }
        case 'replace_section':
          this.assertSize(operation.contenido, 'El contenido');
          body = replaceSection(body, operation.seccion, operation.contenido);
          break;
        case 'append_section':
          this.assertSize(operation.contenido, 'El contenido');
          body = appendToSection(body, operation.seccion, operation.contenido);
          break;
        case 'add_relation': {
          const link = this.linkTo(actor, operation.destino_id);
          const current = Array.isArray(frontmatter[operation.campo]) ? (frontmatter[operation.campo] as string[]) : [];
          const targetId = operation.destino_id;
          const already = current.some((value) => this.deps.index.resolveLink(linkTarget(value) ?? '') === targetId);
          if (!already) frontmatter[operation.campo] = [...current, link];
          break;
        }
      }
    }
    return { frontmatter, body };
  }

  update(actor: Actor, input: UpdateInput) {
    return this.track(actor, 'update_entry', 'write', async () => {
      this.requireRole(actor, 'contribuidor');
      if (input.operaciones.length === 0) throw new KbError('INVALID_ARGUMENT', 'Indicá al menos una operación');
      if (input.operaciones.length > this.deps.config.limits.maxOperations) throw new KbError('TOO_LARGE', 'Demasiadas operaciones en una sola actualización');
      const entry = this.entryOrThrow(actor, input.id);
      if (NOT_AGENT_EDITABLE.has(entry.type) && !hasRole(actor.role, 'admin')) {
        throw new KbError('FORBIDDEN', `Las entradas de tipo ${entry.type} las administra el administrador`);
      }
      if (entry.type === 'proyecto') this.requireRole(actor, 'revisor');

      const result = await this.mutex.run(async () => {
        const raw = await this.deps.repo.read(entry.path);
        if (raw === undefined) throw new KbError('NOT_FOUND', `La entrada ${entry.id} ya no existe`);
        const current = contentVersion(raw);
        if (current !== input.expected_version) {
          throw new KbError('VERSION_CONFLICT', 'La entrada cambió desde que la leíste: releela y volvé a aplicar el cambio', { version_actual: current });
        }
        const previous = parseNote(raw);
        const next = this.applyOperations(actor, previous, input.operaciones);
        if (serializeNote(next.frontmatter, next.body) === serializeNote(previous.frontmatter, previous.body)) {
          return { version: current, commit: undefined, sin_cambios: true };
        }
        next.frontmatter['actualizado'] = this.today();
        next.frontmatter['actualizado_por'] = userLink(actor);
        this.assertValid(entry.path, next);
        this.assertNotSensitive(previous, next);
        const updated = serializeNote(next.frontmatter, next.body);
        const commit = await this.writeAndCommit(
          actor,
          [{ path: entry.path, raw: updated, before: raw }],
          `kb(actualizar): ${entry.id} ${entry.title}`,
          'actualizar',
          input.motivo ? { 'KB-Motivo': input.motivo.replace(/\s+/g, ' ').slice(0, 200) } : {},
        );
        return { version: contentVersion(updated), commit, sin_cambios: false };
      });
      return { value: { id: entry.id, ruta: entry.path, ...result }, ids: [entry.id], commit: result.commit };
    });
  }

  propose(actor: Actor, input: ProposeInput) {
    return this.track(actor, 'propose_change', 'write', async () => {
      this.requireRole(actor, 'contribuidor');
      const entry = input.id ? this.entryOrThrow(actor, input.id) : undefined;
      if (!entry && input.tipo_cambio !== 'otro') throw new KbError('INVALID_ARGUMENT', 'Este tipo de cambio requiere el id de la entrada');
      if (entry && NOT_PROPOSABLE.has(entry.type) && !hasRole(actor.role, 'admin')) {
        throw new KbError('FORBIDDEN', `Las entradas de tipo ${entry.type} las administra el administrador`);
      }
      const code = entry?.projectCode ?? input.project?.toUpperCase();
      if (!code) throw new KbError('INVALID_ARGUMENT', 'Indicá el proyecto');
      this.projectOrThrow(actor, code);
      if (entry && input.expected_version && input.expected_version !== entry.version) {
        throw new KbError('VERSION_CONFLICT', 'La entrada cambió desde que la leíste', { version_actual: entry.version });
      }
      if (input.tipo_cambio === 'reemplazar_cuerpo' && !input.contenido_propuesto) throw new KbError('INVALID_ARGUMENT', 'Falta contenido_propuesto');
      if (input.tipo_cambio === 'renombrar' && !input.nuevo_titulo) throw new KbError('INVALID_ARGUMENT', 'Falta nuevo_titulo');
      if (input.tipo_cambio === 'mover') {
        if (!input.destino_modulo) throw new KbError('INVALID_ARGUMENT', 'Falta destino_modulo');
        this.linkTo(actor, input.destino_modulo, ['modulo']);
      }
      this.assertSize(input.contenido_propuesto, 'El contenido propuesto');
      if (scanSecrets(`${input.contenido_propuesto ?? ''}\n${input.motivo}`).length) {
        throw new KbError('SECRET_DETECTED', 'La propuesta parece incluir secretos');
      }

      const id = recordId('propuesta', code, this.now());
      const title = `Propuesta: ${input.tipo_cambio} ${entry?.title ?? ''}`.trim().slice(0, 120);
      const proposed: string[] = [];
      if (input.nuevo_titulo) proposed.push(`Nuevo título: ${input.nuevo_titulo}`);
      if (input.destino_modulo) proposed.push(`Módulo destino: ${input.destino_modulo}`);
      if (input.contenido_propuesto) proposed.push(`\`\`\`\`markdown\n${input.contenido_propuesto.trim()}\n\`\`\`\``);
      const frontmatter: Frontmatter = {
        ...this.baseFrontmatter(actor, 'propuesta', id, title, code, 'ia'),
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
      this.assertValid(path, note);
      const raw = serializeNote(note.frontmatter, note.body);
      const commit = await this.mutex.run(() =>
        this.writeAndCommit(actor, [{ path, raw }], `kb(proponer): ${id} ${input.tipo_cambio} ${entry?.id ?? ''}`.trim(), 'proponer'),
      );
      return { value: { id, ruta: path, estado: 'pendiente', commit }, ids: [id, ...(entry ? [entry.id] : [])], commit };
    });
  }

  review(actor: Actor, input: { id: string; decision: 'aprobar' | 'rechazar'; comentario: string }) {
    return this.track(actor, 'review_proposal', 'write', async () => {
      this.requireRole(actor, 'revisor');
      const proposal = this.entryOrThrow(actor, input.id);
      if (proposal.type !== 'propuesta') throw new KbError('INVALID_ARGUMENT', `${input.id} no es una propuesta`);
      if (proposal.frontmatter['estado_propuesta'] !== 'pendiente') throw new KbError('INVALID_ARGUMENT', 'La propuesta ya fue resuelta');
      if (linkTarget(proposal.frontmatter['solicitante']) === `USR-${actor.user}`) {
        throw new KbError('FORBIDDEN', 'No podés revisar tus propias propuestas');
      }
      const result = await this.mutex.run(async () => {
        const proposalRaw = await this.deps.repo.read(proposal.path);
        if (proposalRaw === undefined) throw new KbError('NOT_FOUND', `La propuesta ${proposal.id} ya no existe`);
        const proposalNote = parseNote(proposalRaw);
        const changed: Array<{ path: string; raw?: string; before?: string | Uint8Array }> = [];
        const targetId = proposalNote.frontmatter['entrada'];
        const kind = proposalNote.frontmatter['tipo_cambio'] as ChangeKind;

        if (input.decision === 'aprobar' && typeof targetId === 'string' && kind !== 'otro') {
          const target = this.entryOrThrow(actor, targetId);
          const targetRaw = await this.deps.repo.read(target.path);
          if (targetRaw === undefined) throw new KbError('NOT_FOUND', `La entrada ${targetId} ya no existe`);
          if (contentVersion(targetRaw) !== proposalNote.frontmatter['version_base']) {
            throw new KbError('VERSION_CONFLICT', 'La entrada cambió desde que se hizo la propuesta; rechazala y pedí una nueva', { version_actual: contentVersion(targetRaw) });
          }
          const targetNote = parseNote(targetRaw);
          if (kind === 'eliminar') {
            changed.push({ path: target.path, before: targetRaw });
            // A document's attachment goes with its note; the history keeps both.
            if (target.type === 'documento') {
              const attachmentPath = documentFilePath(target);
              const attachment = await this.deps.repo.readBytes(attachmentPath);
              if (attachment) changed.push({ path: attachmentPath, before: attachment });
            }
          } else {
            const next: ParsedNote = { frontmatter: structuredClone(targetNote.frontmatter), body: targetNote.body };
            if (kind === 'reemplazar_cuerpo') {
              const block = PROPOSED_BLOCK.exec(proposalNote.body);
              if (!block) throw new KbError('INVALID_ARGUMENT', 'La propuesta no contiene el bloque de contenido');
              next.body = `${block[1]!.trim()}\n`;
            } else if (kind === 'renombrar') {
              const newTitle = String(proposalNote.frontmatter['nuevo_titulo']);
              next.frontmatter['titulo'] = newTitle;
              next.frontmatter['aliases'] = [...new Set([newTitle, ...((targetNote.frontmatter['aliases'] as string[]) ?? [])])];
            } else if (kind === 'mover') {
              next.frontmatter['modulo'] = this.linkTo(actor, String(proposalNote.frontmatter['destino_modulo']), ['modulo']);
            }
            next.frontmatter['actualizado'] = this.today();
            next.frontmatter['actualizado_por'] = userLink(actor);
            this.assertValid(target.path, next);
            changed.push({ path: target.path, raw: serializeNote(next.frontmatter, next.body), before: targetRaw });
          }
        }

        proposalNote.frontmatter['estado_propuesta'] = input.decision === 'aprobar' ? 'aprobada' : 'rechazada';
        proposalNote.frontmatter['revisado_por'] = userLink(actor);
        proposalNote.frontmatter['fecha_revision'] = this.today();
        proposalNote.frontmatter['actualizado'] = this.today();
        proposalNote.frontmatter['actualizado_por'] = userLink(actor);
        proposalNote.body = replaceSection(proposalNote.body, 'Resolución', `**${input.decision === 'aprobar' ? 'Aprobada' : 'Rechazada'}** por ${userLink(actor)} el ${this.today()}.\n\n${input.comentario}`);
        changed.push({ path: proposal.path, raw: serializeNote(proposalNote.frontmatter, proposalNote.body), before: proposalRaw });

        const commit = await this.writeAndCommit(
          actor,
          changed,
          `kb(revisar): ${proposal.id} ${input.decision === 'aprobar' ? 'aprobada' : 'rechazada'}`,
          input.decision === 'aprobar' ? `aprobar-${kind}` : 'rechazar',
          { 'KB-Aprobado-por': actor.user },
        );
        return { commit, estado: proposalNote.frontmatter['estado_propuesta'], entrada: targetId };
      });
      return { value: { id: proposal.id, ...result }, ids: [proposal.id, ...(typeof result.entrada === 'string' ? [result.entrada] : [])], commit: result.commit };
    });
  }

  restore(actor: Actor, input: { id: string; commit: string; expected_version: string; motivo: string }) {
    return this.track(actor, 'restore_version', 'write', async () => {
      this.requireRole(actor, 'admin');
      const entry = this.entryOrThrow(actor, input.id);
      if (!(await this.deps.git.isCommit(input.commit))) throw new KbError('INVALID_ARGUMENT', `${input.commit} no es un commit del historial`);
      const result = await this.mutex.run(async () => {
        const raw = await this.deps.repo.read(entry.path);
        if (raw === undefined) throw new KbError('NOT_FOUND', `La entrada ${entry.id} ya no existe`);
        if (contentVersion(raw) !== input.expected_version) {
          throw new KbError('VERSION_CONFLICT', 'La entrada cambió desde que la leíste', { version_actual: contentVersion(raw) });
        }
        let old: string;
        try {
          old = await this.deps.git.show(input.commit, entry.path);
        } catch {
          throw new KbError('NOT_FOUND', `La entrada no existía en ${input.commit}`);
        }
        const restored = parseNote(old);
        if (restored.frontmatter['id'] !== entry.id) throw new KbError('INVALID_ARGUMENT', 'La versión indicada corresponde a otra entrada');
        restored.frontmatter['actualizado'] = this.today();
        restored.frontmatter['actualizado_por'] = userLink(actor);
        this.assertValid(entry.path, restored);
        const updated = serializeNote(restored.frontmatter, restored.body);
        const commit = await this.writeAndCommit(
          actor,
          [{ path: entry.path, raw: updated, before: raw }],
          `kb(restaurar): ${entry.id} desde ${input.commit.slice(0, 8)}`,
          'restaurar',
          { 'KB-Motivo': input.motivo.replace(/\s+/g, ' ').slice(0, 200) },
        );
        return { commit, version: contentVersion(updated) };
      });
      return { value: { id: entry.id, ...result }, ids: [entry.id], commit: result.commit };
    });
  }

  auditVault(actor: Actor) {
    return this.track(actor, 'audit_vault', 'read', async () => {
      this.requireRole(actor, 'admin');
      const entries = this.deps.index.all();
      const byContent = new Map<string, string[]>();
      for (const entry of entries) {
        const key = createHash('sha256').update(entry.body.replace(/\s+/g, ' ').trim().toLowerCase()).digest('hex');
        byContent.set(key, [...(byContent.get(key) ?? []), entry.id]);
      }
      const metadata = entries
        .map((entry) => ({ id: entry.id, problemas: this.issuesFor(entry.path, entry) }))
        .filter((item) => item.problemas.length);

      // Each attachment must have its DOC note and still match the hash recorded when it was registered.
      const documents = entries.filter((entry) => entry.type === 'documento');
      const registered = new Set(documents.map(documentFilePath));
      const missing: string[] = [];
      const modified: string[] = [];
      for (const document of documents) {
        const bytes = await this.deps.repo.readBytes(documentFilePath(document));
        if (!bytes) missing.push(document.id);
        else if (createHash('sha256').update(bytes).digest('hex') !== document.frontmatter['sha256']) modified.push(document.id);
      }
      return {
        value: {
          entradas: entries.length,
          enlaces_rotos: entries.map((entry) => ({ id: entry.id, enlaces: this.deps.index.brokenLinks(entry.id) })).filter((item) => item.enlaces.length),
          ids_duplicados: this.deps.index.duplicates(),
          contenido_duplicado: [...byContent.values()].filter((ids) => ids.length > 1),
          metadatos: metadata,
          adjuntos_sin_ficha: (await this.deps.repo.attachmentFiles()).filter((file) => !registered.has(file)),
          documentos_sin_archivo: missing,
          documentos_modificados: modified,
          problemas_de_carga: this.problems,
          pendientes_de_verificacion: entries.filter((entry) => entry.frontmatter['verificacion'] === 'pendiente').length,
          propuestas_pendientes: entries.filter((entry) => entry.type === 'propuesta' && entry.frontmatter['estado_propuesta'] === 'pendiente').map((entry) => entry.id),
        },
      };
    });
  }

  // ---------------------------------------------------------------- administration (CLI)

  createProject(actor: Actor, input: ProjectInput) {
    return this.track(actor, 'crear_proyecto', 'write', async () => {
      this.requireRole(actor, 'admin');
      const code = input.codigo.toUpperCase();
      if (!PROJECT_CODE.test(code)) throw new KbError('INVALID_ARGUMENT', 'El código debe tener 2-8 letras mayúsculas o números');
      if (this.deps.index.projectEntry(code)) throw new KbError('POSSIBLE_DUPLICATE', `El proyecto ${code} ya existe`);
      const slug = input.slug ?? slugify(input.nombre);
      const id = `PRY-${code}`;
      const frontmatter: Frontmatter = {
        ...this.baseFrontmatter(actor, 'proyecto', id, input.nombre, undefined, 'humano'),
        codigo: code,
        ...(input.familia ? { familia: input.familia } : {}),
        descripcion: input.descripcion,
        tecnologias: input.tecnologias,
        repositorios: input.repositorios,
        estado_proyecto: 'activo',
        responsables: [],
      };
      const projectNote: ParsedNote = { frontmatter, body: buildBody('proyecto', input.nombre, input.secciones) };
      const projectPath = `${folderFor({ type: 'proyecto', projectSlug: slug })}/${fileNameFor('proyecto', id, input.nombre)}`;
      this.assertValid(projectPath, projectNote);
      const indexId = `IDX-${code}`;
      const indexNote: ParsedNote = {
        frontmatter: { ...this.baseFrontmatter(actor, 'indice', indexId, `Índice ${input.nombre}`, code, 'humano') },
        body: projectIndexBody(input.nombre, slug),
      };
      const indexPath = `${folderFor({ type: 'indice', projectSlug: slug })}/${fileNameFor('indice', indexId, '')}`;
      this.assertValid(indexPath, indexNote);
      const files = [
        { path: projectPath, raw: serializeNote(projectNote.frontmatter, projectNote.body) },
        { path: indexPath, raw: serializeNote(indexNote.frontmatter, indexNote.body) },
      ];
      const commit = await this.mutex.run(() => this.writeAndCommit(actor, files, `kb(proyecto): ${id} ${input.nombre}`, 'crear-proyecto'));
      return { value: { id, ruta: projectPath, indice: indexPath, commit }, ids: [id, indexId], commit };
    });
  }

  private moduleOf(actor: Actor, id: string, projectCode: string): Entry {
    const entry = this.entryOrThrow(actor, id);
    if (entry.type !== 'modulo' || entry.projectCode !== projectCode) throw new KbError('INVALID_ARGUMENT', `${id} no es un módulo del proyecto ${projectCode}`);
    return entry;
  }

  private assertNewDocument(projectCode: string, sha256: string, except?: string): void {
    const same = this.deps.index
      .list({ project: projectCode, types: ['documento'] })
      .find((entry) => entry.id !== except && entry.frontmatter['sha256'] === sha256);
    if (same) {
      throw new KbError('POSSIBLE_DUPLICATE', `Ese archivo ya está registrado como ${same.id}`, { similar: [{ id: same.id, titulo: same.title, similitud: 1 }] });
    }
  }

  private inspectOrThrow(fileName: string, bytes: Uint8Array) {
    const inspection = inspectDocument(fileName, bytes, this.deps.config.limits.maxDocumentBytes);
    if (inspection.problems.length) throw new KbError('INVALID_ARGUMENT', `No se acepta ${fileName}`, { problemas: inspection.problems });
    return inspection;
  }

  /**
   * Stores an attachment untouched next to its DOC note: in the module's `doc/` folder when it belongs
   * to a module, otherwise in the project's. Administrator only.
   */
  registerDocument(actor: Actor, input: DocumentInput) {
    return this.track(actor, 'registrar_documento', 'write', async () => {
      this.requireRole(actor, 'admin');
      const project = this.projectOrThrow(actor, input.project);
      const code = project.projectCode!;
      const moduleEntry = input.modulo ? this.moduleOf(actor, input.modulo, code) : undefined;
      const inspection = this.inspectOrThrow(input.fileName, input.bytes);
      this.assertNewDocument(code, inspection.sha256);

      const folder = folderFor({ type: 'documento', projectSlug: projectSlugOf(project), moduleFolder: moduleEntry ? moduleFolderOf(moduleEntry) : undefined });
      const fileName = attachmentFileName(input.fileName);
      const filePath = `${folder}/${fileName}`;
      const title = (input.titulo ?? titleFromFileName(input.fileName)).trim();
      const id = recordId('documento', code, this.now());
      const version = input.version?.trim() || '1';
      const frontmatter: Frontmatter = {
        ...this.baseFrontmatter(actor, 'documento', id, title, code, 'humano'),
        ...(moduleEntry ? { modulo: this.linkTo(actor, moduleEntry.id, ['modulo']) } : {}),
        archivo: `doc/${fileName}`,
        formato: inspection.formato,
        version,
        sha256: inspection.sha256,
        tamano_bytes: inspection.tamano_bytes,
        ...(input.fecha_documento ? { fecha_documento: input.fecha_documento } : {}),
      };
      const note: ParsedNote = {
        frontmatter,
        body: buildBody('documento', title, { Resumen: input.resumen ?? '', 'Notas de versión': versionNote(version, this.today(), 'versión inicial') }),
      };
      const notePath = `${folder}/${fileNameFor('documento', id, title)}`;
      this.assertValid(notePath, note);

      // Only the disk check and the write hold the lock; permissions and validation ran before it.
      const commit = await this.mutex.run(async () => {
        if (await this.deps.repo.readBytes(filePath)) {
          throw new KbError('POSSIBLE_DUPLICATE', `Ya hay un archivo ${fileName} en ${folder}; para una versión nueva usar "kb doc actualizar"`);
        }
        return this.writeAndCommit(
          actor,
          [
            { path: filePath, raw: input.bytes },
            { path: notePath, raw: serializeNote(note.frontmatter, note.body) },
          ],
          `kb(documento): ${id} ${title}`,
          'registrar-documento',
        );
      });
      return { value: { id, ruta: notePath, archivo: filePath, sha256: inspection.sha256, commit }, ids: [id], commit };
    });
  }

  /** Replaces an attachment with a new version; the previous one stays in the history. Administrator only. */
  updateDocument(actor: Actor, input: DocumentVersionInput) {
    return this.track(actor, 'actualizar_documento', 'write', async () => {
      this.requireRole(actor, 'admin');
      const entry = this.entryOrThrow(actor, input.id);
      if (entry.type !== 'documento') throw new KbError('INVALID_ARGUMENT', `${input.id} no es un documento`);
      const inspection = this.inspectOrThrow(input.fileName, input.bytes);
      if (inspection.sha256 === entry.frontmatter['sha256']) throw new KbError('INVALID_ARGUMENT', 'Es el mismo archivo de la versión actual');
      this.assertNewDocument(entry.projectCode!, inspection.sha256, entry.id);

      const previous = String(entry.frontmatter['version'] ?? '');
      const version = input.version?.trim() || (/^\d+$/.test(previous) ? String(Number(previous) + 1) : '');
      if (!version) throw new KbError('INVALID_ARGUMENT', `La versión actual es "${previous}"; indicar la nueva con --version`);
      if (version === previous) throw new KbError('INVALID_ARGUMENT', `La versión ${version} ya es la actual`);

      const currentPath = documentFilePath(entry);
      const folder = currentPath.slice(0, currentPath.lastIndexOf('/'));
      const fileName = attachmentFileName(input.fileName);
      const newPath = `${folder}/${fileName}`;
      const frontmatter: Frontmatter = {
        ...structuredClone(entry.frontmatter),
        archivo: `doc/${fileName}`,
        formato: inspection.formato,
        version,
        sha256: inspection.sha256,
        tamano_bytes: inspection.tamano_bytes,
        actualizado: this.today(),
        actualizado_por: userLink(actor),
      };
      const note: ParsedNote = {
        frontmatter,
        body: appendToSection(entry.body, 'Notas de versión', versionNote(version, this.today(), input.notas?.trim() || 'nueva versión')),
      };
      this.assertValid(entry.path, note);

      const commit = await this.mutex.run(async () => {
        if (newPath !== currentPath && (await this.deps.repo.readBytes(newPath))) {
          throw new KbError('POSSIBLE_DUPLICATE', `Ya hay otro archivo ${fileName} en ${folder}`);
        }
        const previousBytes = await this.deps.repo.readBytes(currentPath);
        const previousNote = await this.deps.repo.read(entry.path);
        const files: Array<{ path: string; raw?: string | Uint8Array; before?: string | Uint8Array }> = [
          { path: newPath, raw: input.bytes, ...(newPath === currentPath && previousBytes ? { before: previousBytes } : {}) },
          ...(newPath !== currentPath ? [{ path: currentPath, ...(previousBytes ? { before: previousBytes } : {}) }] : []),
          { path: entry.path, raw: serializeNote(note.frontmatter, note.body), ...(previousNote !== undefined ? { before: previousNote } : {}) },
        ];
        return this.writeAndCommit(actor, files, `kb(documento): ${entry.id} v${version}`, 'actualizar-documento');
      });
      return { value: { id: entry.id, version, archivo: newPath, sha256: inspection.sha256, commit }, ids: [entry.id], commit };
    });
  }

  /** Commits edits made directly on the server (Obsidian) and refreshes the index for those files. */
  syncManualChanges(): Promise<string[]> {
    return this.mutex.run(async () => {
      // Commits made by another process (the CLI) while the server runs: reload what is served.
      if (this.head && (await this.deps.git.head()) !== this.head) await this.reload();
      const changed = await this.deps.git.changedPaths();
      if (!changed.length) return [];
      const author = this.deps.config.manualAuthor;
      this.head = await this.deps.git.commitPaths(changed, `kb(manual): ${changed.length} archivo(s) editados en el servidor`, author, { 'KB-Operation': 'manual' });
      const ids: string[] = [];
      for (const path of changed.filter(isEntryPath)) {
        const raw = await this.deps.repo.read(path).catch(() => undefined);
        if (raw === undefined || !raw.startsWith('---')) {
          this.deps.index.removePath(path);
          continue;
        }
        try {
          const entry = toEntry(path, raw);
          this.deps.index.upsert(entry);
          ids.push(entry.id);
        } catch (error) {
          this.problems.push({ path, message: (error as Error).message });
        }
      }
      await this.deps.audit.record({ user: 'servidor', role: 'admin', authenticated: true, tool: 'edicion_manual', ids, result: 'ok', commit: this.head });
      return changed;
    });
  }
}

function contributionsBody(actor: Actor): string {
  return [
    `# Contribuciones de ${actor.name}`,
    '',
    'Vista informativa: notas que enlazan a este usuario (creación, actualización, responsable, revisión).',
    'La fuente de verdad es el historial: `get_change_history` con `autor`.',
    '',
    '```base',
    'filters:',
    '  and:',
    `    - file.hasLink("USR-${actor.user}")`,
    'views:',
    '  - type: table',
    '    name: Contribuciones',
    '    order:',
    '      - file.name',
    '      - tipo',
    '      - titulo',
    '      - actualizado',
    '```',
    '',
  ].join('\n');
}

function projectIndexBody(name: string, slug: string): string {
  const view = (title: string, folder: string, filter: string, columns: string[]) =>
    [
      `## ${title}`,
      '',
      '```base',
      'filters:',
      '  and:',
      `    - file.inFolder("Proyectos/${slug}${folder}")`,
      `    - '${filter}'`,
      'views:',
      '  - type: table',
      `    name: ${title}`,
      '    order:',
      ...columns.map((column) => `      - ${column}`),
      '```',
    ].join('\n');
  return [
    `# Índice — ${name}`,
    view('Módulos', '/Modulos', 'tipo == "modulo"', ['file.name', 'titulo', 'estado', 'actualizado']),
    view('Opciones', '/Modulos', 'tipo == "opcion"', ['file.name', 'titulo', 'modulo', 'verificacion']),
    view('Cambios', '/Cambios', 'tipo != "indice"', ['file.name', 'tipo', 'titulo', 'estado_cambio', 'actualizado']),
    view('Decisiones', '/Arquitectura', 'tipo == "decision"', ['file.name', 'titulo', 'estado_decision', 'actualizado']),
    view('Documentos', '', 'tipo == "documento"', ['file.name', 'titulo', 'modulo', 'formato', 'version', 'actualizado']),
    view('Pendientes de verificación', '', 'verificacion == "pendiente"', ['file.name', 'tipo', 'titulo', 'creado_por']),
  ].join('\n\n') + '\n';
}
