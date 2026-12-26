import { canAccessProject, type Actor } from '../access/roles.ts';
import type { Entry } from '../knowledge/types.ts';
import type { LoadedGraph } from '../graph/loaded.ts';
import { type GraphManifest, OVERLAY_REPO } from '../graph/manifest.ts';
import { communityMembers, explainNode, findPath, type Impact, impactOf, impactText, queryGraph, type WalkMode } from '../graph/query.ts';
import { linkTarget } from '../knowledge/note.ts';
import { confidenceOf } from '../knowledge/verification.ts';
import { type GraphStats, graphStats } from '../graph/stats.ts';
import { now, projectOrThrow, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { projectsNamed, repositoryName } from './repositories.ts';
import { trackOperation } from './tracking.ts';

/**
 * Questions to the code graphs of a project (ADR-025), for whoever reads the project. Which graph: the
 * repository named (by URL or name); without one, the project's only repository or, when it has several,
 * all of them joined through the contracts between them. Which branch: the one named or, by default, the
 * main branch of the repository's module, else of the project. Every answer says which commit each graph
 * describes and how many days old it is.
 */

export interface GraphListInput {
  /** A project's code or the URL of one of its repositories; without it, every project the actor sees. */
  project?: string;
}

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

export interface GraphImpactInput extends GraphTarget {
  node: string;
  depth?: number;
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

/**
 * The graphs the actor may ask, of every project they see or of the ones `project` names (by code or by a
 * repository's URL): which repositories and branches, which commit, how old, how big.
 */
export function graphList(ctx: ServiceContext, actor: Actor, input: GraphListInput = {}) {
  return trackOperation(ctx, actor, 'graph_list', 'read', async () => {
    const named = input.project === undefined ? undefined : new Set(projectsNamed(ctx, actor, input.project).map((project) => project.projectCode!));
    const manifests = (await ctx.graphs.list()).filter((manifest) => canAccessProject(actor, manifest.proyecto) && (!named || named.has(manifest.proyecto)));
    return { value: { grafos: manifests.map((manifest) => ({ ...about(ctx, manifest), nodos: manifest.nodos })) } };
  });
}

/** The name a repository's graph is kept under, from its URL or its name. */
function repoNameOf(repository: string): string {
  const text = repository.trim();
  if (text === OVERLAY_REPO) return OVERLAY_REPO;
  return text.includes('/') || text.includes(':') ? repositoryName(text) : text.toLowerCase();
}

/** The main branch of the module whose code lives in `repo`, else the project's. */
export function mainBranchOf(ctx: ServiceContext, project: Entry, repo: string): string | undefined {
  const module = ctx.deps.index
    .list({ project: project.projectCode!, types: ['modulo'], activeOnly: true })
    .find((entry) => typeof entry.frontmatter['repositorio'] === 'string' && repositoryName(entry.frontmatter['repositorio']) === repo);
  const branch = module?.frontmatter['rama_principal'] ?? project.frontmatter['rama_principal'];
  return typeof branch === 'string' ? branch : undefined;
}

/** What a question is asked to: one graph, or the union of the project's (with the repositories left out and why). */
type Choice = { one: GraphManifest } | { members: GraphManifest[]; omitidos: Array<{ repo: string; ramas: string[] }> };

/** The graphs a target points at, or why there is none to choose. */
async function chooseGraphs(ctx: ServiceContext, actor: Actor, target: GraphTarget): Promise<Choice> {
  const project = projectOrThrow(ctx, actor, target.project);
  const code = project.projectCode!;
  const manifests = await ctx.graphs.list(code);
  if (!manifests.length) throw new KbError('NOT_FOUND', `El proyecto ${code} no tiene grafos de código todavía`, undefined, 'usar_codigo_local');
  const repos = [...new Set(manifests.map((manifest) => manifest.repo))];
  const branchesOf = (repo: string) => manifests.filter((manifest) => manifest.repo === repo);
  const wanted = target.rama?.trim();

  /** The graph of `repo` on the branch asked for, else its only one or its main branch; undefined when that leaves none. */
  const branchOf = (repo: string, branch: string | undefined) => {
    const branches = branchesOf(repo);
    if (branch !== undefined) return branches.find((manifest) => manifest.rama === branch);
    if (branches.length === 1) return branches[0];
    const main = mainBranchOf(ctx, project, repo);
    return branches.find((manifest) => manifest.rama === main);
  };

  /** One repository: a branch that is not there, or several without a main one, is an error. */
  const single = (repo: string): Choice => {
    const found = branchOf(repo, wanted);
    if (found) return { one: found };
    const names = branchesOf(repo).map((manifest) => manifest.rama);
    if (wanted !== undefined) {
      throw new KbError('NOT_FOUND', `No hay grafo de ${repo} en la rama ${wanted}; hay de ${names.join(', ')}`, { ramas: names }, 'usar_codigo_local');
    }
    throw new KbError('INVALID_ARGUMENT', `Hay grafos de ${repo} en varias ramas (${names.join(', ')}): indique cuál`, { ramas: names }, 'elegir_grafo');
  };

  if (target.repositorio !== undefined) {
    const repo = repoNameOf(target.repositorio);
    if (!repos.includes(repo)) {
      throw new KbError(
        'NOT_FOUND',
        `El proyecto ${code} no tiene grafo de ${repo}; tiene de ${repos.join(', ')}`,
        { repositorios: repos },
        'usar_codigo_local',
      );
    }
    return single(repo);
  }
  const ofCode = repos.filter((name) => name !== OVERLAY_REPO);
  if (!ofCode.length) {
    throw new KbError('NOT_FOUND', `El proyecto ${code} tiene solo la capa de contratos, ningún grafo de código`, undefined, 'usar_codigo_local');
  }
  if (ofCode.length === 1) return single(ofCode[0]!);

  // Several repositories: all of them joined. The contracts are not a branch of code: they keep their own.
  const members: GraphManifest[] = [];
  const omitidos: Array<{ repo: string; ramas: string[] }> = [];
  for (const repo of repos) {
    const found = branchOf(repo, repo === OVERLAY_REPO ? undefined : wanted);
    if (found) members.push(found);
    else omitidos.push({ repo, ramas: branchesOf(repo).map((manifest) => manifest.rama) });
  }
  if (!members.some((member) => member.repo !== OVERLAY_REPO)) {
    const why = wanted !== undefined ? `ningún repositorio tiene grafo en la rama ${wanted}` : 'ningún repositorio tiene grafo en su rama principal';
    throw new KbError('INVALID_ARGUMENT', `No se pueden unir los grafos de ${code}: ${why}`, { omitidos }, 'elegir_grafo');
  }
  return { members, omitidos };
}

/** What an answer says about the graphs it comes from: one, or the members of a union. */
type About =
  | ReturnType<typeof about>
  | {
      proyecto: string;
      union: true;
      grafos: Array<Omit<ReturnType<typeof about>, 'proyecto'>>;
      omitidos?: Array<{ repo: string; ramas: string[] }>;
      contratos_sin_resolver?: number;
    };

/** The graph or the union a choice names, loaded, and what the answer says about it. */
async function loadChoice(ctx: ServiceContext, choice: Choice): Promise<{ about: About; graph: LoadedGraph }> {
  if ('one' in choice) {
    const { one } = choice;
    const loaded = await ctx.graphs.load({ project: one.proyecto, repo: one.repo, branch: one.rama });
    if (!loaded) throw new KbError('NOT_FOUND', `El grafo de ${one.repo} en la rama ${one.rama} se acaba de borrar`);
    return { about: about(ctx, loaded.manifest), graph: loaded.graph };
  }
  const { members, omitidos } = choice;
  const graph = await ctx.graphs.loadUnion(members[0]!.proyecto, members);
  const unresolved = graph.graph.external.length;
  return {
    about: {
      proyecto: members[0]!.proyecto,
      union: true,
      grafos: members.map((member) => {
        const { proyecto: _proyecto, ...rest } = about(ctx, member);
        return rest;
      }),
      ...(omitidos.length ? { omitidos } : {}),
      // Contract ends that name a node no uploaded graph has: a repository missing, or code renamed since.
      ...(unresolved ? { contratos_sin_resolver: unresolved } : {}),
    },
    graph,
  };
}

async function loadTarget(ctx: ServiceContext, actor: Actor, target: GraphTarget) {
  return loadChoice(ctx, await chooseGraphs(ctx, actor, target));
}

/** The part of the graph a question is about: the best matching nodes and a few hops around them, as graphify answers it. */
export function graphQuery(ctx: ServiceContext, actor: Actor, input: GraphQueryInput) {
  return trackOperation(ctx, actor, 'graph_query', 'read', async () => {
    const target = await loadTarget(ctx, actor, input);
    const texto = queryGraph(target.graph, input.query, { mode: input.mode ?? 'bfs', depth: input.depth ?? 3, budget: input.budget ?? 2000 });
    return { value: { ...target.about, texto } };
  });
}

/** One node, by label, file path or id, with its neighbors. */
export function graphExplain(ctx: ServiceContext, actor: Actor, input: GraphExplainInput) {
  return trackOperation(ctx, actor, 'graph_explain', 'read', async () => {
    const target = await loadTarget(ctx, actor, input);
    const texto = explainNode(target.graph, input.node, { ...(input.relation ? { relation: input.relation } : {}), budget: input.budget ?? 2000 });
    return { value: { ...target.about, texto } };
  });
}

/**
 * Who depends on a node (SC-2026-065), by level up to three hops, and the entries of the base that affect the modules of
 * the files reached (fixes, decisions…), with their confidence. The panel and `graph_impact` answer the same.
 */
export function graphImpact(ctx: ServiceContext, actor: Actor, input: GraphImpactInput) {
  return trackOperation(ctx, actor, 'graph_impact', 'read', async () => {
    const target = await loadTarget(ctx, actor, input);
    const depth = Math.min(Math.max(input.depth ?? 1, 1), IMPACT_MAX_DEPTH);
    const impact = impactOf(target.graph, input.node, { depth, budget: input.budget ?? IMPACT_BUDGET });
    // Not found or ambiguous: the message says which, and the rest is empty.
    let answer: ImpactAnswer = { texto: '', niveles: [], recortado: false, entradas: [] };
    if ('message' in impact) answer = { ...answer, mensaje: impact.message, texto: impact.message };
    else {
      const files = new Set([impact.nodo.file, ...impact.niveles.flat().map((item) => item.file)].filter(Boolean));
      const entradas = entriesOfFiles(ctx, actor, input.project, files);
      const texto = [
        impactText(impact),
        ...(entradas.length
          ? ['Entradas de la base sobre esos módulos:', ...entradas.map((entry) => `  ${entry.id} [${entry.confianza}] ${entry.titulo}`)]
          : []),
      ].join('\n');
      answer = { ...impact, entradas, texto };
    }
    return { value: { ...target.about, ...answer } };
  });
}

/** What the impact of a node answers: the node and its levels, or the message of why not. */
interface ImpactAnswer {
  texto: string;
  mensaje?: string;
  nodo?: Impact['nodo'];
  niveles: Impact['niveles'];
  recortado: boolean;
  entradas: Array<{ id: string; titulo: string; tipo: string; confianza: string }>;
}

/** How deep the impact goes, at most (SC-2026-065, recommendation 1), and how many nodes it shows by default. */
export const IMPACT_MAX_DEPTH = 3;
export const IMPACT_BUDGET = 200;

/** A file of the graph against the code paths of a module: `src/db.ts` is in `src/`. */
export function underPath(file: string, route: string): boolean {
  const normal = (text: string) =>
    text
      .replaceAll('\\', '/')
      .replace(/^\.?\//, '')
      .toLowerCase();
  const base = normal(route).replace(/\/+$/, '');
  const name = normal(file);
  return base.length > 0 && (name === base || name.startsWith(`${base}/`));
}

/** The entries of the project that affect the modules whose code paths hold any of the files, with their confidence. */
function entriesOfFiles(ctx: ServiceContext, actor: Actor, project: string, files: ReadonlySet<string>) {
  const code = project.toUpperCase();
  if (!canAccessProject(actor, code)) return [];
  const modules = ctx.deps.index
    .list({ project: code, types: ['modulo'], activeOnly: true })
    .filter((module) => {
      const routes = Array.isArray(module.frontmatter['rutas_codigo'])
        ? (module.frontmatter['rutas_codigo'] as unknown[]).filter((one): one is string => typeof one === 'string')
        : [];
      return routes.some((route) => [...files].some((file) => underPath(file, route)));
    })
    .map((module) => module.id);
  if (!modules.length) return [];
  const affects = (entry: Entry) =>
    (entry.moduleId !== undefined && modules.includes(entry.moduleId)) ||
    (Array.isArray(entry.frontmatter['afecta']) && (entry.frontmatter['afecta'] as unknown[]).some((link) => modules.includes(linkTarget(link) ?? '')));
  return ctx.deps.index
    .list({ project: code, activeOnly: true })
    .filter((entry) => entry.type !== 'modulo' && affects(entry))
    .slice(0, 30)
    .map((entry) => ({ id: entry.id, titulo: entry.title, tipo: entry.type, confianza: confidenceOf(entry) }));
}

/** The shortest way between two symbols, following who calls or imports whom; across repositories, through the contracts. */
export function graphPath(ctx: ServiceContext, actor: Actor, input: GraphPathInput) {
  return trackOperation(ctx, actor, 'graph_path', 'read', async () => {
    const target = await loadTarget(ctx, actor, input);
    const texto = findPath(target.graph, input.source, input.target, { undirected: input.undirected ?? false, maxHops: input.max_hops ?? 8 });
    return { value: { ...target.about, texto } };
  });
}

/** The statistics of a union, computed once per joined graph. */
const UNION_STATS = new WeakMap<LoadedGraph, GraphStats>();

function unionStats(graph: LoadedGraph): GraphStats {
  let stats = UNION_STATS.get(graph);
  if (!stats) {
    stats = graphStats(graph);
    UNION_STATS.set(graph, stats);
  }
  return stats;
}

/**
 * What a graph holds, without loading it: counts, the most connected symbols and the largest communities;
 * with `community`, the members of that one. A union is loaded and counted once.
 */
export function graphSummary(ctx: ServiceContext, actor: Actor, input: GraphSummaryInput) {
  return trackOperation<Record<string, unknown>>(ctx, actor, 'graph_summary', 'read', async () => {
    const choice = await chooseGraphs(ctx, actor, input);
    let header: About;
    let stats: GraphStats | undefined;
    if ('one' in choice && input.community === undefined) {
      const key = { project: choice.one.proyecto, repo: choice.one.repo, branch: choice.one.rama };
      header = about(ctx, choice.one);
      stats = await ctx.graphs.statsOf(key);
      if (!stats) throw new KbError('NOT_FOUND', `El grafo de ${choice.one.repo} en la rama ${choice.one.rama} se acaba de borrar`);
    } else {
      const target = await loadChoice(ctx, choice);
      if (input.community !== undefined) {
        return { value: { ...target.about, texto: communityMembers(target.graph, input.community, input.budget ?? 2000) } };
      }
      header = target.about;
      stats = unionStats(target.graph);
    }
    const top = input.top ?? 10;
    return {
      value: {
        ...header,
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
