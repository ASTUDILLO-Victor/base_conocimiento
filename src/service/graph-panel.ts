import { canAccessProject, type Actor } from '../access/roles.ts';
import type { BuilderJob, BuilderState } from '../graph/builder-state.ts';
import type { GraphConfig } from '../graph/config.ts';
import { buildContracts, type ContractReport, type FileIndex } from '../graph/contracts/build.ts';
import { type ContractRules, DEFAULT_RULES, type ResolvedRules, rulesReadingSources } from '../graph/contracts/rules.ts';
import { daysUnsent, type GraphManifest, OVERLAY_REPO } from '../graph/manifest.ts';
import type { Entry } from '../knowledge/types.ts';
import { now, projectOrThrow, requireRole, type ServiceContext } from './context.ts';
import { mainBranchOf } from './graph-queries.ts';
import { normalizeRepoUrl, repositoryName, shownRepoUrl } from './repositories.ts';
import { credentialsSummary } from './graph-credentials.ts';
import { repositoriesOf } from './summaries.ts';
import { trackOperation } from './tracking.ts';

/**
 * What the panel shows of the code graphs (SC-2026-006): every graph of the projects the actor sees with the
 * state of its builder, the builder itself, and the contracts' preview with rules not saved yet. A reviewer
 * reads the first two; the preview belongs to the project's tabs, the administrator's.
 */

/** Where a repository's graph stands, the first that applies: being built, waiting (asked, or a build waiting for its lane), failed, not sent, built. */
export const GRAPH_STATES = ['construyendo', 'en_cola', 'fallido', 'sin_enviar', 'construido'] as const;
export type GraphState = (typeof GRAPH_STATES)[number];

/**
 * Minutes without a report after which the builder counts as stopped. Since SC-2026-013 it reports every minute,
 * also while it builds, so three minutes of silence are enough: before, it reported at the end of each cycle and it
 * took three intervals, never under an hour.
 */
export const SILENCE_MINUTES = 3;

const MINUTE_MS = 60_000;

type Pedido = BuilderState['pedidos'][number];
type Running = NonNullable<BuilderState['en_curso']>[number];

/** An active repository of the configuration that is still on its project's card, with the branch it is built from. */
interface ActiveRepo {
  proyecto: string;
  repo: string;
  repositorio: string;
  /** null: the repository's default branch, which only the builder knows. */
  rama: string | null;
}

function activeRepos(ctx: ServiceContext, config: GraphConfig, actor: Actor): ActiveRepo[] {
  const found: ActiveRepo[] = [];
  for (const [code, settings] of Object.entries(config.proyectos)) {
    const project = ctx.deps.index.projectEntry(code);
    if (!project || !canAccessProject(actor, code)) continue;
    const card = repositoriesOf(project);
    for (const [url, repo] of Object.entries(settings.repos)) {
      if (!repo.activo || !card.some((listed) => normalizeRepoUrl(listed) === normalizeRepoUrl(url))) continue;
      const name = repositoryName(url);
      found.push({ proyecto: code, repo: name, repositorio: shownRepoUrl(url), rama: repo.rama ?? mainBranchOf(ctx, project, name) ?? null });
    }
  }
  return found;
}

/** The graph of an active repository: the one of its branch, else its only one when the branch is the default. */
function graphOf(active: ActiveRepo, manifests: readonly GraphManifest[]): GraphManifest | undefined {
  const own = manifests.filter((manifest) => manifest.proyecto === active.proyecto && manifest.repo === active.repo);
  return active.rama === null ? (own.length === 1 ? own[0] : undefined) : own.find((manifest) => manifest.rama === active.rama);
}

/** A row of the graphs' list: a stored graph, or an active repository that has none yet (without `grafo`). */
interface GraphRow {
  proyecto: string;
  repo: string;
  repositorio: string;
  /** Empty when the repository builds its default branch and no job said which one it is. */
  rama: string;
  /** Kept up to date by the builder: the planned branch of an active repository, or the contracts. */
  activo: boolean;
  estado: GraphState;
  grafo?: {
    commit: string;
    fecha_commit?: string;
    enviado_en: string;
    dias_sin_enviar: number;
    nodos: number;
    aristas: number;
    graphify?: string;
  };
  ultimo_trabajo?: BuilderJob;
  pedido?: Pedido;
  /** What the builder does with it now, as its last report said (SC-2026-013). */
  en_curso?: Omit<Running, 'proyecto' | 'repo'>;
  /** How long its last build took: what the one running will likely take. */
  ultima_construccion_ms?: number;
}

