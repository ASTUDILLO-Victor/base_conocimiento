import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, beforeEach, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { GraphBuilder } from '../src/builder/builder.ts';
import type { BuilderLink, BuilderPlan } from '../src/builder/server.ts';
import type { BuilderStatus } from '../src/graph/builder-state.ts';
import type { PlannedProject, PlannedRepo } from '../src/service/graph-builder.ts';

/**
 * The builder's queue (SC-2026-013): a long build holds one worker, never the builder; a heavy build takes one
 * of the few workers that may run them; a project's contracts are built once, after its last job; the heartbeat
 * goes as the builder starts; a programmed rebuild from scratch of a heavy repository waits for the window. Local
 * git repositories stand for GitLab, a fake graphify waits what each test says and notes when it ran, and a server
 * that only keeps what it receives stands for the real one.
 */

const run = promisify(execFile);
const R = 'https://gitlab.test/grupo/';
const FAKE_GRAPHIFY = fileURLToPath(new URL('./fixtures/graphify-falso.mjs', import.meta.url));
const ENV = [
  'GIT_CONFIG_COUNT',
  'GIT_CONFIG_KEY_0',
  'GIT_CONFIG_VALUE_0',
  'GIT_ALLOW_PROTOCOL',
  'GRAPHIFY_FALSO_TIEMPOS',
  'GRAPHIFY_FALSO_ESPERA_POR',
  'GRAPHIFY_FALSO_PUERTAS',
];
const saved = Object.fromEntries(ENV.map((name) => [name, process.env[name]]));

let dir: string;
let remotes: string;
let times: string;

async function git(cwd: string, ...args: string[]): Promise<string> {
  return (await run('git', args, { cwd, windowsHide: true })).stdout.trim();
}

/** A repository of GitLab with one commit on `development`. */
async function repositoryOf(name: string): Promise<void> {
  const bare = path.join(remotes, `${name}.git`);
  const work = path.join(dir, 'trabajo', name);
  await mkdir(bare, { recursive: true });
  await git(bare, 'init', '--bare', '--quiet');
  await mkdir(path.join(work, 'src'), { recursive: true });
  await git(work, 'init', '--quiet', '-b', 'development');
  await git(work, 'config', 'user.email', 'prueba@test.local');
  await git(work, 'config', 'user.name', 'Prueba');
  await writeFile(path.join(work, 'src', `${name}.ts`), 'export {};\n', 'utf8');
  await git(work, 'add', '--all');
  await git(work, 'commit', '--quiet', '-m', 'inicio');
  await git(work, 'push', '--quiet', bare, 'HEAD:refs/heads/development');
}

const repo = (name: string, extra: Partial<PlannedRepo> = {}): PlannedRepo => ({
  url: `${R}${name}.git`,
  repo: name,
  rama: 'development',
  perfil: 'personalizado',
  excluir: [],
  ...extra,
});

function planOf(proyectos: PlannedProject[], extra: Partial<BuilderPlan> = {}): BuilderPlan {
  return {
    intervaloMinutos: 5,
    paralelo: 4,
    reconstruirCadaDias: 7,
    horaReconstruccion: 2,
    pesados: 1,
    umbralPesadoMinutos: 10,
    ventana: { desde: '20:00', hasta: '06:00' },
    proyectos,
    ...extra,
  };
}

interface Harness {
  builder: GraphBuilder;
  reports: BuilderStatus[];
  uploads: string[];
  logs: string[];
  setPlan: (plan: BuilderPlan) => void;
}

/** A builder over its own mirrors, against a server that hands `plan` and keeps what it receives. */
async function harness(plan: BuilderPlan, options: { root?: string; now?: () => Date } = {}): Promise<Harness> {
  const reports: BuilderStatus[] = [];
  const uploads: string[] = [];
  const logs: string[] = [];
  let current = plan;
  const server: BuilderLink = {
    plan: async () => structuredClone(current),
    report: async (status) => {
      reports.push(structuredClone(status));
    },
    upload: async (_file, query) => {
      uploads.push(`${query.project}/${query.repositorio}`);
      return { cambio: true, nodos: 1 };
    },
  };
  const root = options.root ?? (await mkdtemp(path.join(dir, 'espejos-')));
  const builder = new GraphBuilder({ server, root, graphify: FAKE_GRAPHIFY, log: (line) => logs.push(line), ...(options.now ? { now: options.now } : {}) });
  return {
    builder,
    reports,
    uploads,
    logs,
    setPlan: (next) => {
      current = next;
    },
  };
}

