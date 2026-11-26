import { createHash } from 'node:crypto';
import { lstat, readdir, readFile, statfs, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { BuilderJob, BuilderStatus } from '../graph/builder-state.ts';
import { profileLines } from '../graph/config.ts';
import { buildContracts, type FileIndex, fileIndex } from '../graph/contracts/build.ts';
import { extractSources } from '../graph/contracts/sources.ts';
import type { JsonFile } from '../graph/json-file.ts';
import { OVERLAY_REPO } from '../graph/manifest.ts';
import type { PlannedProject, PlannedRepo } from '../service/graph-builder.ts';
import type { CredentialState } from '../graph/credentials.ts';
import { checkout, commitDate, credentialScopeOf, MissingBranchError, MissingCredentialError, remoteHead } from './git.ts';
import { buildGraph, graphifyVersion, writeIgnore } from './graphify.ts';
import { redact } from './run.ts';
import type { BuilderLink, BuilderPlan } from './server.ts';
import { type LocalState, localState, type RepoState } from './state.ts';

/**
 * The graph builder (SC-2026-004): a process of its own next to the server that keeps the graphs of the main
 * branches and the contracts between repositories up to date. Every minute it asks the server for its plan, a
 * local question; every `intervaloMinutos` it asks GitLab for the head of each branch, and a «rebuild now» does
 * not wait for that. A repository that moved is fetched into its mirror and built (updated, or from scratch
 * weekly and when graphify changes); one that did not is sent again once a day, so the server knows the builder
 * lives. Then the contracts of a project with something new, and the state. A repository that fails does not
 * stop the others, and waits 1, 2, 4… cycles (up to 12) before it is tried again.
 */

const MINUTE = 60_000;
const MAX_WAIT_CYCLES = 12;
/** Short on purpose: graphify fails with paths past 260 characters. */
export const DEFAULT_MIRRORS = path.join(path.parse(process.cwd()).root, 'kb-grafos', 'espejos');

export interface BuilderOptions {
  server: BuilderLink;
  /** The mirrors' folder, short (graphify fails past 260 characters): `C:\kb-grafos\espejos`. */
  root: string;
  graphify: string;
  now?: () => Date;
  log?: (line: string) => void;
}

/** The local day, which the daily send and the weekly rebuild count by. */
function dayOf(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function daysBetween(from: Date, to: Date): number {
  const midnight = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  return Math.round((midnight(to) - midnight(from)) / 86_400_000);
}

/** GitLab refused the credential, as git says it: not a network failure. */
const REFUSED = /authentication failed|access denied|http basic|could not read username|\b40[13]\b/i;

/** What GitLab did with each scope's credential in a cycle: accepted once is accepted; else refused, else no answer. */
function credentialStates(seen: Map<string, Set<CredentialState>>): Array<{ alcance: string; estado: CredentialState }> {
  return [...seen].map(([alcance, states]) => ({
    alcance,
    estado: states.has('aceptada') ? 'aceptada' : states.has('rechazada') ? 'rechazada' : 'sin_respuesta',
  }));
}

/** Runs `tasks` with at most `limit` at a time. */
async function pool<T>(tasks: Array<() => Promise<T>>, limit: number): Promise<T[]> {
  const results: T[] = [];
  let next = 0;
  const worker = async () => {
    while (next < tasks.length) {
      const index = next++;
      results[index] = await tasks[index]!();
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, tasks.length)) }, worker));
  return results;
}

/** What the files under `dir` take, without following links. */
async function sizeOf(dir: string): Promise<number> {
  let total = 0;
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) total += await sizeOf(full);
    else if (entry.isFile()) total += (await lstat(full)).size;
  }
  return total;
}

async function exists(file: string): Promise<boolean> {
  return lstat(file).then(
    () => true,
    () => false,
  );
}

export class GraphBuilder {
  readonly #server: BuilderLink;
  readonly #root: string;
  readonly #graphify: string;
  readonly #now: () => Date;
  readonly #log: (line: string) => void;
  readonly #state: JsonFile<LocalState>;
  #lastPoll = Number.NEGATIVE_INFINITY;

  constructor(options: BuilderOptions) {
    this.#server = options.server;
    this.#root = options.root;
    this.#graphify = options.graphify;
    this.#now = options.now ?? (() => new Date());
    this.#log = options.log ?? (() => undefined);
    this.#state = localState(options.root);
  }

  /** New credentials came (SC-2026-011): the next minute asks GitLab again, to know whether it takes them. */
  pollSoon(): void {
    this.#lastPoll = Number.NEGATIVE_INFINITY;
  }

  /** One minute: asks the plan, and runs a cycle when the poll is due or the panel asked a rebuild. */
  async tick(): Promise<BuilderJob[] | undefined> {
    const plan = await this.#server.plan();
    const now = this.#now().getTime();
    const due = now - this.#lastPoll >= plan.intervaloMinutos * MINUTE;
    const asked = plan.proyectos.some((project) => project.repos.some((repo) => repo.pedido));
    if (!due && !asked) return undefined;
    if (due) this.#lastPoll = now;
    return this.cycle(plan, due);
  }

