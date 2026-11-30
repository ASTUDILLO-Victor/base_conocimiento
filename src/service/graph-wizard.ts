import path from 'node:path';
import * as z from 'zod/v4';
import { type Actor, canAccessProject } from '../access/roles.ts';
import type { QuestionBody } from '../builder/ipc.ts';
import type { Preview, Probe } from '../builder/preview.ts';
import { BuilderAnswerError, BuilderOffError, type BuilderSupervisor } from '../builder/supervisor.ts';
import { type Profile, type ProjectRevision, profileLines, type RepoGraphConfig, suggestProfile } from '../graph/config.ts';
import type { ContractRules, ManualContract } from '../graph/contracts/rules.ts';
import { scopeFor } from '../graph/credentials.ts';
import { JsonFile } from '../graph/json-file.ts';
import type { LoadedGraph } from '../graph/loaded.ts';
import { REPO_NAME } from '../graph/manifest.ts';
import { findNodes, hasNode } from '../graph/query.ts';
import type { Entry } from '../knowledge/types.ts';
import { contentVersion } from '../vault/repository.ts';
import { now, projectOrThrow, requireRole, type ServiceContext } from './context.ts';
import { updateEntry } from './entries.ts';
import { KbError } from './errors.ts';
import { requestRebuild } from './graph-builder.ts';
import { configureProjectGraphs } from './graph-config.ts';
import { credentialScopes } from './graph-credentials.ts';
import { mainBranchOf } from './graph-queries.ts';
import { checkBranch } from './graphs.ts';
import { normalizeRepoUrl, repositoryName, shownRepoUrl } from './repositories.ts';
import { repositoriesOf } from './summaries.ts';
import { trackOperation } from './tracking.ts';

/**
 * The graphs' wizard (SC-2026-014): what it shows of a project, what it asks the builder the server runs (whether
 * GitLab answers for a repository, its branches, what a profile and some exclusions would leave in its graph), and
 * what it saves when the administrator confirms a step. It saves through the same operations as the panel's screens:
 * a repository joins the card as the card's editor adds it, the configuration is written in one audited operation,
 * and «build now» or «tonight» is a request to the builder. The administrator's only.
 */

/** Where the wizard notes the step each project reached: it shows it again when the administrator comes back. */
export const WIZARD_FILE = 'asistente.json';
export const WIZARD_STEPS = 6;

const progressSchema = z.strictObject({
  version: z.literal(1),
  proyectos: z.record(z.string(), z.strictObject({ paso: z.number().int().min(1).max(WIZARD_STEPS), en: z.iso.datetime(), por: z.string().min(1).max(100) })),
});
type Progress = z.infer<typeof progressSchema>;

function progressFile(ctx: ServiceContext): JsonFile<Progress> {
  return new JsonFile(
    path.join(ctx.graphs.root, WIZARD_FILE),
    (raw, file) => {
      const parsed = progressSchema.safeParse(raw);
      if (parsed.success) return parsed.data;
      throw new Error(`${file} no es el avance del asistente de grafos: ${parsed.error.issues[0]?.message ?? ''}`);
    },
    () => ({ version: 1, proyectos: {} }),
  );
}

/** How long each question may take: GitLab answers in seconds; the files of a big branch may take minutes. */
const PROBE_MS = 60_000;
const PREVIEW_MS = 10 * 60_000;