/** What the builder does with a repository, without naming it again: its row already does. */
function withoutRepo({ proyecto: _project, repo: _repo, ...rest }: Running): Omit<Running, 'proyecto' | 'repo'> {
  return rest;
}

function stateOf(input: { pedido?: Pedido; job?: BuilderJob; manifest?: GraphManifest; stale: boolean; building: boolean; waiting: boolean }): GraphState {
  if (input.building) return 'construyendo';
  if (input.pedido || input.waiting) return 'en_cola';
  if (input.job?.resultado === 'error') return 'fallido';
  if (!input.manifest || input.stale) return 'sin_enviar';
  return 'construido';
}

/**
 * Every graph of the projects the actor sees, and every active repository still without one, each with its
 * state, its last job and its pending rebuild; and the figures Inicio shows. Sorted by project, repository
 * and branch.
 */
export function graphsOverview(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'ver_grafos', 'read', async () => {
    requireRole(actor, 'revisor');
    const [config, state, all] = await Promise.all([ctx.graphConfig.read(), ctx.builderState.read(), ctx.graphs.list()]);
    const manifests = all.filter((manifest) => canAccessProject(actor, manifest.proyecto));
    const at = now(ctx).getTime();
    const staleAfter = ctx.deps.config.graphs.staleAfterDays;
    const active = activeRepos(ctx, config, actor);
    const lastJob = (proyecto: string, repo: string, rama: string | null) =>
      state.trabajos.findLast((job) => job.proyecto === proyecto && job.repo === repo && (rama === null || job.rama === rama));
    const pedidoOf = (proyecto: string, repo: string) => state.pedidos.find((pedido) => pedido.proyecto === proyecto && pedido.repo === repo);
    // What the builder does with a planned repository now: building it, or its build waiting for a lane (SC-2026-013).
    const runningOf = (proyecto: string, repo: string) => state.en_curso?.find((one) => one.proyecto === proyecto && one.repo === repo);
    const waitingBuild = (proyecto: string, repo: string) =>
      state.cola?.some((one) => one.proyecto === proyecto && one.repo === repo && one.fase === 'construir') ?? false;
    const lastBuild = (proyecto: string, repo: string) =>
      state.trabajos.findLast((job) => job.proyecto === proyecto && job.repo === repo && job.resultado === 'construido')?.duracion_ms;
    /** What a planned repository adds to its row: its state and what the builder does with it now. */
    const liveOf = (proyecto: string, repo: string, job: BuilderJob | undefined, extra: { manifest?: GraphManifest; stale: boolean }) => {
      const pedido = pedidoOf(proyecto, repo);
      const running = runningOf(proyecto, repo);
      const took = lastBuild(proyecto, repo);
      const en_curso = running ? withoutRepo(running) : undefined;
      return {
        estado: stateOf({
          ...(pedido ? { pedido } : {}),
          ...(job ? { job } : {}),
          ...extra,
          building: running?.fase === 'construir',
          waiting: waitingBuild(proyecto, repo),
        }),
        ...(job ? { ultimo_trabajo: job } : {}),
        ...(pedido ? { pedido } : {}),
        ...(en_curso ? { en_curso } : {}),
        ...(took !== undefined ? { ultima_construccion_ms: took } : {}),
      };
    };

    const rows = manifests.map((manifest): GraphRow => {
      const planned = active.find((one) => one.proyecto === manifest.proyecto && one.repo === manifest.repo);
      // A rebuild and the polls build the planned branch: another branch of the same repository has neither.
      const isPlanned = planned !== undefined && graphOf(planned, manifests) === manifest;
      const job = manifest.repo === OVERLAY_REPO ? undefined : lastJob(manifest.proyecto, manifest.repo, manifest.rama);
      const sinEnviar = daysUnsent(manifest, at);
      const stale = sinEnviar > staleAfter;
      return {
        proyecto: manifest.proyecto,
        repo: manifest.repo,
        repositorio: manifest.repo === OVERLAY_REPO ? OVERLAY_REPO : shownRepoUrl(manifest.repositorio),
        rama: manifest.rama,
        activo: manifest.repo === OVERLAY_REPO || isPlanned,
        grafo: {
          commit: manifest.commit,
          ...(manifest.fecha_commit ? { fecha_commit: manifest.fecha_commit } : {}),
          enviado_en: manifest.comprobado_en ?? manifest.subido_en,
          dias_sin_enviar: sinEnviar,
          nodos: manifest.nodos,
          aristas: manifest.aristas,
          ...(manifest.graphify ? { graphify: manifest.graphify } : {}),
        },
        ...(isPlanned
          ? liveOf(manifest.proyecto, manifest.repo, job, { manifest, stale })
          : { estado: stateOf({ ...(job ? { job } : {}), manifest, stale, building: false, waiting: false }), ...(job ? { ultimo_trabajo: job } : {}) }),
      };
    });
    for (const one of active) {
      if (graphOf(one, manifests)) continue;
      const job = lastJob(one.proyecto, one.repo, one.rama);
      rows.push({
        proyecto: one.proyecto,
        repo: one.repo,
        repositorio: one.repositorio,
        rama: one.rama ?? job?.rama ?? '',
        activo: true,
        ...liveOf(one.proyecto, one.repo, job, { stale: true }),
      });
    }
    rows.sort((a, b) => a.proyecto.localeCompare(b.proyecto) || a.repo.localeCompare(b.repo) || a.rama.localeCompare(b.rama));

    const oldest = [...manifests].sort((a, b) => daysUnsent(b, at) - daysUnsent(a, at))[0];
    const count = (wanted: GraphState) => rows.filter((row) => row.estado === wanted).length;
    return {
      value: {
        dias_aviso: staleAfter,
        grafos: rows,
        resumen: {
          grafos: manifests.length,
          ...(oldest
            ? { mas_viejo: { proyecto: oldest.proyecto, repo: oldest.repo, rama: oldest.rama, enviado_en: oldest.comprobado_en ?? oldest.subido_en } }
            : {}),
          construyendo: count('construyendo'),
          en_cola: count('en_cola'),
          fallidos: count('fallido'),
          sin_enviar: count('sin_enviar'),
        },
      },
    };
  });
}

