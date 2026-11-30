import { createHash } from 'node:crypto';
import { lstat, readdir, readFile, statfs, writeFile } from 'node:fs/promises';
import path from 'node:path';
import {
  type BuilderJob,
  type BuilderStatus,
  type JobPhase,
  type Lane,
  QUEUE_REASONS,
  type QueuedJob,
  type QueueReason,
  type RequestMode,
  type RunningJob,
} from '../graph/builder-state.ts';
import { profileLines } from '../graph/config.ts';
import { buildContracts, type FileIndex, fileIndex } from '../graph/contracts/build.ts';
import { extractSources } from '../graph/contracts/sources.ts';
import type { CredentialState } from '../graph/credentials.ts';
import type { JsonFile } from '../graph/json-file.ts';
import { OVERLAY_REPO } from '../graph/manifest.ts';
import type { PlannedProject, PlannedRepo } from '../service/graph-builder.ts';
import {
  checkout,
  commitDate,
  credentialScopeOf,
  InvalidRepoUrlError,
  MissingBranchError,
  MissingCredentialError,
  refusedByGitlab,
  remoteHead,
} from './git.ts';
import { buildGraph, graphifyVersion, writeIgnore } from './graphify.ts';
import { redact } from './run.ts';
import type { BuilderLink, BuilderPlan } from './server.ts';
import { type LocalState, localState, type RepoState, STATE_FILE } from './state.ts';

/**
 * The graph builder (SC-2026-004, SC-2026-013): a process next to the server that keeps the graphs of the main
 * branches and the contracts between repositories up to date. Every minute it asks the server for its plan and
 * reports how it is doing. Each repository has its own clock: when its project's minutes passed since it was last
 * looked at, or when the panel asks, it enters a queue, and the workers (`paralelo`) take from the queue as soon as
 * one is free, so a long build holds one worker, never the builder. A repository first asks GitLab for the head of
 * its branch; one that moved is fetched into its mirror and built (updated, or from scratch weekly and when
 * graphify changes); one that did not is sent again once a day, so the server knows the builder lives. A heavy
 * build (its last one took longer than `umbralPesadoMinutos`, or it has none) takes one of the `pesados` workers
 * that may run them, and a programmed rebuild from scratch of a heavy one waits for the window. The contracts of a
 * project are built again when its last pending job ends. A repository that fails does not stop the others, and
 * waits 1, 2, 4… of its intervals (up to 12) before it is looked at again.
 */

const MINUTE = 60_000;
const MAX_WAIT_INTERVALS = 12;
/** A report after a job ends waits this long, so several that end together go in one. */
const REPORT_DELAY_MS = 2_000;
/** How long the size of the mirrors is kept before walking them again. */
const SIZE_EVERY_MS = 15 * MINUTE;
/** The most jobs one report carries, as the server takes them. */
const MAX_REPORTED = 500;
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