/** When each repository's graphify started and ended, in the order they did. */
async function timings(): Promise<Record<string, Array<{ inicio: number; fin: number }>>> {
  const found: Record<string, Array<{ inicio: number; fin: number }>> = {};
  for (const line of (await readFile(times, 'utf8')).split('\n').filter(Boolean)) {
    const [what, name = '', at] = line.split(' ');
    const list = found[name] ?? [];
    found[name] = list;
    if (what === 'inicio') list.push({ inicio: Number(at), fin: Number.POSITIVE_INFINITY });
    else list[list.length - 1]!.fin = Number(at);
  }
  return found;
}

async function waitFor(check: () => boolean | Promise<boolean>, ms = 60_000): Promise<void> {
  const end = Date.now() + ms;
  while (!(await check())) {
    if (Date.now() > end) assert.fail('no pasó a tiempo');
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}

const started = (name: string) => async () => (await readFile(times, 'utf8')).includes(`inicio ${name} `);

before(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), 'kb-constructor-cola-'));
  remotes = path.join(dir, 'gitlab');
  times = path.join(dir, 'tiempos.log');
  process.env['GIT_CONFIG_COUNT'] = '1';
  process.env['GIT_CONFIG_KEY_0'] = `url.${pathToFileURL(remotes).href}/.insteadOf`;
  process.env['GIT_CONFIG_VALUE_0'] = R;
  // The local repositories standing for GitLab are reached by `file`, which this environment allows (SC-2026-015).
  process.env['GIT_ALLOW_PROTOCOL'] = 'https:file';
  process.env['GRAPHIFY_FALSO_TIEMPOS'] = times;
  for (const name of ['alfa', 'beta', 'gamma']) await repositoryOf(name);
});

beforeEach(async () => {
  await writeFile(times, '', 'utf8');
  delete process.env['GRAPHIFY_FALSO_ESPERA_POR'];
  delete process.env['GRAPHIFY_FALSO_PUERTAS'];
});

/** Gates for the fake graphify: each named build waits until its file exists. */
async function gatesFor(...names: string[]): Promise<{ open: () => Promise<void> }> {
  const folder = await mkdtemp(path.join(dir, 'puertas-'));
  const files = Object.fromEntries(names.map((name) => [name, path.join(folder, name)]));
  process.env['GRAPHIFY_FALSO_PUERTAS'] = JSON.stringify(files);
  return { open: async () => void (await Promise.all(Object.values(files).map((file) => writeFile(file, '', 'utf8')))) };
}

/** What `promise` gives within `ms`, or «sigue esperando»: a test never hangs on a job that should not exist. */
function within<T>(promise: Promise<T>, ms: number): Promise<T | 'sigue esperando'> {
  return Promise.race([promise, new Promise<'sigue esperando'>((resolve) => setTimeout(() => resolve('sigue esperando'), ms).unref())]);
}

after(async () => {
  for (const [name, value] of Object.entries(saved)) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
  await rm(dir, { recursive: true, force: true, maxRetries: 3 }).catch(() => undefined);
});

test('un trabajo largo no frena a otro: un pedido de beta hecho después termina antes que alfa, y el estado que llega mientras alfa construye lo dice', async () => {
  // Alfa builds until the test opens its gate: as long as it takes, however loaded the machine is.
  const gate = await gatesFor('alfa');
  const projects = (asked: Partial<PlannedRepo> = {}) => [
    { proyecto: 'UNO', repos: [repo('alfa')] },
    { proyecto: 'DOS', repos: [repo('beta', asked)], revision: { modo: 'a_pedido' as const, minutos: 5 } },
  ];
  const h = await harness(planOf(projects(), { pesados: 2 }));
  let slowEnded = false;
  const slow = h.builder.tick().then((jobs) => {
    slowEnded = true;
    return jobs;
  });
  await waitFor(started('alfa'));
  const heldFrom = Date.now();

  h.setPlan(planOf(projects({ pedido: 'actualizar', pedido_en: new Date().toISOString() }), { pesados: 2 }));
  const quick = (await h.builder.tick())!;
  assert.deepEqual(
    quick.map((job) => [job.repo, job.resultado, job.origen]),
    [['beta', 'construido', 'panel']],
  );
  assert.equal(slowEnded, false, 'alfa sigue construyendo');
  const during = h.reports.at(-1)!;
  assert.deepEqual(
    during.en_curso?.map((one) => [one.proyecto, one.repo, one.fase, one.carril]),
    [['UNO', 'alfa', 'construir', 'pesado']],
    'sin historial, pesado; con dos lugares para pesados, los dos a la vez',
  );
  assert.ok(Date.parse(during.en_curso![0]!.desde) > 0);
  assert.deepEqual(
    during.trabajos.map((job) => job.repo),
    ['beta'],
  );

  const held = Date.now() - heldFrom;
  await gate.open();
  const [built] = (await slow)!;
  assert.deepEqual([built?.repo, built?.resultado, built?.de_cero], ['alfa', 'construido', true]);
  assert.ok((built?.etapas?.graphify_ms ?? 0) >= held, `cada etapa con su duración: ${JSON.stringify(built?.etapas)}, graphify esperó ${held} ms`);
  assert.ok((built?.etapas?.git_ms ?? -1) >= 0 && (built?.etapas?.servidor_ms ?? -1) >= 0);
  assert.equal(await h.builder.tick(), undefined, 'cada pedido se atiende una vez, y alfa no toca hasta su intervalo');
});

