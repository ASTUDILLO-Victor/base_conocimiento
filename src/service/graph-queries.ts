import type { Actor } from '../access/roles.ts';
import type { Entry } from '../knowledge/types.ts';
import type { LoadedGraph } from '../graph/loaded.ts';
import { type GraphManifest, OVERLAY_REPO } from '../graph/manifest.ts';
import { communityMembers, explainNode, findPath, queryGraph, type WalkMode } from '../graph/query.ts';
import type { GraphStats } from '../graph/stats.ts';
import { now, projectOrThrow, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { repositoryName } from './repositories.ts';
import { trackOperation } from './tracking.ts';

/**
 * Questions to the code graphs of a project (ADR-025), for whoever reads the project. Which graph: the
 * repository named (by URL or name) or, when the project has only one, that one; which branch: the one
 * named or, by default, the main branch of the repository's module, else of the project. Every answer
 * says which commit it describes and how many days old it is.
 */

export interface GraphTarget {
  project: string;
  /** The repository's URL or name (`gateway`); `_contratos` for the contracts between repositories. */
  repositorio?: string;
  rama?: string;
}

export interface GraphQueryInput extends GraphTarget {
  query: string;
  mode?: WalkMode;
  depth?: number;
  budget?: number;
}

export interface GraphExplainInput extends GraphTarget {
  node: string;
  relation?: string;
  budget?: number;
}

export interface GraphPathInput extends GraphTarget {
  source: string;
  target: string;
  undirected?: boolean;
  max_hops?: number;
}

export interface GraphSummaryInput extends GraphTarget {
  community?: number;
  top?: number;
  budget?: number;
}

const DAY_MS = 86_400_000;

/** How many whole days since the commit the graph describes (or since it was uploaded, when the commit's date is unknown). */
function daysOld(ctx: ServiceContext, manifest: GraphManifest): number {
  const since = Date.parse(manifest.fecha_commit ?? manifest.subido_en);
  return Math.max(0, Math.floor((now(ctx).getTime() - since) / DAY_MS));
}

function about(ctx: ServiceContext, manifest: GraphManifest) {
  return { proyecto: manifest.proyecto, repo: manifest.repo, rama: manifest.rama, commit: manifest.commit, dias_desde_commit: daysOld(ctx, manifest) };
}

/** The graphs of a project as `get_project` lists them: which repositories and branches, which commit, how old, how big. */
export async function graphsOfProject(ctx: ServiceContext, code: string) {
  return (await ctx.graphs.list(code)).map((manifest) => ({ ...about(ctx, manifest), nodos: manifest.nodos }));
}

/** The name a repository's graph is kept under, from its URL or its name. */
function repoNameOf(repository: string): string {
  const text = repository.trim();
  if (text === OVERLAY_REPO) return OVERLAY_REPO;
  return text.includes('/') || text.includes(':') ? repositoryName(text) : text.toLowerCase();
}

/** The main branch of the module whose code lives in `repo`, else the project's. */
function mainBranchOf(ctx: ServiceContext, project: Entry, repo: string): string | undefined {
  const module = ctx.deps.index
    .list({ project: project.projectCode!, types: ['modulo'], activeOnly: true })
    .find((entry) => typeof entry.frontmatter['repositorio'] === 'string' && repositoryName(entry.frontmatter['repositorio']) === repo);
  const branch = module?.frontmatter['rama_principal'] ?? project.frontmatter['rama_principal'];
  return typeof branch === 'string' ? branch : undefined;
}

/** The manifest of the graph a target points at, or why there is none to choose. */
async function chooseGraph(ctx: ServiceContext, actor: Actor, target: GraphTarget): Promise<GraphManifest> {
  const project = projectOrThrow(ctx, actor, target.project);
  const code = project.projectCode!;
  const manifests = await ctx.graphs.list(code);
  if (!manifests.length) throw new KbError('NOT_FOUND', `El proyecto ${code} no tiene grafos de código todavía`, undefined, 'usar_codigo_local');
  const repos = [...new Set(manifests.map((manifest) => manifest.repo))];
  let repo: string;
  if (target.repositorio !== undefined) {
    repo = repoNameOf(target.repositorio);
    if (!repos.includes(repo)) {
      throw new KbError(
        'NOT_FOUND',
        `El proyecto ${code} no tiene grafo de ${repo}; tiene de ${repos.join(', ')}`,
        { repositorios: repos },
        'usar_codigo_local',
      );
    }
  } else {
    const ofCode = repos.filter((name) => name !== OVERLAY_REPO);
    if (ofCode.length !== 1) {
      throw new KbError(
        'INVALID_ARGUMENT',
        `El proyecto ${code} tiene grafos de varios repositorios (${repos.join(', ')}): indique cuál`,
        { repositorios: repos },
        'elegir_grafo',
      );
    }
    repo = ofCode[0]!;
  }
  const branches = manifests.filter((manifest) => manifest.repo === repo);
  const names = branches.map((manifest) => manifest.rama);
  if (target.rama !== undefined) {
    const found = branches.find((manifest) => manifest.rama === target.rama!.trim());
    if (!found) {
      throw new KbError('NOT_FOUND', `No hay grafo de ${repo} en la rama ${target.rama}; hay de ${names.join(', ')}`, { ramas: names }, 'usar_codigo_local');
    }
    return found;
  }
  if (branches.length === 1) return branches[0]!;
  const main = mainBranchOf(ctx, project, repo);
  const found = branches.find((manifest) => manifest.rama === main);
  if (!found) {
    throw new KbError('INVALID_ARGUMENT', `Hay grafos de ${repo} en varias ramas (${names.join(', ')}): indique cuál`, { ramas: names }, 'elegir_grafo');
  }
  return found;
}

async function loadTarget(ctx: ServiceContext, actor: Actor, target: GraphTarget): Promise<{ manifest: GraphManifest; graph: LoadedGraph }> {
  const manifest = await chooseGraph(ctx, actor, target);
  const loaded = await ctx.graphs.load({ project: manifest.proyecto, repo: manifest.repo, branch: manifest.rama });
  if (!loaded) throw new KbError('NOT_FOUND', `El grafo de ${manifest.repo} en la rama ${manifest.rama} se acaba de borrar`);
  return loaded;
}

/** The part of the graph a question is about: the best matching nodes and a few hops around them, as graphify answers it. */
export function graphQuery(ctx: ServiceContext, actor: Actor, input: GraphQueryInput) {
  return trackOperation(ctx, actor, 'graph_query', 'read', async () => {
    const { manifest, graph } = await loadTarget(ctx, actor, input);
    const texto = queryGraph(graph, input.query, { mode: input.mode ?? 'bfs', depth: input.depth ?? 3, budget: input.budget ?? 2000 });
    return { value: { ...about(ctx, manifest), texto } };
  });
}

/** One node, by label, file path or id, with its neighbors. */
export function graphExplain(ctx: ServiceContext, actor: Actor, input: GraphExplainInput) {
  return trackOperation(ctx, actor, 'graph_explain', 'read', async () => {
    const { manifest, graph } = await loadTarget(ctx, actor, input);
    const texto = explainNode(graph, input.node, { ...(input.relation ? { relation: input.relation } : {}), budget: input.budget ?? 2000 });
    return { value: { ...about(ctx, manifest), texto } };
  });
}

/** The shortest way between two symbols, following who calls or imports whom. */
export function graphPath(ctx: ServiceContext, actor: Actor, input: GraphPathInput) {
  return trackOperation(ctx, actor, 'graph_path', 'read', async () => {
    const { manifest, graph } = await loadTarget(ctx, actor, input);
    const texto = findPath(graph, input.source, input.target, { undirected: input.undirected ?? false, maxHops: input.max_hops ?? 8 });
    return { value: { ...about(ctx, manifest), texto } };
  });
}

/**
 * What a graph holds, without loading it: counts, the most connected symbols and the largest communities;
 * with `community`, the members of that one.
 */
export function graphSummary(ctx: ServiceContext, actor: Actor, input: GraphSummaryInput) {
  return trackOperation<Record<string, unknown>>(ctx, actor, 'graph_summary', 'read', async () => {
    if (input.community !== undefined) {
      const { manifest, graph } = await loadTarget(ctx, actor, input);
      return { value: { ...about(ctx, manifest), texto: communityMembers(graph, input.community, input.budget ?? 2000) } };
    }
    const manifest = await chooseGraph(ctx, actor, input);
    const key = { project: manifest.proyecto, repo: manifest.repo, branch: manifest.rama };
    const stats: GraphStats | undefined = await ctx.graphs.statsOf(key);
    if (!stats) throw new KbError('NOT_FOUND', `El grafo de ${manifest.repo} en la rama ${manifest.rama} se acaba de borrar`);
    const top = input.top ?? 10;
    return {
      value: {
        ...about(ctx, manifest),
        nodos: stats.nodos,
        aristas: stats.aristas,
        comunidades: stats.comunidades,
        ...(stats.externos ? { externos: stats.externos } : {}),
        por_tipo: stats.por_tipo,
        por_relacion: stats.por_relacion,
        por_confianza: stats.por_confianza,
        nodos_dios: stats.nodos_dios.slice(0, top),
        mayores_comunidades: stats.lista_comunidades.slice(0, top),
      },
    };
  });
}
