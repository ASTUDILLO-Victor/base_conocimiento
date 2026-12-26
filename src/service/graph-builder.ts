import { canAccessProject, type Actor } from '../access/roles.ts';
import type { BuilderState, BuilderStatus, RequestMode } from '../graph/builder-state.ts';
import type { GraphConfig, Profile, RevisionMode } from '../graph/config.ts';
import { type ContractRules, resolveRules } from '../graph/contracts/rules.ts';
import { now, projectOrThrow, requireRole, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import { mainBranchOf } from './graph-queries.ts';
import { isManagedBuilder } from './builder-actor.ts';
import { allowedRepoHosts, hostAllowed } from './graph-credentials.ts';
import { requireUploader } from './graphs.ts';
import { normalizeRepoUrl, repositoryName, shownRepoUrl } from './repositories.ts';
import { repositoriesOf } from './summaries.ts';
import { isRetired } from './project-lifecycle.ts';
import { trackOperation } from './tracking.ts';

/**
 * The server's side of the graph builder (SC-2026-004): the plan it asks for every minute, the state it
 * reports at the end of each cycle, and the «rebuild now» the administrator asks from the panel. The plan and
 * the state are for the builder's service account (or the administrator); the builder never writes the audit
 * trail nor reads the vault: the server records each graph when it receives it.
 */

export interface PlannedRepo {
  url: string;
  repo: string;
  /** The configured branch, else the main branch of its module or of the project; null: the repository's default. */
  rama: string | null;
  perfil: Profile;
  excluir: string[];
  /** Read for the contracts (the variables files), never graphed. */
  solo_fuente?: true;
  /** What the panel asked of it (SC-2026-013: also `actualizar`), and when: the builder attends each request once. */
  pedido?: RequestMode;
  pedido_en?: string;
  /** «Esta noche» (SC-2026-014): attended inside the window, and the repository is not looked at before. */
  pedido_en_ventana?: true;
}

export interface PlannedProject {
  proyecto: string;
  repos: PlannedRepo[];
  /** With two or more repositories: the rules of their contracts and the branch the layer is kept under. */
  contratos?: ContractRules;
  rama_contratos?: string;
  /** When its repositories are looked at (SC-2026-013): every `minutos`, or only when asked. Absent: as before, every `intervaloMinutos`. */
  revision?: { modo: RevisionMode; minutos: number };
}

export interface RebuildInput {
  project: string;
  /** The repository's URL or its name; every active repository of the project when absent. */
  repositorio?: string;
  /** `reconstruir` (from scratch) when absent; `actualizar` asks GitLab at once and builds only what moved (SC-2026-013). */
  modo?: RequestMode;
  /** «Esta noche» (SC-2026-014): inside the builder's window, not now. */
  ventana?: boolean;
}

/** Of two requests for the same repository, the one that does more: from scratch covers an update. */
function strongest(a: RequestMode | undefined, b: RequestMode): RequestMode {
  return a === 'reconstruir' || b === 'reconstruir' ? 'reconstruir' : 'actualizar';
}

/**
 * With the builder run by the server (SC-2026-010), a builder apart is not taken: two would build the same graphs
 * and overwrite each other's state.
 */
function refuseApart(config: GraphConfig, actor: Actor): void {
  if (config.constructor.encendido && !isManagedBuilder(actor)) {
    throw new KbError('BUILDER_MANAGED', 'El servidor ya corre el constructor (Sistema → Grafos del panel): deténgalo ahí antes de usar uno aparte');
  }
}

/** The main branch the project's card names, which the queries choose the contracts layer by. */
function contractsBranch(ctx: ServiceContext, code: string): string {
  const branch = ctx.deps.index.projectEntry(code)?.frontmatter['rama_principal'];
  return typeof branch === 'string' && branch ? branch : 'principal';
}

/**
 * Notes when the plan first handed each rebuild to the builder, which runs it in that same minute: the panel
 * shows it as being built from then on, and as queued before. Written only when there is something new.
 */
async function noteDelivered(ctx: ServiceContext, read: BuilderState, proyectos: PlannedProject[]): Promise<void> {
  const handed = new Set(proyectos.flatMap((project) => project.repos.filter((repo) => repo.pedido).map((repo) => `${project.proyecto}/${repo.repo}`)));
  const fresh = (pedido: BuilderState['pedidos'][number]) => !pedido.entregado_en && handed.has(`${pedido.proyecto}/${pedido.repo}`);
  if (!read.pedidos.some(fresh)) return;
  const at = now(ctx).toISOString();
  await ctx.builderState.update((state) => ({
    next: { ...state, pedidos: state.pedidos.map((pedido) => (fresh(pedido) ? { ...pedido, entregado_en: at } : pedido)) },
    result: undefined,
  }));
}

/**
 * What the builder has to keep up to date: for each project the actor sees, its active repositories still on
 * the card, with their branch and profile, and the rebuilds asked; with two or more, the contracts' rules and
 * the repository of the variables files, mirrored as a source only.
 */
export function graphPlan(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'plan_grafos', 'read', async () => {
    requireUploader(actor);
    const [config, state, hosts] = await Promise.all([ctx.graphConfig.read(), ctx.builderState.read(), allowedRepoHosts(ctx)]);
    refuseApart(config, actor);
    const proyectos: PlannedProject[] = [];
    for (const code of Object.keys(config.proyectos).sort()) {
      const project = ctx.deps.index.projectEntry(code);
      // A retired project leaves the builder (SC-2026-064): its graph is no longer rebuilt.
      if (!project || !canAccessProject(actor, code) || isRetired(project)) continue;
      const settings = config.proyectos[code]!;
      const card = repositoriesOf(project);
      const asked = new Map(state.pedidos.filter((pedido) => pedido.proyecto === code).map((pedido) => [pedido.repo, pedido]));
      const planned = (url: string, fields: Omit<PlannedRepo, 'url' | 'repo' | 'rama'> & { rama?: string }): PlannedRepo => {
        const repo = repositoryName(url);
        const { rama, ...rest } = fields;
        const pedido = asked.get(repo);
        return {
          url: shownRepoUrl(url),
          repo,
          rama: rama ?? mainBranchOf(ctx, project, repo) ?? null,
          ...rest,
          ...(pedido ? { pedido: pedido.modo ?? 'reconstruir', pedido_en: pedido.pedido_en } : {}),
          ...(pedido?.en_ventana ? { pedido_en_ventana: true as const } : {}),
        };
      };
      const revision = {
        modo: settings.revision?.modo ?? 'periodica',
        minutos: settings.revision?.minutos ?? config.constructor.intervaloMinutos,
      } satisfies PlannedProject['revision'];
      const repos = Object.entries(settings.repos)
        // Only the servers the builder may talk to (SC-2026-041): another one never reaches it.
        .filter(([url, repo]) => repo.activo && hostAllowed(hosts, url) && card.some((listed) => normalizeRepoUrl(listed) === normalizeRepoUrl(url)))
        .map(([url, repo]) => planned(url, { ...(repo.rama ? { rama: repo.rama } : {}), perfil: repo.perfil, excluir: repo.excluir ?? [] }));
      if (!repos.length) continue;
      if (repos.length < 2) {
        proyectos.push({ proyecto: code, repos, revision });
        continue;
      }
      const rules = settings.contratos ?? {};
      const variables = resolveRules(rules).variables.repo;
      const source = card.find((url) => repositoryName(url) === variables);
      if (source && !repos.some((repo) => repo.repo === variables)) repos.push(planned(source, { perfil: 'personalizado', excluir: [], solo_fuente: true }));
      proyectos.push({ proyecto: code, repos, contratos: rules, rama_contratos: contractsBranch(ctx, code), revision });
    }
    await noteDelivered(ctx, state, proyectos);
    const { intervaloMinutos, paralelo, reconstruirCadaDias, horaReconstruccion, pesados, umbralPesadoMinutos, ventana } = config.constructor;
    return { value: { intervaloMinutos, paralelo, reconstruirCadaDias, horaReconstruccion, pesados, umbralPesadoMinutos, ventana, proyectos } };
  });
}

