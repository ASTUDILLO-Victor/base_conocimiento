import { canAccessProject, type Actor } from '../access/roles.ts';
import {
  type BuilderConfig,
  type ContractsConfig,
  type GraphConfig,
  PROFILES,
  type Profile,
  profileLines,
  type ProjectGraphConfig,
  type ProjectRevision,
  type RepoGraphConfig,
  suggestProfile,
} from '../graph/config.ts';
import { OVERLAY_REPO } from '../graph/manifest.ts';
import type { Entry } from '../knowledge/types.ts';
import { projectOrThrow, requireRole, type ServiceContext, requireWholeServer } from './context.ts';
import { KbError } from './errors.ts';
import { mainBranchOf } from './graph-queries.ts';
import { checkBranch, repoKeyOf } from './graphs.ts';
import { checkRepoUrl, normalizeRepoUrl, repositoryName, shownRepoUrl } from './repositories.ts';
import { repositoriesOf } from './summaries.ts';
import { trackOperation } from './tracking.ts';

/**
 * What the builder graphs (SC-2026-002), read by a reviewer or more and written by the administrator only:
 * a wrong branch or profile would mislead every agent that reads the graph. Only a repository on the
 * project's card can be configured; one taken off the card keeps its configuration, shown as orphaned.
 */

export interface ProjectGraphInput {
  /** By the repository's URL, as the project's card lists it. */
  repos: Record<string, RepoGraphConfig>;
  contratos?: ContractsConfig;
  /** When the builder looks at the project (SC-2026-013); the one it had stays when absent. */
  revision?: ProjectRevision;
}

export type BuilderInput = Partial<BuilderConfig>;

/** A repository of the card as the configuration sees it: configured, or inactive with the profile it most likely needs. */
function repoView(ctx: ServiceContext, project: Entry, url: string, settings: RepoGraphConfig | undefined) {
  const name = repositoryName(url);
  const branch = settings?.rama ?? mainBranchOf(ctx, project, name) ?? null;
  if (settings) return { repositorio: shownRepoUrl(url), configurado: true, ...settings, rama_efectiva: branch };
  const technologies = Array.isArray(project.frontmatter['tecnologias']) ? project.frontmatter['tecnologias'].map(String) : [];
  return { repositorio: shownRepoUrl(url), configurado: false, activo: false, rama_efectiva: branch, perfil_sugerido: suggestProfile(name, technologies) };
}

/** The repositories configured for a project, by the normalized form of their URL. */
function configuredOf(config: GraphConfig, code: string): Map<string, [string, RepoGraphConfig]> {
  return new Map(Object.entries(config.proyectos[code]?.repos ?? {}).map(([url, settings]) => [normalizeRepoUrl(url), [url, settings]]));
}

/**
 * The configuration as the panel shows it: for every project the actor sees, each repository of its card
 * with its effective branch (configured or not), and the configured repositories no card lists any more.
 */
export function graphConfig(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'ver_config_grafos', 'read', async () => {
    requireRole(actor, 'revisor');
    const config = await ctx.graphConfig.read();
    const cards = new Map(ctx.deps.index.list({ types: ['proyecto'] }).map((project) => [project.projectCode!, project]));
    const codes = [...new Set([...cards.keys(), ...Object.keys(config.proyectos)])].filter((code) => canAccessProject(actor, code)).sort();
    const proyectos: Record<string, unknown> = {};
    const huerfanos: Array<Record<string, unknown>> = [];
    for (const code of codes) {
      const project = cards.get(code);
      const configured = configuredOf(config, code);
      const card = project ? repositoriesOf(project) : [];
      for (const [normalized, [url, settings]] of configured) {
        if (!card.some((repo) => normalizeRepoUrl(repo) === normalized)) huerfanos.push({ proyecto: code, repositorio: url, ...settings });
      }
      if (!project || (!card.length && !configured.size)) continue;
      const contracts = config.proyectos[code]?.contratos;
      const revision = config.proyectos[code]?.revision;
      proyectos[code] = {
        repos: card.map((url) => repoView(ctx, project, url, configured.get(normalizeRepoUrl(url))?.[1])),
        ...(contracts ? { contratos: contracts } : {}),
        ...(revision ? { revision } : {}),
      };
    }
    // What each profile leaves out, for the panel to show next to the choice (SC-2026-006).
    const contenido_perfiles = Object.fromEntries(
      await Promise.all(PROFILES.map(async (profile) => [profile, await profileLines(profile)] as const)),
    ) as Record<Profile, string[]>;
    return { value: { version: config.version, constructor: config.constructor, perfiles: PROFILES, contenido_perfiles, proyectos, huerfanos } };
  });
}