test('el carril de los pesados: nunca dos a la vez con un lugar, el liviano no espera a ninguno, y un repositorio no entra dos veces a la cola', async () => {
  // The heavy ones build until the test opens their gates: the first one holds its place while the light one runs.
  const gates = await gatesFor('alfa', 'beta');
  const root = await mkdtemp(path.join(dir, 'espejos-'));
  // Their last builds took 20 minutes (heavy) and one second (light).
  const heavy = { fallos: 0, ultimo_ms: 20 * 60_000 };
  await writeFile(
    path.join(root, 'constructor.json'),
    JSON.stringify({ version: 1, repos: { 'TRES/alfa': heavy, 'TRES/beta': heavy, 'TRES/gamma': { fallos: 0, ultimo_ms: 1000 } }, contratos: {} }),
  );
  const repos = (asked: Partial<PlannedRepo> = {}) => [repo('alfa', asked), repo('beta', asked), repo('gamma')];
  const h = await harness(planOf([{ proyecto: 'TRES', repos: repos() }], { paralelo: 3, pesados: 1 }), { root });
  const first = h.builder.tick();
  await waitFor(async () => (await started('alfa')()) || (await started('beta')()));
  await waitFor(started('gamma'));

  // A request for the two heavy ones, one building and the other waiting for the lane: neither enters again.
  h.setPlan(planOf([{ proyecto: 'TRES', repos: repos({ pedido: 'actualizar', pedido_en: new Date().toISOString() }) }], { paralelo: 3, pesados: 1 }));
  assert.equal(await within(h.builder.tick(), 10_000), undefined, 'los dos ya están: uno construye y el otro espera');

  await gates.open();
  const jobs = (await first)!;
  assert.deepEqual(Object.fromEntries(jobs.map((job) => [job.repo, [job.resultado, job.carril]])), {
    alfa: ['construido', 'pesado'],
    beta: ['construido', 'pesado'],
    gamma: ['construido', 'liviano'],
  });
  const ran = await timings();
  assert.deepEqual([ran['alfa']?.length, ran['beta']?.length, ran['gamma']?.length], [1, 1, 1], 'cada uno una sola vez');
  const [a] = ran['alfa']!;
  const [b] = ran['beta']!;
  const [g] = ran['gamma']!;
  assert.ok(a!.fin <= b!.inicio || b!.fin <= a!.inicio, `los dos pesados nunca a la vez: ${JSON.stringify(ran)}`);
  const second = a!.inicio < b!.inicio ? b! : a!;
  assert.ok(g!.inicio < second.inicio, 'el liviano no esperó al segundo pesado');
  assert.equal(h.logs.filter((line) => line.includes('espera un lugar para construcciones pesadas')).length, 1);
  for (const report of h.reports) {
    const keys = (report.cola ?? []).map((one) => one.repo);
    assert.equal(new Set(keys).size, keys.length, 'nadie dos veces en la cola');
  }
});