/**
 * Keeps what the builder reports, every minute and when a job ends (SC-2026-013): its heartbeat, the jobs ended
 * since its last report (the last `constructor.registros` are kept), what it works on and what waits, the
 * contracts report of each project, and it drops the requests a job attended. Like a health probe: only a
 * failure reaches the audit trail.
 */
export function reportBuilderStatus(ctx: ServiceContext, actor: Actor, input: BuilderStatus) {
  return trackOperation(ctx, actor, 'estado_constructor', 'read', async () => {
    requireUploader(actor);
    const projects = new Set([
      ...input.trabajos.map((job) => job.proyecto),
      ...(input.contratos ?? []).map((one) => one.proyecto),
      ...(input.en_curso ?? []).map((one) => one.proyecto),
      ...(input.cola ?? []).map((one) => one.proyecto),
    ]);
    const foreign = [...projects].filter((code) => !canAccessProject(actor, code));
    if (foreign.length) throw new KbError('FORBIDDEN', `Sin acceso a los proyectos ${foreign.join(', ')}`);
    const config = await ctx.graphConfig.read();
    refuseApart(config, actor);
    const { registros } = config.constructor;
    const at = now(ctx).toISOString();
    const attended = await ctx.builderState.update((state) => {
      const pedidos = state.pedidos.filter(
        (pedido) =>
          !input.trabajos.some((job) => job.proyecto === pedido.proyecto && job.repo === pedido.repo && Date.parse(job.inicio) >= Date.parse(pedido.pedido_en)),
      );
      const contratos = { ...state.contratos };
      for (const { proyecto, informe, fuentes } of input.contratos ?? []) contratos[proyecto] = { en: at, informe, fuentes };
      return {
        next: {
          ...state,
          latido: at,
          graphify: input.graphify,
          espejos_bytes: input.espejos_bytes,
          disco_libre_bytes: input.disco_libre_bytes,
          // A cycle that asked GitLab nothing keeps the last answer.
          ...(input.gitlab ? { gitlab: { estado: input.gitlab, en: at } } : {}),
          // What GitLab did with each credential of the panel; a scope the cycle did not use keeps its last answer.
          ...(input.credenciales?.length || state.credenciales
            ? {
                credenciales: {
                  ...state.credenciales,
                  ...Object.fromEntries((input.credenciales ?? []).map(({ alcance, estado }) => [alcance, { estado, en: at }])),
                },
              }
            : {}),
          trabajos: [...state.trabajos, ...input.trabajos].slice(-registros),
          contratos,
          // What it works on and what waits is the picture of this report, not added to the last one.
          en_curso: input.en_curso ?? [],
          cola: input.cola ?? [],
          pedidos,
        },
        result: state.pedidos.length - pedidos.length,
      };
    });
    return { value: { recibido: true, pedidos_atendidos: attended } };
  });
}