  /** Until `signal` aborts, a tick every minute; a failure (the server down) is logged and the next minute tries again. */
  async loop(signal: AbortSignal): Promise<void> {
    while (!signal.aborted) {
      try {
        await this.tick();
      } catch (error) {
        this.#log(`no se pudo completar el ciclo: ${redact((error as Error).message)}`);
      }
      await new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, MINUTE);
        signal.addEventListener('abort', () => {
          clearTimeout(timer);
          resolve();
        });
      });
    }
  }

  /** One cycle: every repository of the plan when `due`, else only those the panel asked; then contracts and state. */
  async cycle(plan: BuilderPlan, due = true): Promise<BuilderJob[]> {
    const state = await this.#state.read();
    const version = await graphifyVersion(this.#graphify);
    const context = {
      plan,
      state,
      version,
      cycle: state.ciclos + 1,
      changed: state.graphify !== undefined && state.graphify !== version,
      now: this.#now(),
      gitlab: { answered: 0, failed: 0 },
      credentials: new Map<string, Set<CredentialState>>(),
    };
    const touched = new Set<string>();
    const tasks = plan.proyectos.flatMap((project) =>
      project.repos
        .filter((repo) => due || repo.pedido)
        .map((repo) => async () => {
          const job = await this.#repository(project, repo, context);
          if (job?.resultado === 'construido') touched.add(project.proyecto);
          return job;
        }),
    );
    const jobs = (await pool(tasks, plan.paralelo)).filter((job): job is BuilderJob => job !== undefined);
    const contratos: NonNullable<BuilderStatus['contratos']> = [];
    for (const project of plan.proyectos.filter((one) => one.contratos !== undefined)) {
      const built = await this.#contracts(project, state, touched.has(project.proyecto), context.now).catch((error: Error) => {
        this.#log(`${project.proyecto} contratos: ${redact(error.message)}`);
        return undefined;
      });
      if (built) contratos.push(built);
    }
    state.graphify = version;
    state.ciclos = context.cycle;
    await this.#state.update(() => ({ next: state, result: undefined }));
    // One answer is enough to know the credential works; only when none came does GitLab count as failing.
    const { answered, failed } = context.gitlab;
    const credenciales = credentialStates(context.credentials);
    await this.#server.report({
      graphify: version,
      espejos_bytes: await sizeOf(this.#root),
      disco_libre_bytes: await statfs(this.#root).then((info) => info.bavail * info.bsize),
      ...(answered ? { gitlab: 'ok' as const } : failed ? { gitlab: 'falla' as const } : {}),
      trabajos: jobs,
      ...(contratos.length ? { contratos } : {}),
      ...(credenciales.length ? { credenciales } : {}),
    });
    return jobs;
  }

  mirrorOf(project: string, repo: string): string {
    return path.join(this.#root, project, repo);
  }

  /** One repository: built when it moved, when asked, or when it is due from scratch; else sent again once a day. */
  async #repository(
    project: PlannedProject,
    repo: PlannedRepo,
    context: {
      plan: BuilderPlan;
      state: LocalState;
      version: string;
      cycle: number;
      changed: boolean;
      now: Date;
      gitlab: { answered: number; failed: number };
      credentials: Map<string, Set<CredentialState>>;
    },
  ): Promise<BuilderJob | undefined> {
    const key = `${project.proyecto}/${repo.repo}`;
    const entry: RepoState = context.state.repos[key] ?? { fallos: 0, esperar_hasta: 0 };
    context.state.repos[key] = entry;
    const asked = repo.pedido === 'reconstruir';
    if (!asked && entry.esperar_hasta > context.cycle) return undefined;
    const started = this.#now();
    const job = { proyecto: project.proyecto, repo: repo.repo, inicio: started.toISOString(), origen: asked ? ('panel' as const) : ('sondeo' as const) };
    const elapsed = () => this.#now().getTime() - started.getTime();
    let rama = repo.rama ?? entry.rama ?? 'desconocida';
    const scope = credentialScopeOf(repo.url);
    const noteCredential = (state: CredentialState) => {
      if (scope) context.credentials.set(scope, (context.credentials.get(scope) ?? new Set()).add(state));
    };
    try {
      const head = await remoteHead(repo.url, repo.rama).then(
        (found) => {
          context.gitlab.answered += 1;
          noteCredential('aceptada');
          return found;
        },
        (error: unknown) => {
          if (error instanceof MissingBranchError) {
            context.gitlab.answered += 1;
            noteCredential('aceptada');
          } else if (!(error instanceof MissingCredentialError)) {
            context.gitlab.failed += 1;
            noteCredential(REFUSED.test((error as Error).message) ? 'rechazada' : 'sin_respuesta');
          }
          throw error;
        },
      );
      rama = head.rama;
      const dir = this.mirrorOf(project.proyecto, repo.repo);
      const graph = path.join(dir, 'graphify-out', 'graph.json');
      const weekly = entry.de_cero_en !== undefined && this.#rebuildDue(new Date(entry.de_cero_en), context);
      const fromScratch = !repo.solo_fuente && (asked || context.changed || weekly || entry.de_cero_en === undefined || !(await exists(graph)));
      const moved = entry.commit !== head.commit || entry.rama !== head.rama;
      const today = dayOf(context.now);
      let result: BuilderJob['resultado'] = 'sin_cambios';
      let commit = entry.commit ?? head.commit;
      if (moved || fromScratch || asked) {
        commit = await checkout(dir, repo.url, head.rama);
        if (!repo.solo_fuente) {
          await writeIgnore(dir, [...(await profileLines(repo.perfil)), ...repo.excluir]);
          const file = await buildGraph(this.#graphify, dir, fromScratch);
          const uploaded = await this.#server.upload(file, {
            project: project.proyecto,
            repositorio: repo.url,
            rama: head.rama,
            commit,
            fecha_commit: await commitDate(dir),
            graphify: context.version,
          });
          entry.enviado = today;
          if (fromScratch) entry.de_cero_en = context.now.toISOString();
          result = uploaded.cambio ? 'construido' : 'sin_cambios';
        }
        if (repo.solo_fuente || moved) result = 'construido';
        entry.rama = head.rama;
        entry.commit = commit;
        entry.construido_en = context.now.toISOString();
      } else if (!repo.solo_fuente && entry.enviado !== today) {
        // The same graph again: the server only notes it still describes the branch, and that the builder lives.
        await this.#server.upload(graph, { project: project.proyecto, repositorio: repo.url, rama: head.rama, commit, graphify: context.version });
        entry.enviado = today;
      }
      entry.fallos = 0;
      entry.esperar_hasta = 0;
      this.#log(
        `${key} (${head.rama}) ${commit.slice(0, 10)}: ${result}${fromScratch && result === 'construido' ? ' de cero' : ''} en ${(elapsed() / 1000).toFixed(1)} s`,
      );
      return { ...job, rama, commit, duracion_ms: elapsed(), resultado: result, de_cero: fromScratch };
    } catch (error) {
      entry.fallos += 1;
      entry.esperar_hasta = context.cycle + Math.min(2 ** (entry.fallos - 1), MAX_WAIT_CYCLES);
      const message = redact((error as Error).message);
      this.#log(`${key}: error (${entry.fallos} seguidos): ${message}`);
      return { ...job, rama, duracion_ms: elapsed(), resultado: 'error', de_cero: false, error: message };
    }
  }

  /** From scratch once its days passed, in the first cycle after the hour of the plan (a local day, not 24 hours). */
  #rebuildDue(last: Date, context: { plan: BuilderPlan; now: Date }): boolean {
    return daysBetween(last, context.now) >= context.plan.reconstruirCadaDias && context.now.getHours() >= context.plan.horaReconstruccion;
  }

  /**
   * The contracts of a project of several repositories, built again when one of them changed (a source only
   * included) and sent once a day otherwise. Returns the report and the sources, for the state.
   */
  async #contracts(
    project: PlannedProject,
    state: LocalState,
    touched: boolean,
    now: Date,
  ): Promise<NonNullable<BuilderStatus['contratos']>[number] | undefined> {
    const known = state.contratos[project.proyecto];
    const today = dayOf(now);
    const file = path.join(this.#root, project.proyecto, `${OVERLAY_REPO}.json`);
    const branch = project.rama_contratos ?? 'principal';
    if (!touched && known && (await exists(file))) {
      if (known.enviado === today) return undefined;
      await this.#server.upload(file, { project: project.proyecto, repositorio: OVERLAY_REPO, rama: branch, commit: known.firma });
      state.contratos[project.proyecto] = { ...known, enviado: today };
      return undefined;
    }
    const index: FileIndex = {};
    const mirrors: Record<string, string> = {};
    for (const repo of project.repos) {
      const dir = this.mirrorOf(project.proyecto, repo.repo);
      if (!(await exists(path.join(dir, '.git')))) continue;
      mirrors[repo.repo] = dir;
      if (repo.solo_fuente) continue;
      const graph = path.join(dir, 'graphify-out', 'graph.json');
      if (await exists(graph)) index[repo.repo] = fileIndex((JSON.parse(await readFile(graph, 'utf8')) as { nodes?: unknown[] }).nodes ?? []);
    }
    const sources = await extractSources(mirrors, project.contratos);
    const { capa, informe } = buildContracts(project.contratos ?? {}, sources, index);
    if (capa.links.length) {
      const text = JSON.stringify(capa);
      // The same layer is the same commit: sent again, the server only notes it.
      const firma = createHash('sha1').update(text).digest('hex');
      await writeFile(file, text, 'utf8');
      await this.#server.upload(file, { project: project.proyecto, repositorio: OVERLAY_REPO, rama: branch, commit: firma });
      state.contratos[project.proyecto] = { firma, enviado: today };
    }
    this.#log(`${project.proyecto} contratos: ${informe.aristas} aristas, ${informe.anclas_faltantes.length} anclas faltantes`);
    return { proyecto: project.proyecto, informe, fuentes: sources };
  }
}