test('los contratos de un proyecto se rearman una sola vez, cuando termina su último trabajo; los de otro proyecto no se tocan', async () => {
  process.env['GRAPHIFY_FALSO_ESPERA_POR'] = JSON.stringify({ beta: 3000 });
  const h = await harness(
    planOf(
      [
        { proyecto: 'CUATRO', repos: [repo('alfa'), repo('beta')], contratos: {} },
        { proyecto: 'CINCO', repos: [repo('gamma')] },
      ],
      { paralelo: 3, pesados: 3 },
    ),
  );
  const jobs = (await h.builder.tick())!;
  assert.equal(jobs.length, 3);
  const contracts = h.logs.filter((line) => line.startsWith('CUATRO contratos:'));
  assert.equal(contracts.length, 1, h.logs.join('\n'));
  const at = (prefix: string) => h.logs.findIndex((line) => line.startsWith(prefix));
  assert.ok(at('CUATRO contratos:') > at('CUATRO/alfa ') && at('CUATRO contratos:') > at('CUATRO/beta '), 'después de sus dos repositorios');
  assert.ok(!h.logs.some((line) => line.startsWith('CINCO contratos')), 'un proyecto de un repositorio no tiene contratos');
});

test('el latido sale apenas arranca, con lo que está mirando', async () => {
  process.env['GRAPHIFY_FALSO_ESPERA_POR'] = JSON.stringify({ alfa: 2000 });
  const h = await harness(planOf([{ proyecto: 'SEIS', repos: [repo('alfa')] }]));
  const stop = new AbortController();
  const looping = h.builder.loop(stop.signal);
  await waitFor(() => h.reports.length > 0, 15_000);
  stop.abort();
  await looping;
  assert.deepEqual(
    h.reports[0]!.en_curso?.map((one) => one.repo),
    ['alfa'],
  );
  // What it started goes on: wait for it before the folder is removed.
  await waitFor(() => h.logs.some((line) => line.startsWith('SEIS/alfa ')));
});

test('un pedido para esta noche (SC-2026-014): antes de la ventana el repositorio no se mira, ni por su reloj; dentro de ella se atiende', async () => {
  let clock = new Date(2026, 10, 12, 15, 0);
  const plan = planOf([{ proyecto: 'OCHO', repos: [repo('beta', { pedido: 'actualizar', pedido_en: clock.toISOString(), pedido_en_ventana: true })] }]);
  const h = await harness(plan, { now: () => clock });
  assert.equal(await h.builder.tick(), undefined, 'a las 15, nada: ni el pedido ni la revisión periódica de un repositorio nuevo');
  clock = new Date(2026, 10, 12, 21, 0);
  assert.deepEqual(
    (await h.builder.tick())!.map((job) => [job.repo, job.origen, job.resultado]),
    [['beta', 'panel', 'construido']],
    'a las 21, dentro de la ventana',
  );
});

test('la reconstrucción de cero programada de un pesado espera la ventana; dentro de ella se hace, y un pedido del panel no espera', async () => {
  let clock = new Date(2026, 10, 2, 21, 0);
  const root = await mkdtemp(path.join(dir, 'espejos-'));
  const plan = planOf([{ proyecto: 'SIETE', repos: [repo('alfa')] }]);
  const first = await harness(plan, { root, now: () => clock });
  assert.deepEqual(
    (await first.builder.tick())!.map((job) => [job.repo, job.resultado, job.de_cero]),
    [['alfa', 'construido', true]],
  );
  // Its last build took 20 minutes: heavy.
  const file = path.join(root, 'constructor.json');
  const state = JSON.parse(await readFile(file, 'utf8'));
  state.repos['SIETE/alfa'].ultimo_ms = 20 * 60_000;
  await writeFile(file, JSON.stringify(state), 'utf8');

  clock = new Date(2026, 10, 10, 10, 0);
  const h = await harness(plan, { root, now: () => clock });
  assert.deepEqual(
    (await h.builder.tick())!.map((job) => [job.repo, job.resultado, job.de_cero]),
    [['alfa', 'sin_cambios', false]],
    'ocho días después, a las 10: espera',
  );
  assert.ok(h.logs.some((line) => line.includes('SIETE/alfa: su reconstrucción de cero programada espera la ventana (20:00–06:00)')));

  clock = new Date(2026, 10, 10, 21, 0);
  assert.deepEqual(
    (await h.builder.tick())!.map((job) => [job.repo, job.resultado, job.de_cero]),
    [['alfa', 'construido', true]],
    'a las 21, dentro de la ventana',
  );

  clock = new Date(2026, 10, 11, 10, 0);
  h.setPlan(planOf([{ proyecto: 'SIETE', repos: [repo('alfa', { pedido: 'reconstruir', pedido_en: clock.toISOString() })] }]));
  assert.deepEqual(
    (await h.builder.tick())!.map((job) => [job.repo, job.origen, job.de_cero]),
    [['alfa', 'panel', true]],
    'el pedido de las 10 no espera',
  );
});