/**
 * Asks the builder for one active repository of a project, or all of them, in its next minute: from scratch
 * (`reconstruir`, the default), or an update that asks GitLab at once and builds only what moved (`actualizar`,
 * SC-2026-013). A request waiting for the same repository keeps the stronger of the two: from scratch covers an update.
 */
export function requestRebuild(ctx: ServiceContext, actor: Actor, input: RebuildInput) {
  return trackOperation(ctx, actor, 'reconstruir_grafos', 'write', async () => {
    requireRole(actor, 'admin');
    const project = projectOrThrow(ctx, actor, input.project);
    const code = project.projectCode!;
    const card = repositoriesOf(project);
    const settings = (await ctx.graphConfig.read()).proyectos[code];
    const active = Object.entries(settings?.repos ?? {})
      .filter(([url, repo]) => repo.activo && card.some((listed) => normalizeRepoUrl(listed) === normalizeRepoUrl(url)))
      .map(([url]) => repositoryName(url));
    const wanted = input.repositorio?.trim();
    const named = wanted === undefined ? undefined : wanted.includes('/') || wanted.includes(':') ? repositoryName(wanted) : wanted.toLowerCase();
    const repos = named === undefined ? active : active.filter((repo) => repo === named);
    if (!repos.length) {
      throw new KbError(
        'NOT_FOUND',
        named === undefined
          ? `El proyecto ${code} no tiene repositorios activos para graficar`
          : `${named} no es un repositorio activo de los grafos de ${code}`,
      );
    }
    const at = now(ctx).toISOString();
    const modo = input.modo ?? 'reconstruir';
    const later = input.ventana === true;
    await ctx.builderState.update((state) => {
      const waiting = (repo: string) => state.pedidos.find((pedido) => pedido.proyecto === code && pedido.repo === repo);
      return {
        next: {
          ...state,
          pedidos: [
            ...state.pedidos.filter((pedido) => pedido.proyecto !== code || !repos.includes(pedido.repo)),
            ...repos.map((repo) => {
              const before = waiting(repo);
              const pending = before && (before.modo ?? 'reconstruir');
              // One waiting for now comes sooner than one for tonight (SC-2026-014); at the same time, the same request or a
              // weaker one adds nothing: the one waiting stays, and with it the job that may be attending it.
              const sooner = before !== undefined && !before.en_ventana && later;
              if (before && (sooner || (Boolean(before.en_ventana) === later && pending === strongest(pending, modo)))) return before;
              return { proyecto: code, repo, pedido_en: at, pedido_por: actor.user, modo: strongest(pending, modo), ...(later ? { en_ventana: true } : {}) };
            }),
          ],
        },
        result: undefined,
      };
    });
    return { value: { pedido: true, proyecto: code, repos, modo, ...(later ? { ventana: true } : {}) }, ids: [project.id], counts: { repos: repos.length } };
  });
}