/** Minutes since midnight of an `HH:MM`. */
function minutesOf(time: string): number {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/** Whether `now` falls in the window, which may cross midnight; the same hour twice, or none, is any hour. */
export function inWindow(window: { desde: string; hasta: string } | undefined, now: Date): boolean {
  if (!window) return true;
  const from = minutesOf(window.desde);
  const to = minutesOf(window.hasta);
  if (from === to) return true;
  const at = now.getHours() * 60 + now.getMinutes();
  return from < to ? at >= from && at < to : at >= from || at < to;
}

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`;

/** The signature of a project's contracts' rules, with the ones declared by hand: when it changes, the layer is built again. */
function rulesSignature(project: PlannedProject): string {
  return createHash('sha1')
    .update(JSON.stringify(project.contratos ?? {}))
    .digest('hex');
}

/** What GitLab did with each scope's credential since the last report: accepted once is accepted; else refused, else no answer. */
function credentialStates(seen: Map<string, Set<CredentialState>>): Array<{ alcance: string; estado: CredentialState }> {
  return [...seen].map(([alcance, states]) => ({
    alcance,
    estado: states.has('aceptada') ? 'aceptada' : states.has('rechazada') ? 'rechazada' : 'sin_respuesta',
  }));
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

/** The order the queue is attended in: asked, changed, its turn, programmed; within each, the oldest first. */
const RANK = Object.fromEntries(QUEUE_REASONS.map((reason, index) => [reason, index])) as Record<QueueReason, number>;

type RemoteHead = Awaited<ReturnType<typeof remoteHead>>;

/** What a repository's look at GitLab found to build; it waits in the queue when its lane is full. */
interface PendingBuild {
  head: RemoteHead;
  fromScratch: boolean;
  moved: boolean;
  lane: Lane;
  /** Why it is built: asked from the panel, it changed (or never had a graph), or its rebuild from scratch came. */
  reason: QueueReason;
  /** When its job started, and how long its look at GitLab took. */
  started: Date;
  gitMs: number;
}

interface Task {
  key: string;
  project: PlannedProject;
  repo: PlannedRepo;
  reason: QueueReason;
  /** When it entered the queue. */
  since: Date;
  build?: PendingBuild;
  done: Promise<BuilderJob | undefined>;
  finish: (job: BuilderJob | undefined) => void;
}

interface Running {
  task: Task;
  since: Date;
  phase: JobPhase;
  lane?: Lane;
  fromScratch?: boolean;
}

/** What a scheduling takes: what is due by its clock, every repository, or only what the panel asked. */
type Scope = 'reloj' | 'todos' | 'pedidos';

type JobStart = Pick<BuilderJob, 'proyecto' | 'repo' | 'inicio' | 'origen'>;

export class GraphBuilder {
  readonly #server: BuilderLink;
  readonly #root: string;
  readonly #graphify: string;
  readonly #now: () => Date;
  readonly #log: (line: string) => void;
  readonly #stateFile: JsonFile<LocalState>;
  #stateLoad?: Promise<LocalState>;
  #state?: LocalState;
  #plan?: BuilderPlan;
  #version?: string;
  /** When each repository was last put in the queue. */
  readonly #lastLook = new Map<string, number>();
  /** When the job that attended each repository's last request started: a request older than that is done. */
  readonly #attended = new Map<string, number>();
  readonly #queue: Task[] = [];
  readonly #running = new Map<string, Running>();
  /** The projects whose contracts are being built: their repositories wait, their mirrors are being read. */
  readonly #contracting = new Map<string, Promise<void>>();
  /** The projects with a graph built since their contracts were last built. */
  readonly #touched = new Set<string>();
  /** The signature of each project's contracts' rules this process last looked at (SC-2026-014). */
  readonly #rulesSeen = new Map<string, string>();
  /** The repositories whose wait for the window was logged, by the day it was. */
  readonly #windowNoted = new Map<string, string>();
  /** What the next report carries. */
  #unreported: BuilderJob[] = [];
  #unreportedContracts: NonNullable<BuilderStatus['contratos']> = [];
  #gitlab = { answered: 0, failed: 0 };
  #credentials = new Map<string, Set<CredentialState>>();
  #size?: { bytes: number; at: number };
  #sizeStale = false;
  #reporting: Promise<void> = Promise.resolve();
  #reportTimer: NodeJS.Timeout | undefined;

  constructor(options: BuilderOptions) {
    this.#server = options.server;
    this.#root = options.root;
    this.#graphify = options.graphify;
    this.#now = options.now ?? (() => new Date());
    this.#log = options.log ?? (() => undefined);
    this.#stateFile = localState(options.root);
  }

  /** New credentials came (SC-2026-011): the next minute looks at every repository again, to know whether GitLab takes them. */
  pollSoon(): void {
    this.#lastLook.clear();
  }

  /**
   * One minute: asks the plan and puts in the queue what is due by its clock or asked from the panel, then waits
   * for those jobs, the contracts of their projects and a report. Nothing due: undefined. The loop does not wait.
   */
  async tick(): Promise<BuilderJob[] | undefined> {
    const tasks = await this.#schedule(await this.#server.plan(), 'reloj');
    if (tasks.length) return this.#settle(tasks);
    // Contracts whose rules changed are built without any job.
    if (this.#contracting.size) await this.#settle([]);
    return undefined;
  }

  /** Every repository of the plan once (only those the panel asked when not `due`); waits for all of it and a report. */
  async cycle(plan: BuilderPlan, due = true): Promise<BuilderJob[]> {
    return this.#settle(await this.#schedule(plan, due ? 'todos' : 'pedidos'));
  }

  /**
   * Until `signal` aborts: every minute, the plan, the queue and a report, which is the heartbeat; the jobs run
   * on their own. A failure (the server down) is logged and the next minute tries again.
   */
  async loop(signal: AbortSignal): Promise<void> {
    while (!signal.aborted) {
      try {
        await this.#schedule(await this.#server.plan(), 'reloj');
      } catch (error) {
        this.#log(`no se pudo leer el plan: ${redact((error as Error).message)}`);
      }
      try {
        await this.#report();
      } catch (error) {
        this.#log(`no se pudo informar el estado: ${redact((error as Error).message)}`);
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

  mirrorOf(project: string, repo: string): string {
    return path.join(this.#root, project, repo);
  }

  /**
   * The jobs of `tasks`, once they ended, the contracts being built (those of their projects, and those whose rules
   * changed) ended too, and a report went.
   */
  async #settle(tasks: Task[]): Promise<BuilderJob[]> {
    const jobs = (await Promise.all(tasks.map((task) => task.done))).filter((job): job is BuilderJob => job !== undefined);
    await Promise.all(this.#contracting.values());
    await this.#flush();
    return jobs;
  }

  async #loaded(): Promise<LocalState> {
    this.#stateLoad ??= this.#stateFile.read().then((state) => {
      this.#state = state;
      return state;
    });
    return this.#stateLoad;
  }

  async #save(): Promise<void> {
    const state = this.#state;
    if (!state) return;
    try {
      await this.#stateFile.update(() => ({ next: state, result: undefined }));
    } catch (error) {
      this.#log(`no se pudo guardar ${STATE_FILE}: ${redact((error as Error).message)}`);
    }
  }

  /**
   * Puts in the queue the repositories of the plan that `scope` takes, which neither wait in it nor run already,
   * and starts what the workers can. A request waiting behind a periodic look takes its place.
   */
  async #schedule(plan: BuilderPlan, scope: Scope): Promise<Task[]> {
    const state = await this.#loaded();
    const now = this.#now();
    const at = now.getTime();
    const due: Array<{ key: string; project: PlannedProject; repo: PlannedRepo; reason: QueueReason }> = [];
    for (const project of plan.proyectos) {
      const revision = project.revision ?? { modo: 'periodica', minutos: plan.intervaloMinutos };
      for (const repo of project.repos) {
        const key = `${project.proyecto}/${repo.repo}`;
        const attendedAt = this.#attended.get(key);
        const asked = repo.pedido !== undefined && (repo.pedido_en === undefined || attendedAt === undefined || Date.parse(repo.pedido_en) > attendedAt);
        // «Esta noche» (SC-2026-014): before the window the repository is not looked at, not even by its clock (a new one
        // would be built at once); inside it, its request is attended.
        if (asked && repo.pedido_en_ventana && !inWindow(plan.ventana, now)) continue;
        // One that runs looks at its request, if one came meanwhile, when it ends.
        if (this.#running.has(key)) continue;
        const queued = this.#queue.find((task) => task.key === key);
        if (queued) {
          if (asked && queued.reason !== 'pedido' && !queued.build) Object.assign(queued, { project, repo, reason: 'pedido' });
          continue;
        }
        const entry = state.repos[key];
        const waiting = entry?.reintentar_en !== undefined && Date.parse(entry.reintentar_en) > at;
        const turn = revision.modo === 'periodica' && at - (this.#lastLook.get(key) ?? Number.NEGATIVE_INFINITY) >= revision.minutos * MINUTE;
        const reason: QueueReason | undefined = asked ? 'pedido' : !waiting && (scope === 'todos' || (scope === 'reloj' && turn)) ? 'revision' : undefined;
        if (reason) due.push({ key, project, repo, reason });
      }
    }
    this.#plan = plan;
    const tasks: Task[] = [];
    if (due.length) {
      // The graphify that runs now: a new one rebuilds from scratch.
      this.#version = await graphifyVersion(this.#graphify);
      state.graphify = this.#version;
      for (const { key, project, repo, reason } of due) {
        this.#lastLook.set(key, at);
        tasks.push(this.#task(key, project, repo, reason, now));
      }
      this.#queue.push(...tasks);
    }
    this.#newRules(plan);
    this.#dispatch();
    return tasks;
  }

  /**
   * The projects whose contracts' rules changed since this process last looked, or that it never looked at: their
   * layer is built at once when none of their repositories waits nor runs, and otherwise when the last one ends. So a
   * contract declared by hand in the panel (SC-2026-014) reaches the graph in the builder's next minute, also in a
   * project revised only on request, where no job would come to build it.
   */
  #newRules(plan: BuilderPlan): void {
    for (const project of plan.proyectos) {
      // One being built is looked at again in the next minute, with the rules of then.
      if (project.contratos === undefined || this.#contracting.has(project.proyecto)) continue;
      const rules = rulesSignature(project);
      if (this.#rulesSeen.get(project.proyecto) === rules) continue;
      this.#rulesSeen.set(project.proyecto, rules);
      this.#contractsWhenIdle(project.proyecto);
    }
  }

  #task(key: string, project: PlannedProject, repo: PlannedRepo, reason: QueueReason, since: Date): Task {
    let finish: (job: BuilderJob | undefined) => void = () => undefined;
    const done = new Promise<BuilderJob | undefined>((resolve) => {
      finish = resolve;
    });
    return { key, project, repo, reason, since, done, finish };
  }

  /** How many workers may run heavy builds at once; a server before SC-2026-013 sends none: any of them, as before. */
  #heavyLimit(plan: BuilderPlan): number {
    return Math.min(plan.pesados ?? plan.paralelo, plan.paralelo);
  }

  #heavyRunning(): number {
    return [...this.#running.values()].filter((one) => one.lane === 'pesado').length;
  }

  /** Starts what waits, in its order, while there are free workers: a heavy build only with room in its lane, and none of a project whose contracts are being built. */
  #dispatch(): void {
    const plan = this.#plan;
    if (!plan) return;
    this.#queue.sort((a, b) => RANK[a.reason] - RANK[b.reason] || a.since.getTime() - b.since.getTime());
    for (const task of [...this.#queue]) {
      if (this.#running.size >= plan.paralelo) return;
      if (this.#contracting.has(task.project.proyecto)) continue;
      if (task.build?.lane === 'pesado' && this.#heavyRunning() >= this.#heavyLimit(plan)) continue;
      this.#queue.splice(this.#queue.indexOf(task), 1);
      this.#running.set(task.key, {
        task,
        since: this.#now(),
        phase: task.build ? 'construir' : 'revisar',
        ...(task.build ? { lane: task.build.lane, fromScratch: task.build.fromScratch } : {}),
      });
      void this.#execute(task);
    }
  }

  async #execute(task: Task): Promise<void> {
    const running = this.#running.get(task.key)!;
    let job: BuilderJob | undefined;
    try {
      let build = task.build;
      if (!build) {
        const looked = await this.#look(task);
        if ('lane' in looked) build = looked;
        else job = looked;
      }
      if (build) {
        if (!task.build && build.lane === 'pesado' && this.#plan && this.#heavyRunning() >= this.#heavyLimit(this.#plan)) {
          // Its lane is full: it waits in the queue, and its worker takes the next one.
          Object.assign(task, { build, reason: build.reason, since: this.#now() });
          this.#running.delete(task.key);
          this.#queue.push(task);
          this.#log(`${task.key}: espera un lugar para construcciones pesadas`);
          this.#dispatch();
          this.#reportSoon();
          return;
        }
        Object.assign(running, { phase: 'construir', lane: build.lane, fromScratch: build.fromScratch });
        job = await this.#build(task, build);
      }
    } catch (error) {
      this.#log(`${task.key}: error inesperado: ${redact((error as Error).message)}`);
    }
    this.#running.delete(task.key);
    await this.#finished(task, job);
    this.#dispatch();
  }

  /** What a request asks of a task, when it was asked. */
  #askedOf(task: Task): RequestMode | undefined {
    return task.reason === 'pedido' ? task.repo.pedido : undefined;
  }

  #entryOf(key: string): RepoState {
    const state = this.#state!;
    const entry = state.repos[key] ?? { fallos: 0 };
    state.repos[key] = entry;
    return entry;
  }

  /**
   * A repository's look at GitLab: what to build, or the job when there is nothing (the same graph is sent again
   * once a day) or it failed.
   */
  async #look(task: Task): Promise<BuilderJob | PendingBuild> {
    const { key, project, repo } = task;
    const plan = this.#plan!;
    const entry = this.#entryOf(key);
    const asked = this.#askedOf(task);
    const started = this.#now();
    if (asked) this.#attended.set(key, started.getTime());
    const job: JobStart = { proyecto: project.proyecto, repo: repo.repo, inicio: started.toISOString(), origen: asked ? 'panel' : 'sondeo' };
    let rama = repo.rama ?? entry.rama ?? 'desconocida';
    const scope = credentialScopeOf(repo.url);
    const noteCredential = (state: CredentialState) => {
      if (scope) this.#credentials.set(scope, (this.#credentials.get(scope) ?? new Set()).add(state));
    };
    try {
      const head = await remoteHead(repo.url, repo.rama).then(
        (found) => {
          this.#gitlab.answered += 1;
          noteCredential('aceptada');
          return found;
        },
        (error: unknown) => {
          if (error instanceof MissingBranchError) {
            this.#gitlab.answered += 1;
            noteCredential('aceptada');
          } else if (!(error instanceof MissingCredentialError) && !(error instanceof InvalidRepoUrlError)) {
            // Without a credential, or with an address it refuses (SC-2026-015), the builder never asked GitLab.
            this.#gitlab.failed += 1;
            noteCredential(refusedByGitlab((error as Error).message) ? 'rechazada' : 'sin_respuesta');
          }
          throw error;
        },
      );
      rama = head.rama;
      const gitMs = this.#now().getTime() - started.getTime();
      const dir = this.mirrorOf(project.proyecto, repo.repo);
      const graph = path.join(dir, 'graphify-out', 'graph.json');
      const lane = this.#laneOf(entry, repo, plan);
      const never = !repo.solo_fuente && (entry.de_cero_en === undefined || !(await exists(graph)));
      const otherGraphify = entry.graphify !== undefined && entry.graphify !== this.#version;
      const weekly = entry.de_cero_en !== undefined && this.#rebuildDue(new Date(entry.de_cero_en), plan, started);
      const programmed = !repo.solo_fuente && !never && (otherGraphify || weekly);
      const waitsWindow = programmed && asked !== 'reconstruir' && lane === 'pesado' && !inWindow(plan.ventana, started);
      if (waitsWindow) this.#noteWindow(key, plan, started);
      const fromScratch = !repo.solo_fuente && (asked === 'reconstruir' || never || (programmed && !waitsWindow));
      const moved = entry.commit !== head.commit || entry.rama !== head.rama;
      if (moved || fromScratch || asked === 'reconstruir') {
        const reason: QueueReason = asked ? 'pedido' : moved || never ? 'cambio' : 'programada';
        return { head, fromScratch, moved, lane, reason, started, gitMs };
      }
      // Nothing to build: the same graph again once a day, so the server knows it still describes the branch and the builder lives.
      const commit = entry.commit ?? head.commit;
      let serverMs: number | undefined;
      if (!repo.solo_fuente && entry.enviado !== dayOf(started)) {
        const sending = this.#now().getTime();
        await this.#server.upload(graph, { project: project.proyecto, repositorio: repo.url, rama: head.rama, commit, graphify: this.#version! });
        entry.enviado = dayOf(started);
        serverMs = this.#now().getTime() - sending;
      }
      entry.fallos = 0;
      delete entry.reintentar_en;
      const elapsed = this.#now().getTime() - started.getTime();
      this.#log(`${key} (${head.rama}) ${commit.slice(0, 10)}: sin_cambios en ${seconds(elapsed)}`);
      return {
        ...job,
        rama,
        commit,
        duracion_ms: elapsed,
        resultado: 'sin_cambios',
        de_cero: false,
        etapas: { git_ms: gitMs, ...(serverMs !== undefined ? { servidor_ms: serverMs } : {}) },
      };
    } catch (error) {
      return this.#failed(task, entry, job, rama, started, error);
    }
  }

  /** A repository's build: its mirror brought to the head, graphify, and the graph sent to the server. */
  async #build(task: Task, build: PendingBuild): Promise<BuilderJob> {
    const { key, project, repo } = task;
    const entry = this.#entryOf(key);
    const { head, fromScratch, moved, lane, started, gitMs } = build;
    const job: JobStart = { proyecto: project.proyecto, repo: repo.repo, inicio: started.toISOString(), origen: this.#askedOf(task) ? 'panel' : 'sondeo' };
    const stage = { git: gitMs, graphify: 0, servidor: 0 };
    const timed = async <T>(name: keyof typeof stage, work: () => Promise<T>): Promise<T> => {
      const from = this.#now().getTime();
      try {
        return await work();
      } finally {
        stage[name] += this.#now().getTime() - from;
      }
    };
    const begun = this.#now().getTime();
    const working = () => gitMs + (this.#now().getTime() - begun);
    const stages = () => ({ git_ms: stage.git, ...(repo.solo_fuente ? {} : { graphify_ms: stage.graphify, servidor_ms: stage.servidor }) });
    try {
      const dir = this.mirrorOf(project.proyecto, repo.repo);
      const commit = await timed('git', () => checkout(dir, repo.url, head.rama));
      let result: BuilderJob['resultado'] = 'sin_cambios';
      if (!repo.solo_fuente) {
        await writeIgnore(dir, [...(await profileLines(repo.perfil)), ...repo.excluir]);
        const file = await timed('graphify', () => buildGraph(this.#graphify, dir, fromScratch));
        const date = await timed('git', () => commitDate(dir));
        const uploaded = await timed('servidor', () =>
          this.#server.upload(file, {
            project: project.proyecto,
            repositorio: repo.url,
            rama: head.rama,
            commit,
            fecha_commit: date,
            graphify: this.#version!,
          }),
        );
        entry.enviado = dayOf(this.#now());
        if (fromScratch) {
          entry.de_cero_en = this.#now().toISOString();
          entry.graphify = this.#version!;
        }
        result = uploaded.cambio ? 'construido' : 'sin_cambios';
      }
      if (repo.solo_fuente || moved) result = 'construido';
      entry.rama = head.rama;
      entry.commit = commit;
      entry.construido_en = this.#now().toISOString();
      entry.ultimo_ms = working();
      entry.fallos = 0;
      delete entry.reintentar_en;
      this.#sizeStale = true;
      const detail = repo.solo_fuente ? '' : ` (git ${seconds(stage.git)}, graphify ${seconds(stage.graphify)}, servidor ${seconds(stage.servidor)})`;
      this.#log(
        `${key} (${head.rama}) ${commit.slice(0, 10)}: ${result}${fromScratch && result === 'construido' ? ' de cero' : ''} en ${seconds(entry.ultimo_ms)}${detail}`,
      );
      return { ...job, rama: head.rama, commit, duracion_ms: entry.ultimo_ms, resultado: result, de_cero: fromScratch, etapas: stages(), carril: lane };
    } catch (error) {
      return { ...this.#failed(task, entry, job, head.rama, started, error), duracion_ms: working(), etapas: stages(), carril: lane };
    }
  }

  /** A failed job: the repository waits 1, 2, 4… of its project's intervals (up to 12) before it is looked at again. */
  #failed(task: Task, entry: RepoState, job: JobStart, rama: string, started: Date, error: unknown): BuilderJob {
    const minutes = task.project.revision?.minutos ?? this.#plan!.intervaloMinutos;
    entry.fallos += 1;
    entry.reintentar_en = new Date(this.#now().getTime() + Math.min(2 ** (entry.fallos - 1), MAX_WAIT_INTERVALS) * minutes * MINUTE).toISOString();
    const message = redact((error as Error).message);
    this.#log(`${task.key}: error (${entry.fallos} seguidos): ${message}`);
    return { ...job, rama, duracion_ms: this.#now().getTime() - started.getTime(), resultado: 'error', de_cero: false, error: message };
  }

  /** A job ended: it goes in the next report, the state is kept, and with nothing else of its project pending, its contracts. */
  async #finished(task: Task, job: BuilderJob | undefined): Promise<void> {
    if (job) {
      this.#unreported.push(job);
      if (this.#unreported.length > MAX_REPORTED) this.#unreported.splice(0, this.#unreported.length - MAX_REPORTED);
      if (job.resultado === 'construido') this.#touched.add(task.project.proyecto);
    }
    await this.#save();
    this.#contractsWhenIdle(task.project.proyecto);
    task.finish(job);
    this.#reportSoon();
  }

  #busy(code: string): boolean {
    return this.#queue.some((task) => task.project.proyecto === code) || [...this.#running.values()].some((one) => one.task.project.proyecto === code);
  }

  /** The contracts of a project of several repositories, when none of its repositories waits nor runs. */
  #contractsWhenIdle(code: string): void {
    if (this.#contracting.has(code) || this.#busy(code)) return;
    const project = this.#plan?.proyectos.find((one) => one.proyecto === code);
    if (project?.contratos === undefined) return;
    const run = this.#contractsOf(project).finally(() => {
      this.#contracting.delete(code);
      this.#dispatch();
      this.#reportSoon();
    });
    this.#contracting.set(code, run);
  }

  async #contractsOf(project: PlannedProject): Promise<void> {
    const touched = this.#touched.delete(project.proyecto);
    try {
      const built = await this.#contracts(project, this.#state!, touched, this.#now());
      if (built) this.#unreportedContracts.push(built);
      await this.#save();
    } catch (error) {
      // Built again after the next job of the project.
      if (touched) this.#touched.add(project.proyecto);
      this.#log(`${project.proyecto} contratos: ${redact((error as Error).message)}`);
    }
  }

  /** Heavy: its last build took longer than the plan's threshold, or it never built here (the first build of a big repository must not hold up the rest). */
  #laneOf(entry: RepoState, repo: PlannedRepo, plan: BuilderPlan): Lane {
    if (plan.umbralPesadoMinutos === undefined || repo.solo_fuente) return 'liviano';
    if (entry.ultimo_ms !== undefined) return entry.ultimo_ms > plan.umbralPesadoMinutos * MINUTE ? 'pesado' : 'liviano';
    return entry.construido_en === undefined ? 'pesado' : 'liviano';
  }

  /** From scratch once its days passed, after the hour of the plan (a local day, not 24 hours). */
  #rebuildDue(last: Date, plan: BuilderPlan, now: Date): boolean {
    return daysBetween(last, now) >= plan.reconstruirCadaDias && now.getHours() >= plan.horaReconstruccion;
  }

  #noteWindow(key: string, plan: BuilderPlan, now: Date): void {
    const today = dayOf(now);
    if (this.#windowNoted.get(key) === today || !plan.ventana) return;
    this.#windowNoted.set(key, today);
    this.#log(`${key}: su reconstrucción de cero programada espera la ventana (${plan.ventana.desde}–${plan.ventana.hasta})`);
  }

  /** A report soon, once: the jobs that end together go in it. */
  #reportSoon(): void {
    if (this.#reportTimer) return;
    this.#reportTimer = setTimeout(() => {
      this.#reportTimer = undefined;
      this.#report().catch((error: Error) => this.#log(`no se pudo informar el estado: ${redact(error.message)}`));
    }, REPORT_DELAY_MS);
    this.#reportTimer.unref();
  }

  /** A report now, instead of the one coming soon. */
  async #flush(): Promise<void> {
    if (this.#reportTimer) {
      clearTimeout(this.#reportTimer);
      this.#reportTimer = undefined;
    }
    await this.#report();
  }

  /** One report at a time: each carries what the last one did not. */
  #report(): Promise<void> {
    const run = this.#reporting.then(() => this.#send());
    this.#reporting = run.catch(() => undefined);
    return run;
  }

  async #send(): Promise<void> {
    const jobs = this.#unreported.splice(0);
    const contratos = this.#unreportedContracts.splice(0);
    const gitlab = this.#gitlab;
    const seen = this.#credentials;
    this.#gitlab = { answered: 0, failed: 0 };
    this.#credentials = new Map();
    try {
      // A graphify that does not answer does not stop the heartbeat: the panel shows it unknown.
      this.#version ??= await graphifyVersion(this.#graphify).catch(() => undefined);
      // One answer is enough to know a credential works; only when none came does GitLab count as failing.
      const credenciales = credentialStates(seen);
      await this.#server.report({
        graphify: this.#version ?? 'desconocida',
        espejos_bytes: await this.#mirrorsSize(),
        disco_libre_bytes: await statfs(this.#root).then((info) => info.bavail * info.bsize),
        ...(gitlab.answered ? { gitlab: 'ok' as const } : gitlab.failed ? { gitlab: 'falla' as const } : {}),
        trabajos: jobs,
        ...(contratos.length ? { contratos } : {}),
        ...(credenciales.length ? { credenciales } : {}),
        en_curso: this.#runningNow(),
        cola: this.#queueNow(),
      });
    } catch (error) {
      // Not lost: the next report carries them.
      this.#unreported.unshift(...jobs.slice(-MAX_REPORTED));
      this.#unreportedContracts.unshift(...contratos);
      this.#gitlab.answered += gitlab.answered;
      this.#gitlab.failed += gitlab.failed;
      for (const [scope, states] of seen) {
        const kept = this.#credentials.get(scope) ?? new Set<CredentialState>();
        for (const state of states) kept.add(state);
        this.#credentials.set(scope, kept);
      }
      throw error;
    }
  }

  /** What the mirrors take, walked again after a build or every 15 minutes. */
  async #mirrorsSize(): Promise<number> {
    if (!this.#size || this.#sizeStale || Date.now() - this.#size.at > SIZE_EVERY_MS) {
      this.#sizeStale = false;
      this.#size = { bytes: await sizeOf(this.#root), at: Date.now() };
    }
    return this.#size.bytes;
  }

  #runningNow(): RunningJob[] {
    return [...this.#running.values()].map(({ task, since, phase, lane, fromScratch }) => {
      const estimate = this.#state?.repos[task.key]?.ultimo_ms;
      return {
        proyecto: task.project.proyecto,
        repo: task.repo.repo,
        desde: since.toISOString(),
        fase: phase,
        ...(lane ? { carril: lane } : {}),
        ...(fromScratch !== undefined ? { de_cero: fromScratch } : {}),
        ...(phase === 'construir' && estimate !== undefined ? { estimado_ms: estimate } : {}),
      };
    });
  }

  #queueNow(): QueuedJob[] {
    return this.#queue.slice(0, MAX_REPORTED).map((task) => ({
      proyecto: task.project.proyecto,
      repo: task.repo.repo,
      motivo: task.reason,
      fase: task.build ? 'construir' : 'revisar',
      desde: task.since.toISOString(),
    }));
  }

  /**
   * The contracts of a project of several repositories, built again when one of them changed (a source only
   * included) or its rules changed (SC-2026-014: a contract declared by hand is a rule), and sent once a day
   * otherwise. Returns the report and the sources, for the state.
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
    const reglas = rulesSignature(project);
    if (!touched && known && known.reglas === reglas && (await exists(file))) {
      if (known.enviado === today) return undefined;
      await this.#server.upload(file, { project: project.proyecto, repositorio: OVERLAY_REPO, rama: branch, commit: known.firma });
      state.contratos[project.proyecto] = { ...known, enviado: today };
      return undefined;
    }
    const index: FileIndex = {};
    const nodes: Record<string, Set<string>> = {};
    const mirrors: Record<string, string> = {};
    for (const repo of project.repos) {
      const dir = this.mirrorOf(project.proyecto, repo.repo);
      if (!(await exists(path.join(dir, '.git')))) continue;
      mirrors[repo.repo] = dir;
      if (repo.solo_fuente) continue;
      const graph = path.join(dir, 'graphify-out', 'graph.json');
      if (!(await exists(graph))) continue;
      const parsed = (JSON.parse(await readFile(graph, 'utf8')) as { nodes?: unknown[] }).nodes ?? [];
      index[repo.repo] = fileIndex(parsed);
      // Every node id, for the contracts declared by hand: one whose node is gone is left out and reported.
      nodes[repo.repo] = new Set(parsed.flatMap((node) => (typeof (node as { id?: unknown })?.id === 'string' ? [(node as { id: string }).id] : [])));
    }
    const sources = await extractSources(mirrors, project.contratos);
    const { capa, informe } = buildContracts(project.contratos ?? {}, sources, index, nodes);
    if (capa.links.length) {
      const text = JSON.stringify(capa);
      // The same layer is the same commit: sent again, the server only notes it.
      const firma = createHash('sha1').update(text).digest('hex');
      await writeFile(file, text, 'utf8');
      await this.#server.upload(file, { project: project.proyecto, repositorio: OVERLAY_REPO, rama: branch, commit: firma });
      state.contratos[project.proyecto] = { firma, enviado: today, reglas };
    }
    const manual = informe.manuales ? `, ${informe.manuales} a mano` : '';
    const gone = informe.manuales_sin_nodo?.length ? `, ${informe.manuales_sin_nodo.length} a mano sin nodo` : '';
    this.#log(`${project.proyecto} contratos: ${informe.aristas} aristas${manual}, ${informe.anclas_faltantes.length} anclas faltantes${gone}`);
    return { proyecto: project.proyecto, informe, fuentes: sources };
  }
}