/**
 * The builder as its last report left it: its heartbeat (and whether it is missed, when there is something to
 * build), graphify's version, whether GitLab answered it, its disk, what it works on and what waits in its queue
 * (SC-2026-013), the requests from the panel and its last jobs, the newest first. The webhook waits for SC-2026-005.
 */
export function builderOverview(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'ver_constructor', 'read', async () => {
    requireRole(actor, 'revisor');
    const [config, state] = await Promise.all([ctx.graphConfig.read(), ctx.builderState.read()]);
    const visible = (code: string) => canAccessProject(actor, code);
    const silence = SILENCE_MINUTES;
    const expected = activeRepos(ctx, config, actor).length > 0;
    const heard = state.latido === undefined ? undefined : (now(ctx).getTime() - Date.parse(state.latido)) / MINUTE_MS;
    return {
      value: {
        ...(state.latido ? { latido: state.latido } : {}),
        esperado: expected,
        sin_latido: expected && (heard === undefined || heard > silence),
        minutos_sin_latido: silence,
        ...(state.graphify ? { graphify: state.graphify } : {}),
        ...(state.gitlab ? { gitlab: state.gitlab } : {}),
        ...(state.espejos_bytes !== undefined ? { espejos_bytes: state.espejos_bytes } : {}),
        ...(state.disco_libre_bytes !== undefined ? { disco_libre_bytes: state.disco_libre_bytes } : {}),
        constructor: config.constructor,
        cola: state.pedidos.filter((pedido) => visible(pedido.proyecto)),
        en_curso: (state.en_curso ?? []).filter((one) => visible(one.proyecto)),
        en_espera: (state.cola ?? []).filter((one) => visible(one.proyecto)),
        trabajos: state.trabajos.filter((job) => visible(job.proyecto)).reverse(),
        webhook: { activo: false },
        // Counts only: the scopes and the tokens are the administrator's (SC-2026-011).
        credenciales: await credentialsSummary(ctx),
      },
    };
  });
}

