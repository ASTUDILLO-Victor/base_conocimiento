import { rm } from 'node:fs/promises';
import { hasRole, type Actor } from '../access/roles.ts';
import type { Entry } from '../knowledge/types.ts';
import { type GraphManifest, OVERLAY_REPO, REPO_NAME } from '../graph/manifest.ts';
import { fileSha256, GraphPrepareError, type PreparedGraph, prepareInWorker } from '../graph/prepare.ts';
import type { GraphKey } from '../graph/store.ts';
import { now, projectOrThrow, requireRole, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { assertRepositoryOf, normalizeRepoUrl, repositoryName, shownRepoUrl } from './repositories.ts';
import { repositoriesOf } from './summaries.ts';
import { trackOperation } from './tracking.ts';

/**
 * The code graphs of a project (ADR-025): one per repository and branch, built by graphify outside the
 * server and uploaded here. Only the administrator and the service accounts of the project upload them: a
 * wrong graph would mislead every agent that reads it.
 */

export interface UploadGraphInput {
  project: string;
  /** The repository as the project's card lists it, or `_contratos` for the contracts between repositories. */
  repositorio: string;
  rama: string;
  /** The commit the graph describes; the graph's own `built_at_commit` when it is not given. */
  commit?: string;
  /** When that commit was made (ISO 8601). */
  fecha_commit?: string;
  /** The graphify version that built it. */
  graphify?: string;
  /** Keeps a graph with far fewer nodes than the current one. */
  forzar?: boolean;
  /** The `graph.json`, already on disk; whoever wrote it removes it. */
  file: string;
}

export interface GraphQuery {
  project?: string;
}

export interface RemoveGraphInput {
  project: string;
  /** The repository's URL or its name; `_contratos` for the overlay. */
  repositorio: string;
  rama: string;
}

/** A branch name git would accept: without blanks or control characters, none of `~^:?*[\`, never `..`. */
const BRANCH = /^(?!\/)(?!.*(?:\.\.|\/\/|@\{))(?!.*[/.]$)[^\s~^:?*[\\\p{Cc}]{1,250}$/u;
const COMMIT = /^[0-9a-f]{7,64}$/;

/** The graph as a listing shows it: what it is, which commit, who uploaded it and how big it is. */
function graphSummary(manifest: GraphManifest) {
  return {
    proyecto: manifest.proyecto,
    repositorio: manifest.repo === OVERLAY_REPO ? OVERLAY_REPO : shownRepoUrl(manifest.repositorio),
    repo: manifest.repo,
    rama: manifest.rama,
    commit: manifest.commit,
    ...(manifest.fecha_commit ? { fecha_commit: manifest.fecha_commit } : {}),
    subido_en: manifest.subido_en,
    subido_por: manifest.subido_por,
    ...(manifest.comprobado_en ? { comprobado_en: manifest.comprobado_en } : {}),
    nodos: manifest.nodos,
    aristas: manifest.aristas,
    comunidades: manifest.comunidades,
    bytes: manifest.bytes,
    ...(manifest.omitidos ? { omitidos: manifest.omitidos } : {}),
    ...(manifest.colgantes ? { colgantes: manifest.colgantes } : {}),
    ...(manifest.externos ? { externos: manifest.externos } : {}),
    ...(manifest.forzado ? { forzado: true } : {}),
  };
}

/** The administrator, or a service account of at least contributor: a person's token never uploads a graph. */
export function requireUploader(actor: Actor): void {
  if (actor.role === 'admin' || (actor.service && hasRole(actor.role, 'contribuidor'))) return;
  throw new KbError('FORBIDDEN', 'Los grafos los suben el administrador y las cuentas de servicio del proyecto, no una persona');
}

/**
 * The name the graph of `repository` is kept under: the repository must be on the project's card, and no
 * other repository of the card may end in the same name.
 */
export function repoKeyOf(ctx: ServiceContext, actor: Actor, project: Entry, repository: string): string {
  if (repository === OVERLAY_REPO) return OVERLAY_REPO;
  assertRepositoryOf(ctx, actor, project, repository);
  const name = repositoryName(repository);
  const twins = repositoriesOf(project).filter((other) => normalizeRepoUrl(other) !== normalizeRepoUrl(repository) && repositoryName(other) === name);
  if (twins.length) {
    throw new KbError(
      'INVALID_ARGUMENT',
      `Otro repositorio del proyecto ${project.projectCode} también se llama ${name}: ${twins.map(shownRepoUrl).join(', ')}; sus grafos se pisarían`,
    );
  }
  if (!REPO_NAME.test(name)) throw new KbError('INVALID_ARGUMENT', `El nombre del repositorio ${name} no sirve como nombre de carpeta`);
  return name;
}

export function checkBranch(branch: string): void {
  if (!BRANCH.test(branch)) throw new KbError('INVALID_ARGUMENT', `Rama inválida: ${branch}`);
}

function failureOf(error: unknown): unknown {
  if (!(error instanceof GraphPrepareError)) return error;
  if (error.reason === 'formato') {
    return new KbError('INVALID_ARGUMENT', `El archivo ${error.message}`, error.problems.length ? { problemas: error.problems.slice(0, 10) } : undefined);
  }
  return new KbError('TOO_LARGE', `El grafo no se puede procesar: ${error.message}`);
}

/**
 * Stores a graph built by graphify as the current one of its repository and branch. The same file again
 * changes nothing; a graph that says it was built from another commit, or that lost more nodes than the
 * tolerance allows (unless forced), is refused and the current one stays.
 */
export function uploadGraph(ctx: ServiceContext, actor: Actor, input: UploadGraphInput) {
  return trackOperation(ctx, actor, 'subir_grafo', 'write', async () => {
    requireUploader(actor);
    const project = projectOrThrow(ctx, actor, input.project);
    const code = project.projectCode!;
    const repo = repoKeyOf(ctx, actor, project, input.repositorio.trim());
    const branch = input.rama.trim();
    checkBranch(branch);
    const commit = input.commit?.trim().toLowerCase();
    if (commit !== undefined && !COMMIT.test(commit)) throw new KbError('INVALID_ARGUMENT', `Commit inválido: ${input.commit}`);
    if (input.fecha_commit !== undefined && Number.isNaN(Date.parse(input.fecha_commit))) {
      throw new KbError('INVALID_ARGUMENT', `Fecha del commit inválida: ${input.fecha_commit}`);
    }
    const key: GraphKey = { project: code, repo, branch };
    const ids = [moduleOf(ctx, code, input.repositorio)?.id ?? project.id];
    const previous = await ctx.graphs.manifestOf(key);
    const sha256 = await fileSha256(input.file);
    if (previous && previous.sha256 === sha256) {
      // Nothing to process, but the builder is alive and the graph still describes the branch: the freshness warning counts from here.
      const confirmed = (await ctx.graphs.confirm(key, now(ctx))) ?? previous;
      const counts: Record<string, number> = { nodos: previous.nodos, aristas: previous.aristas };
      return { value: { ...graphSummary(confirmed), cambio: false }, ids, counts };
    }

    const { graphs } = ctx.deps.config;
    const outDir = await ctx.graphs.stagingDir();
    let prepared: PreparedGraph;
    try {
      prepared = await prepareInWorker({ file: input.file, overlay: repo === OVERLAY_REPO, outDir, maxBytes: graphs.maxGraphBytes }, graphs.prepareMemoryMb);
    } catch (error) {
      await rm(outDir, { recursive: true, force: true });
      throw failureOf(error);
    }
    try {
      const built = prepared.report.builtAtCommit?.toLowerCase();
      if (built && commit && !built.startsWith(commit) && !commit.startsWith(built)) {
        throw new KbError('INVALID_ARGUMENT', `El grafo se construyó con el commit ${built.slice(0, 12)} y la subida dice ${commit.slice(0, 12)}`);
      }
      const described = built ?? commit;
      if (!described) throw new KbError('INVALID_ARGUMENT', 'Falta el commit: el grafo no dice de qué commit se construyó');
      const smallest = previous ? Math.ceil(previous.nodos * (1 - graphs.shrinkTolerance)) : 0;
      if (previous && prepared.nodes < smallest && !input.forzar) {
        throw new KbError(
          'GRAPH_SHRUNK',
          `El grafo nuevo tiene ${prepared.nodes} nodos y el actual ${previous.nodos}: perdió más del ${Math.round(graphs.shrinkTolerance * 100)} %; se conserva el actual`,
          { nodos: prepared.nodes, nodos_actuales: previous.nodos },
          'forzar_subida',
        );
      }
      const manifest: GraphManifest = {
        version: 1,
        proyecto: code,
        repositorio: repo === OVERLAY_REPO ? OVERLAY_REPO : shownRepoUrl(input.repositorio.trim()),
        repo,
        rama: branch,
        commit: described,
        ...(input.fecha_commit ? { fecha_commit: new Date(input.fecha_commit).toISOString() } : {}),
        ...(input.graphify ? { graphify: input.graphify.slice(0, 40) } : {}),
        subido_en: now(ctx).toISOString(),
        subido_por: actor.user,
        canal: actor.client ?? 'cli',
        sha256: prepared.sha256,
        bytes: prepared.bytes,
        nodos: prepared.nodes,
        aristas: prepared.edges,
        comunidades: prepared.communities,
        colgantes: prepared.report.dangling,
        omitidos: prepared.report.omitted,
        externos: prepared.external,
        forzado: Boolean(previous && prepared.nodes < smallest),
      };
      await ctx.graphs.save(key, prepared, manifest);
      const counts: Record<string, number> = { nodos: manifest.nodos, aristas: manifest.aristas, omitidos: manifest.omitidos, colgantes: manifest.colgantes };
      return { value: { ...graphSummary(manifest), cambio: true, ...(previous ? { nodos_antes: previous.nodos } : {}) }, ids, counts };
    } catch (error) {
      await rm(outDir, { recursive: true, force: true });
      throw error;
    }
  });
}

/** The module whose code lives in `repository`, if the card of one says so: the audit line names it. */
function moduleOf(ctx: ServiceContext, code: string, repository: string): Entry | undefined {
  if (repository === OVERLAY_REPO) return undefined;
  const wanted = normalizeRepoUrl(repository);
  return ctx.deps.index
    .list({ project: code, types: ['modulo'], activeOnly: true })
    .find((module) => typeof module.frontmatter['repositorio'] === 'string' && normalizeRepoUrl(module.frontmatter['repositorio']) === wanted);
}

/** The graphs of the projects the actor sees, or of one of them. */
export function listGraphs(ctx: ServiceContext, actor: Actor, query: GraphQuery = {}) {
  return trackOperation(ctx, actor, 'listar_grafos', 'read', async () => {
    const code = query.project === undefined ? undefined : projectOrThrow(ctx, actor, query.project).projectCode!;
    const visible = (manifest: GraphManifest) => actor.projects === 'all' || actor.projects.has(manifest.proyecto);
    const manifests = (await ctx.graphs.list(code)).filter(visible);
    return { value: { grafos: manifests.map(graphSummary) } };
  });
}

/** Removes the graph of a repository and branch, administrator only; the next upload brings it back. */
export function removeGraph(ctx: ServiceContext, actor: Actor, input: RemoveGraphInput) {
  return trackOperation(ctx, actor, 'borrar_grafo', 'write', async () => {
    requireRole(actor, 'admin');
    const project = projectOrThrow(ctx, actor, input.project);
    const code = project.projectCode!;
    const wanted = input.repositorio.trim();
    // By name too: the repository may no longer be on the card.
    const repo = wanted === OVERLAY_REPO ? OVERLAY_REPO : wanted.includes('/') || wanted.includes(':') ? repositoryName(wanted) : wanted.toLowerCase();
    const branch = input.rama.trim();
    checkBranch(branch);
    if (!REPO_NAME.test(repo)) throw new KbError('INVALID_ARGUMENT', `Repositorio inválido: ${input.repositorio}`);
    const key: GraphKey = { project: code, repo, branch };
    const manifest = await ctx.graphs.manifestOf(key);
    if (!manifest || !(await ctx.graphs.remove(key))) {
      throw new KbError('NOT_FOUND', `No hay grafo de ${repo} en la rama ${branch} del proyecto ${code}`);
    }
    return { value: { ...graphSummary(manifest), borrado: true }, ids: [moduleOf(ctx, code, manifest.repositorio)?.id ?? project.id] };
  });
}

/** Removes what uploads cut short left in the store: the server does it when it starts. */
export function discardUnfinishedUploads(ctx: ServiceContext): Promise<void> {
  return ctx.graphs.clearStaging();
}