/** What changed between two configurations of a project's repositories: the audit line counts it. */
function changesOf(before: Record<string, RepoGraphConfig>, after: Record<string, RepoGraphConfig>): Record<string, number> {
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  const counts = {
    repos: Object.keys(after).length,
    activos: Object.values(after).filter((repo) => repo.activo).length,
    agregados: 0,
    quitados: 0,
    cambiados: 0,
  };
  for (const key of keys) {
    if (!(key in before)) counts.agregados++;
    else if (!(key in after)) counts.quitados++;
    else if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) counts.cambiados++;
  }
  return counts;
}

/**
 * Replaces the configuration of a project's repositories. Each one must be on the card, under a name no
 * other repository of the card shares (their graphs would overwrite each other); it is kept under the
 * URL as the card writes it. Without repositories nor contracts, the project leaves the configuration. When
 * the project's revision (SC-2026-013) is not given, the one it had stays: the screens that save repositories or
 * contracts do not lose it; and so do its contracts declared by hand (SC-2026-014) when the rules come without
 * `manuales` (an empty list removes them).
 */
export function configureProjectGraphs(ctx: ServiceContext, actor: Actor, code: string, input: ProjectGraphInput) {
  return trackOperation(ctx, actor, 'configurar_grafos', 'write', async () => {
    requireRole(actor, 'admin');
    const project = projectOrThrow(ctx, actor, code);
    const projectCode = project.projectCode!;
    const repos: Record<string, RepoGraphConfig> = {};
    for (const [url, settings] of Object.entries(input.repos)) {
      const wanted = url.trim();
      if (wanted === OVERLAY_REPO)
        throw new KbError('INVALID_ARGUMENT', 'Los contratos entre repositorios se configuran en «contratos», no como un repositorio');
      // A repository of the card may be named in any form git writes it; what is kept is the card's address, in the one
      // form allowed (SC-2026-015). An address that names none of the card's repositories is checked as such first.
      const onCard = repositoriesOf(project).find((repo) => normalizeRepoUrl(repo) === normalizeRepoUrl(wanted));
      if (!onCard) checkRepoUrl(wanted);
      repoKeyOf(ctx, actor, project, wanted);
      const key = checkRepoUrl(shownRepoUrl(onCard!));
      if (key in repos) throw new KbError('INVALID_ARGUMENT', `El repositorio ${key} aparece dos veces`);
      if (settings.rama !== undefined) checkBranch(settings.rama);
      repos[key] = settings;
    }
    const { entry, counts } = await ctx.graphConfig.update((current) => {
      const proyectos = { ...current.proyectos };
      const before = proyectos[projectCode];
      const revision = input.revision ?? before?.revision;
      // The contracts declared by hand (SC-2026-014) stay when the rules come without them: the contracts' tab saves only the rules.
      const kept = before?.contratos?.manuales;
      const contratos = input.contratos && input.contratos.manuales === undefined && kept ? { ...input.contratos, manuales: kept } : input.contratos;
      const entry: ProjectGraphConfig = { repos, ...(contratos ? { contratos } : {}), ...(revision ? { revision } : {}) };
      const counts = changesOf(proyectos[projectCode]?.repos ?? {}, repos);
      if (Object.keys(repos).length || input.contratos) proyectos[projectCode] = entry;
      else delete proyectos[projectCode];
      return { next: { ...current, proyectos }, result: { entry, counts } };
    });
    return { value: { proyecto: projectCode, ...entry }, ids: [project.id], counts };
  });
}

/**
 * What the installation fixes in `grafos/config.json` and the panel only shows (SC-2026-015): the mirrors' folder and
 * the graphify the builder runs. Each is a way to make the server run a program, so no request changes them.
 */
export const INSTALLATION_VALUES = ['espejos', 'graphify'] as const;

/** Changes the values of the builder that are given; the rest stay. */
export function configureGraphBuilder(ctx: ServiceContext, actor: Actor, input: BuilderInput) {
  return trackOperation(ctx, actor, 'configurar_grafos', 'write', async () => {
    requireWholeServer(actor);
    const fixed = INSTALLATION_VALUES.filter((key) => input[key] !== undefined);
    if (fixed.length) {
      throw new KbError('INVALID_ARGUMENT', `${fixed.join(' y ')}: los fija la instalación del servidor en grafos/config.json; el panel solo los muestra`, {
        problemas: fixed.map((campo) => ({ campo, mensaje: 'Lo fija la instalación del servidor; el panel solo lo muestra.' })),
      });
    }
    const given = Object.entries(input).filter(([, value]) => value !== undefined);
    if (!given.length) throw new KbError('INVALID_ARGUMENT', 'Indique al menos un valor del constructor');
    const { builder, changed } = await ctx.graphConfig.update((current) => {
      const builder = { ...current.constructor, ...Object.fromEntries(given) } as BuilderConfig;
      // By value: the window is an object.
      const changed = given.filter(([key, value]) => JSON.stringify(current.constructor[key as keyof BuilderConfig]) !== JSON.stringify(value)).length;
      return { next: { ...current, constructor: builder }, result: { builder, changed } };
    });
    return { value: builder, counts: { cambiados: changed } };
  });
}