export interface ContractsPreviewInput {
  project: string;
  /** Rules not saved yet; without them, the saved ones. */
  reglas?: ContractRules;
}

export interface ContractsPreview {
  proyecto: string;
  /** The saved rules, and the value each one left out takes. */
  reglas: ContractRules;
  predeterminadas: ResolvedRules;
  /** The preview is of rules not saved yet. */
  borrador: boolean;
  /** The groups of rules whose change only the builder's next cycle answers. */
  fuentes_cambian: string[];
  /** When the builder reported the sources; absent while it has not. */
  fuentes_en?: string;
  /** What the builder last built. */
  ultimo?: ContractReport;
  /** The layer these rules would build now: its report, the variables used and not declared, and the repositories joined. */
  vista?: ContractReport & { sin_declarar: Array<{ repo: string; variable: string; archivo: string; linea: number }>; repos: string[] };
}

/** The repositories of a project the contracts join, with the files of each one's graph. */
async function fileIndexes(ctx: ServiceContext, project: Entry, config: GraphConfig, manifests: readonly GraphManifest[]): Promise<FileIndex> {
  const index: FileIndex = {};
  const code = project.projectCode!;
  const card = repositoriesOf(project);
  for (const [url, settings] of Object.entries(config.proyectos[code]?.repos ?? {})) {
    if (!settings.activo || !card.some((listed) => normalizeRepoUrl(listed) === normalizeRepoUrl(url))) continue;
    const repo = repositoryName(url);
    const manifest = graphOf({ proyecto: code, repo, repositorio: url, rama: settings.rama ?? mainBranchOf(ctx, project, repo) ?? null }, manifests);
    if (!manifest) continue;
    const files = await ctx.graphs.fileIndexOf({ project: code, repo, branch: manifest.rama });
    if (files) index[repo] = files;
  }
  return index;
}

/**
 * The contracts of a project as the rules given would build them, from the sources the builder last reported
 * and the graphs the server has, without saving anything; and what the builder last built. A rule that changes
 * what the builder reads (a repository, a file, a pattern, a proxy key) cannot be answered with those
 * sources: `fuentes_cambian` names it, and its result arrives with the builder's next cycle.
 */
export function previewContracts(ctx: ServiceContext, actor: Actor, input: ContractsPreviewInput) {
  return trackOperation(ctx, actor, 'vista_contratos', 'read', async () => {
    requireRole(actor, 'admin');
    const project = projectOrThrow(ctx, actor, input.project);
    const code = project.projectCode!;
    const [config, state, manifests] = await Promise.all([ctx.graphConfig.read(), ctx.builderState.read(), ctx.graphs.list(code)]);
    const saved = config.proyectos[code]?.contratos ?? {};
    const rules = input.reglas ?? saved;
    const reported = state.contratos[code];
    const base: ContractsPreview = {
      proyecto: code,
      reglas: saved,
      predeterminadas: DEFAULT_RULES,
      borrador: input.reglas !== undefined,
      fuentes_cambian: rulesReadingSources(saved, rules),
    };
    if (!reported) return { value: base };

    const index = await fileIndexes(ctx, project, config, manifests);
    const { capa, informe } = buildContracts(rules, reported.fuentes, index);
    const faltan = capa.links
      .filter((edge) => edge.env_gap)
      .map((edge) => ({
        repo: edge.source.slice(0, edge.source.indexOf('::')),
        variable: edge.context,
        archivo: edge.source_file,
        linea: Number(edge.source_location.slice(1)),
      }));
    const preview: ContractsPreview = {
      ...base,
      fuentes_en: reported.en,
      ultimo: reported.informe,
      vista: { ...informe, sin_declarar: faltan, repos: Object.keys(index).sort() },
    };
    return { value: preview };
  });
}