/** A repository's address as the wizard takes a new one: https, without a user, ending in its name. */
const NEW_REPOSITORY = /^https:\/\/[^\s/?#@]+(?:\/[^\s/?#@]+)+$/i;

/** The builder's answer, or why there is none, as the service says it. */
async function ask<T>(builder: BuilderSupervisor, question: QuestionBody, timeoutMs: number): Promise<T> {
  try {
    return (await builder.ask(question, timeoutMs)) as T;
  } catch (error) {
    if (error instanceof BuilderOffError) throw new KbError('BUILDER_OFF', error.message);
    if (error instanceof BuilderAnswerError) throw new KbError('BUILDER_ERROR', error.message);
    throw error;
  }
}

/**
 * A repository the wizard may ask about: one of the card, as the card writes it; or a new one, an https address that
 * names a folder a graph can be kept under and that no other project's card lists (a repository is of one project,
 * ADR-016).
 */
function candidateOf(ctx: ServiceContext, actor: Actor, project: Entry, wanted: string): string {
  const card = repositoriesOf(project).find((repo) => normalizeRepoUrl(repo) === normalizeRepoUrl(wanted));
  if (card) return shownRepoUrl(card);
  const url = shownRepoUrl(wanted);
  if (!NEW_REPOSITORY.test(url)) {
    throw new KbError('INVALID_ARGUMENT', `«${url}» no es la dirección https de un repositorio, como https://gitlab.viamatica.com/grupo/repositorio.git`);
  }
  if (!REPO_NAME.test(repositoryName(url)))
    throw new KbError('INVALID_ARGUMENT', `El nombre del repositorio ${repositoryName(url)} no sirve como nombre de carpeta`);
  const other = ctx.deps.index
    .list({ types: ['proyecto'] })
    .find((entry) => entry.id !== project.id && repositoriesOf(entry).some((repo) => normalizeRepoUrl(repo) === normalizeRepoUrl(url)));
  if (other) {
    // An administrator limited to some projects does not learn the code of another one from the error.
    const whose = canAccessProject(actor, other.projectCode!) ? `del proyecto ${other.projectCode}` : 'de otro proyecto';
    throw new KbError('INVALID_ARGUMENT', `El repositorio ${url} ya es ${whose}: un repositorio es de un solo proyecto`);
  }
  return url;
}

/** The repositories of a project's card, each with what the wizard shows of it. */
function repoRows(
  ctx: ServiceContext,
  project: Entry,
  repos: Record<string, RepoGraphConfig>,
  scopes: string[],
  manifests: Awaited<ReturnType<ServiceContext['graphs']['list']>>,
) {
  const configured = new Map(Object.entries(repos).map(([url, settings]) => [normalizeRepoUrl(url), settings]));
  const technologies = Array.isArray(project.frontmatter['tecnologias']) ? project.frontmatter['tecnologias'].map(String) : [];
  const scoped = scopes.map((alcance) => ({ alcance }));
  return repositoriesOf(project).map((url) => {
    const name = repositoryName(url);
    const own = configured.get(normalizeRepoUrl(url));
    const branch = own?.rama ?? mainBranchOf(ctx, project, name) ?? null;
    const graph =
      manifests.find((manifest) => manifest.repo === name && (branch === null || manifest.rama === branch)) ??
      manifests.find((manifest) => manifest.repo === name);
    return {
      repositorio: shownRepoUrl(url),
      nombre: name,
      configurado: own !== undefined,
      activo: own?.activo ?? false,
      ...(own?.rama ? { rama: own.rama } : {}),
      rama_efectiva: branch,
      perfil: own?.perfil ?? suggestProfile(name, technologies),
      ...(own?.excluir?.length ? { excluir: own.excluir } : {}),
      /** The scope of the panel's credential that covers it; null when none does. */
      credencial: scopeFor(url, scoped)?.alcance ?? null,
      ...(graph ? { grafo: { rama: graph.rama, commit: graph.commit, nodos: graph.nodos } } : {}),
    };
  });
}

/** What the wizard shows of a project: its repositories, whether the builder runs, the step it reached. */
export function graphWizard(ctx: ServiceContext, actor: Actor, builder: BuilderSupervisor, code: string) {
  return trackOperation(ctx, actor, 'ver_asistente_grafos', 'read', async () => {
    requireRole(actor, 'admin');
    const project = projectOrThrow(ctx, actor, code);
    const projectCode = project.projectCode!;
    const [config, scopes, progress, manifests] = await Promise.all([
      ctx.graphConfig.read(),
      credentialScopes(ctx),
      progressFile(ctx).read(),
      ctx.graphs.list(projectCode),
    ]);
    const settings = config.proyectos[projectCode];
    return {
      value: {
        proyecto: projectCode,
        paso: progress.proyectos[projectCode]?.paso ?? 1,
        constructor: { encendido: config.constructor.encendido, corre: builder.running },
        ventana: config.constructor.ventana,
        credenciales: scopes.length,
        repos: repoRows(ctx, project, settings?.repos ?? {}, scopes, manifests),
        ...(settings?.revision ? { revision: settings.revision } : {}),
        ...(settings?.contratos ? { contratos: settings.contratos } : {}),
        tope_bytes: ctx.deps.config.graphs.maxGraphBytes,
      },
    };
  });
}

/** Whether GitLab answers for each repository, with the credential of its scope, on its branch (the default for a new one). */
export function probeWizardRepos(ctx: ServiceContext, actor: Actor, builder: BuilderSupervisor, code: string, input: { repositorios: string[] }) {
  return trackOperation(ctx, actor, 'probar_repositorios', 'read', async () => {
    requireRole(actor, 'admin');
    const project = projectOrThrow(ctx, actor, code);
    const repos = (await ctx.graphConfig.read()).proyectos[project.projectCode!]?.repos ?? {};
    const configured = new Map(Object.entries(repos).map(([url, settings]) => [normalizeRepoUrl(url), settings]));
    const resultados = await Promise.all(
      input.repositorios.map(async (wanted) => {
        const url = candidateOf(ctx, actor, project, wanted);
        const onCard = repositoriesOf(project).some((repo) => normalizeRepoUrl(repo) === normalizeRepoUrl(url));
        const branch = configured.get(normalizeRepoUrl(url))?.rama ?? (onCard ? mainBranchOf(ctx, project, repositoryName(url)) : undefined) ?? null;
        const probe = await ask<Probe>(builder, { tipo: 'probar', url, rama: branch }, PROBE_MS);
        return { repositorio: url, nuevo: !onCard, ...probe };
      }),
    );
    return { value: { proyecto: project.projectCode!, resultados } };
  });
}

/** The branches of a repository in GitLab, its default one and the one the wizard proposes: `development` if it has it. */
export function wizardBranches(ctx: ServiceContext, actor: Actor, builder: BuilderSupervisor, code: string, input: { repositorio: string }) {
  return trackOperation(ctx, actor, 'ramas_repositorio', 'read', async () => {
    requireRole(actor, 'admin');
    const project = projectOrThrow(ctx, actor, code);
    const url = candidateOf(ctx, actor, project, input.repositorio);
    const found = await ask<{ ramas: string[]; por_omision: string | null }>(builder, { tipo: 'ramas', url }, PROBE_MS);
    const sugerida = found.ramas.includes('development') ? 'development' : found.por_omision;
    return { value: { repositorio: url, ...found, sugerida } };
  });
}

export interface WizardPreviewInput {
  repositorio: string;
  rama: string;
  perfil: Profile;
  excluir?: string[];
}

/** What a profile and some exclusions would leave in a repository's graph, counted over its branch's files by the builder. */
export function wizardPreview(ctx: ServiceContext, actor: Actor, builder: BuilderSupervisor, code: string, input: WizardPreviewInput) {
  return trackOperation(ctx, actor, 'vista_previa_grafo', 'read', async () => {
    requireRole(actor, 'admin');
    const project = projectOrThrow(ctx, actor, code);
    const url = candidateOf(ctx, actor, project, input.repositorio);
    checkBranch(input.rama);
    const ofProfile = await profileLines(input.perfil);
    const lineas = [...ofProfile, ...(input.excluir ?? [])];
    const preview = await ask<Preview>(
      builder,
      { tipo: 'vista_previa', proyecto: project.projectCode!, repo: repositoryName(url), url, rama: input.rama, lineas },
      PREVIEW_MS,
    );
    return { value: { repositorio: url, perfil: input.perfil, lineas_perfil: ofProfile, ...preview, tope_bytes: ctx.deps.config.graphs.maxGraphBytes } };
  });
}

/** The graph of a repository of the project the wizard reads: the one of its planned branch, else its only one. */
async function graphOfRepo(ctx: ServiceContext, project: Entry, repo: string, branch: string | undefined): Promise<LoadedGraph | undefined> {
  const manifests = (await ctx.graphs.list(project.projectCode!)).filter((manifest) => manifest.repo === repo);
  const wanted = branch ?? mainBranchOf(ctx, project, repo);
  const manifest = manifests.find((one) => one.rama === wanted) ?? (manifests.length === 1 ? manifests[0] : undefined);
  if (!manifest) return undefined;
  return (await ctx.graphs.load({ project: manifest.proyecto, repo: manifest.repo, branch: manifest.rama }))?.graph;
}

/** Every end of the contracts declared by hand is a node of its repository's graph; if not, the problem names the most similar ones. */
async function assertManualNodes(
  ctx: ServiceContext,
  project: Entry,
  repos: Record<string, RepoGraphConfig>,
  manual: readonly ManualContract[],
): Promise<void> {
  const branches = new Map(Object.entries(repos).map(([url, settings]) => [repositoryName(url), settings.rama]));
  const graphs = new Map<string, Promise<LoadedGraph | undefined>>();
  const graphOf = (repo: string) => {
    let graph = graphs.get(repo);
    if (!graph) {
      graph = graphOfRepo(ctx, project, repo, branches.get(repo));
      graphs.set(repo, graph);
    }
    return graph;
  };
  const problemas: Array<{ campo: string; mensaje: string; parecidos?: string[] }> = [];
  for (const [position, contract] of manual.entries()) {
    for (const side of ['desde', 'hacia'] as const) {
      const { repo, nodo } = contract[side];
      const campo = `contratos.manuales.${position}.${side}`;
      const graph = await graphOf(repo);
      if (!graph) problemas.push({ campo, mensaje: `${repo} todavía no tiene grafo en el proyecto ${project.projectCode}` });
      else if (!hasNode(graph, nodo)) {
        problemas.push({ campo, mensaje: `${nodo} no es un nodo del grafo de ${repo}`, parecidos: findNodes(graph, nodo, 5).map((node) => node.id) });
      }
    }
  }
  if (problemas.length) {
    throw new KbError('INVALID_ARGUMENT', `Hay contratos a mano con nodos que no existen: ${problemas.map((one) => one.mensaje).join('; ')}`, { problemas });
  }
}

/** Adds new repositories to the project's card as its editor does (`update_entry`); returns the ones added. */
async function addToCard(ctx: ServiceContext, actor: Actor, project: Entry, wanted: readonly string[]): Promise<string[]> {
  const card = repositoriesOf(project);
  const added: string[] = [];
  for (const one of wanted) {
    const url = candidateOf(ctx, actor, project, one);
    const known = [...card, ...added].some((repo) => normalizeRepoUrl(repo) === normalizeRepoUrl(url));
    if (!known) added.push(url);
  }
  if (!added.length) return [];
  const raw = await ctx.deps.repo.read(project.path);
  if (raw === undefined) throw new KbError('NOT_FOUND', `La ficha del proyecto ${project.projectCode} ya no existe`);
  await updateEntry(ctx, actor, {
    id: project.id,
    expected_version: contentVersion(raw),
    operaciones: [{ op: 'set_field', campo: 'repositorios', valor: [...card, ...added] }],
    motivo: 'Repositorios agregados desde el asistente de grafos',
  });
  return added;
}

export interface WizardSaveInput {
  /** The step the administrator reached, which the wizard shows when coming back. */
  paso: number;
  /** New repositories for the project's card. */
  nuevos?: string[];
  /** The project's whole configuration of its repositories, as `PUT /graphs/config/proyectos/:codigo` takes it. */
  repos?: Record<string, RepoGraphConfig>;
  revision?: ProjectRevision;
  contratos?: ContractRules;
  /** «Construir ahora», or «esta noche», inside the builder's window. */
  construir?: 'ahora' | 'esta_noche';
}

/**
 * Saves a step of the wizard: the new repositories join the card, the configuration is written once (the contracts
 * declared by hand checked against the graphs), «build now» or «tonight» becomes an update request for the whole
 * project, and the step is noted.
 */
export async function saveGraphWizard(ctx: ServiceContext, actor: Actor, code: string, input: WizardSaveInput) {
  requireRole(actor, 'admin');
  const project = projectOrThrow(ctx, actor, code);
  const projectCode = project.projectCode!;
  const agregados = input.nuevos?.length ? await addToCard(ctx, actor, project, input.nuevos) : [];
  let configuracion: Awaited<ReturnType<typeof configureProjectGraphs>> | undefined;
  if (input.repos || input.revision || input.contratos) {
    // The card may hold new repositories by now.
    const card = projectOrThrow(ctx, actor, projectCode);
    const current = (await ctx.graphConfig.read()).proyectos[projectCode];
    const repos = input.repos ?? current?.repos ?? {};
    const contratos = input.contratos ?? current?.contratos;
    if (input.contratos?.manuales?.length) await assertManualNodes(ctx, card, repos, input.contratos.manuales);
    configuracion = await configureProjectGraphs(ctx, actor, projectCode, {
      repos,
      ...(contratos ? { contratos } : {}),
      ...(input.revision ? { revision: input.revision } : {}),
    });
  }
  const pedido = input.construir
    ? await requestRebuild(ctx, actor, { project: projectCode, modo: 'actualizar', ...(input.construir === 'esta_noche' ? { ventana: true } : {}) })
    : undefined;
  const at = now(ctx).toISOString();
  await progressFile(ctx).update((current) => ({
    next: { ...current, proyectos: { ...current.proyectos, [projectCode]: { paso: input.paso, en: at, por: actor.user } } },
    result: undefined,
  }));
  return { proyecto: projectCode, paso: input.paso, agregados, ...(configuracion ? { configuracion } : {}), ...(pedido ? { pedido } : {}) };
}

/** The nodes of a repository's graph that best match a text: the panel offers them for a contract declared by hand. */
export function graphNodes(ctx: ServiceContext, actor: Actor, input: { project: string; repo: string; q: string; limit?: number }) {
  return trackOperation(ctx, actor, 'buscar_nodos', 'read', async () => {
    requireRole(actor, 'admin');
    const project = projectOrThrow(ctx, actor, input.project);
    const repo = repositoryName(input.repo);
    const settings = (await ctx.graphConfig.read()).proyectos[project.projectCode!]?.repos ?? {};
    const branch = Object.entries(settings).find(([url]) => repositoryName(url) === repo)?.[1].rama;
    const graph = await graphOfRepo(ctx, project, repo, branch);
    if (!graph) throw new KbError('NOT_FOUND', `${repo} todavía no tiene grafo en el proyecto ${project.projectCode}`);
    return { value: { proyecto: project.projectCode!, repo, nodos: findNodes(graph, input.q, input.limit ?? 20) } };
  });
}
