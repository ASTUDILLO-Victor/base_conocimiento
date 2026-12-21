import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { UserStore } from '../src/access/users.ts';
import { GraphBuilder } from '../src/builder/builder.ts';
import {
  checkout,
  fetchTree,
  fileAt,
  InvalidRepoUrlError,
  MissingCredentialError,
  remoteBranches,
  remoteHead,
  requirePanelCredentials,
  setCredentials,
} from '../src/builder/git.ts';
import { redact } from '../src/builder/run.ts';
import { BuilderServer } from '../src/builder/server.ts';
import { acquireLock } from '../src/builder/state.ts';
import type { BuilderJob } from '../src/graph/builder-state.ts';
import { createHttpApp } from '../src/http/app.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { ADMIN, createFixture, type Fixture, openService } from './helpers.ts';

/**
 * The graph builder (SC-2026-004) against a test server, with local git repositories standing for GitLab (git's
 * `url.insteadOf` sends the card's URLs to them) and a fake graphify (KB_GRAPHIFY) that notes every call.
 */

const run = promisify(execFile);
const R = 'https://gitlab.viamatica.com/murano1/muranov3-ia/';
const GATEWAY = `${R}backend/gateway.git`;
const ARCHIVO = `${R}backend/archivo.git`;
const ENVIRONMENTS = `${R}otros/environments.git`;
const FAKE_GRAPHIFY = fileURLToPath(new URL('./fixtures/graphify-falso.mjs', import.meta.url));
const SECRET_VALUE = '10.9.9.9';
const TOKEN_VALUE = 'tok-secreto-del-gitlab-123';

let fx: Fixture;
let service: KnowledgeService;
let server: Server;
let dir: string;
let remotes: string;
let mirrors: string;
let graphifyLog: string;
let builder: GraphBuilder;
let clock = new Date(2026, 10, 24, 10, 0);
const logs: string[] = [];
const ENV = [
  'GIT_CONFIG_COUNT',
  'GIT_CONFIG_KEY_0',
  'GIT_CONFIG_VALUE_0',
  'GRAPHIFY_FALSO_LOG',
  'GRAPHIFY_FALSO_VERSION',
  'KB_GITLAB_TOKEN',
  'GIT_ALLOW_PROTOCOL',
];
const saved = Object.fromEntries(ENV.map((name) => [name, process.env[name]]));

async function git(cwd: string, ...args: string[]): Promise<string> {
  return (await run('git', args, { cwd, windowsHide: true })).stdout.trim();
}

/** Commits `files` to `branch` of the bare repository `remote` (relative to the remotes folder), through a work copy. */
async function commitTo(remote: string, branch: string, files: Record<string, string>): Promise<string> {
  const bare = path.join(remotes, remote);
  const work = path.join(dir, 'trabajo', remote);
  await mkdir(bare, { recursive: true });
  await git(bare, 'init', '--bare', '--quiet');
  await mkdir(work, { recursive: true });
  await git(work, 'init', '--quiet', '-b', branch);
  await git(work, 'config', 'user.email', 'prueba@test.local');
  await git(work, 'config', 'user.name', 'Prueba');
  await git(work, 'fetch', '--quiet', bare, `${branch}`).catch(() => undefined);
  await git(work, 'reset', '--hard', '--quiet', 'FETCH_HEAD').catch(() => undefined);
  for (const [file, text] of Object.entries(files)) {
    await mkdir(path.dirname(path.join(work, file)), { recursive: true });
    await writeFile(path.join(work, file), text, 'utf8');
  }
  await git(work, 'add', '--all');
  await git(work, 'commit', '--quiet', '-m', 'cambio');
  await git(work, 'push', '--quiet', bare, `HEAD:refs/heads/${branch}`);
  return git(work, 'rev-parse', 'HEAD');
}

async function graphifyCalls(): Promise<string[]> {
  return (await readFile(graphifyLog, 'utf8').catch(() => '')).split('\n').filter(Boolean);
}

async function graphs() {
  return (await service.listGraphs(ADMIN, { project: 'MV3' })).grafos;
}

async function state() {
  return JSON.parse(await readFile(path.join(fx.config.configDir, 'grafos', 'estado.json'), 'utf8'));
}

const results = (jobs: BuilderJob[]) => Object.fromEntries(jobs.map((job) => [job.repo, job.resultado]));

before(async () => {
  dir = await mkdtemp(path.join(os.tmpdir(), 'kb-constructor-'));
  remotes = path.join(dir, 'gitlab');
  mirrors = path.join(dir, 'espejos');
  graphifyLog = path.join(dir, 'graphify.log');
  await mkdir(mirrors, { recursive: true });
  process.env['GIT_CONFIG_COUNT'] = '1';
  process.env['GIT_CONFIG_KEY_0'] = `url.${pathToFileURL(remotes).href}/.insteadOf`;
  process.env['GIT_CONFIG_VALUE_0'] = R;
  // The local repositories standing for GitLab are reached by `file`, which this environment allows (SC-2026-015).
  process.env['GIT_ALLOW_PROTOCOL'] = 'https:file';
  process.env['GRAPHIFY_FALSO_LOG'] = graphifyLog;
  process.env['KB_GITLAB_TOKEN'] = TOKEN_VALUE;

  await commitTo('backend/gateway.git', 'master', {
    'server.js': 'export {};\n',
    'config/gateway.config.yml': "rutas:\n  archivo:\n    path: '/api/archivo/*'\n",
  });
  await commitTo('backend/archivo.git', 'development', { 'src/routes/index.ts': 'export {};\n', 'src/helpers/x.ts': 'export {};\n' });
  await commitTo('otros/environments.git', 'master', { 'ms-archivo.env': `PORT=3000\nURL_MS_X=http://${SECRET_VALUE}:1234/?token=abc\n` });

  fx = await createFixture();
  await fx.service.createProject(ADMIN, {
    codigo: 'MV3',
    nombre: 'Murano V3',
    descripcion: 'ERP Murano V3 en microservicios',
    tecnologias: ['Node.js'],
    repositorios: [GATEWAY, ARCHIVO, ENVIRONMENTS],
    rama_principal: 'development',
  });
  await fx.service.create(ADMIN, {
    project: 'MV3',
    tipo: 'modulo',
    titulo: 'Gateway',
    campos: { codigo_modulo: 'GW', repositorio: GATEWAY, rama_principal: 'master' },
    origen: 'humano',
  });
  await fx.service.create(ADMIN, {
    project: 'MV3',
    tipo: 'modulo',
    titulo: 'Plataforma',
    campos: { codigo_modulo: 'PLAT', repositorio: ENVIRONMENTS, rama_principal: 'master' },
    origen: 'humano',
  });
  await fx.service.configureProjectGraphs(ADMIN, 'MV3', {
    repos: { [GATEWAY]: { activo: true, perfil: 'gateway' }, [ARCHIVO]: { activo: true, perfil: 'node-ts-vendor' } },
  });
  // The server and the builder share one clock: a request the panel dates by the real clock would come after every job of
  // the simulated week, and none would attend it (this failed from 2026-12-02 on, the day that week reaches).
  service = await openService(fx, { now: () => clock });
  const users = new UserStore(fx.config.configDir);
  await users.load();
  const token = await users.create({
    user: 'constructor-grafos',
    name: 'Constructor',
    email: 'cg@test.local',
    role: 'contribuidor',
    projects: ['MV3'],
    service: true,
    validDays: 30,
  });
  server = createHttpApp(service, users, { ...fx.config, port: 8787 }).listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  builder = new GraphBuilder({
    server: new BuilderServer(base, token),
    root: mirrors,
    graphify: FAKE_GRAPHIFY,
    now: () => clock,
    log: (line) => logs.push(line),
  });
});

after(async () => {
  for (const [name, value] of Object.entries(saved)) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await rm(dir, { recursive: true, force: true, maxRetries: 3 }).catch(() => undefined);
  await fx.cleanup();
});

test('la primera vuelta construye de cero y sube los dos grafos y la capa de contratos; environments se espeja sin graphify; el estado informa el disco', async () => {
  const jobs = (await builder.tick())!;
  assert.deepEqual(results(jobs), { gateway: 'construido', archivo: 'construido', environments: 'construido' });
  assert.ok(jobs.filter((job) => job.repo !== 'environments').every((job) => job.de_cero && job.origen === 'sondeo' && job.duracion_ms >= 0));
  assert.deepEqual((await graphifyCalls()).sort(), ['extract archivo', 'extract gateway'], 'nunca sobre environments');
  const saved = await graphs();
  assert.deepEqual(
    saved.map((graph) => `${graph.repo}@${graph.rama}`),
    ['_contratos@development', 'archivo@development', 'gateway@master'],
  );
  assert.equal(saved.find((graph) => graph.repo === 'gateway')!.commit, await git(path.join(remotes, 'backend/gateway.git'), 'rev-parse', 'master'));
  const status = await state();
  assert.deepEqual(status.contratos.MV3.informe.aristas_por_tipo, { HTTP_CALL: 1, GATEWAY_ROUTE: 1, DEV_PROXY: 0 });
  assert.ok(status.espejos_bytes > 0 && status.disco_libre_bytes > 0, 'cuánto ocupan los espejos y cuánto disco queda');
  assert.equal(status.graphify, '0.1.0');
  assert.deepEqual(status.trabajos.map((job: BuilderJob) => job.repo).sort(), ['archivo', 'environments', 'gateway']);
  assert.equal(await builder.tick(), undefined, 'en el mismo minuto, sin pedido, no vuelve a sondear');
});

test('sin commits nuevos no construye: el mismo día no sube nada; al día siguiente reenvía el mismo grafo y el servidor solo lo confirma', async () => {
  const before = await graphs();
  clock = new Date(clock.getTime() + 5 * 60_000);
  const sameDay = (await builder.tick())!;
  assert.deepEqual(results(sameDay), { gateway: 'sin_cambios', archivo: 'sin_cambios', environments: 'sin_cambios' });
  assert.deepEqual(await graphs(), before, 'nada subió');

  clock = new Date(2026, 10, 25, 10, 0);
  const nextDay = (await builder.tick())!;
  assert.deepEqual(results(nextDay), { gateway: 'sin_cambios', archivo: 'sin_cambios', environments: 'sin_cambios' });
  const after = await graphs();
  assert.deepEqual(
    after.map((graph) => [graph.repo, graph.subido_en, graph.commit]),
    before.map((graph) => [graph.repo, graph.subido_en, graph.commit]),
    'la misma versión',
  );
  assert.ok(
    after.every((graph) => graph.comprobado_en),
    'pero cada uno, también la capa, quedó confirmado',
  );
  assert.deepEqual((await graphifyCalls()).length, 2, 'graphify no corrió');
});

test('un commit nuevo actualiza su grafo (update, no de cero); un commit en environments rehace la capa sin graphify sobre él ni un grafo suyo', async () => {
  const contractsBefore = (await graphs()).find((graph) => graph.repo === '_contratos')!;
  clock = new Date(clock.getTime() + 5 * 60_000);
  const head = await commitTo('backend/archivo.git', 'development', { 'src/helpers/y.ts': 'export {};\n' });
  const jobs = (await builder.tick())!;
  assert.deepEqual(results(jobs), { gateway: 'sin_cambios', archivo: 'construido', environments: 'sin_cambios' });
  assert.equal(jobs.find((job) => job.repo === 'archivo')!.de_cero, false);
  assert.equal((await graphifyCalls()).at(-1), 'update archivo');
  assert.equal((await graphs()).find((graph) => graph.repo === 'archivo')!.commit, head);
  assert.equal((await graphs()).find((graph) => graph.repo === '_contratos')!.subido_en, contractsBefore.subido_en, 'la misma capa: no hay versión nueva');

  clock = new Date(clock.getTime() + 5 * 60_000);
  await commitTo('otros/environments.git', 'master', { 'ms-archivo.env': `URL_MS_X=http://${SECRET_VALUE}\nURL_MS_Y=http://${SECRET_VALUE}\n` });
  const calls = (await graphifyCalls()).length;
  const again = (await builder.tick())!;
  assert.deepEqual(results(again), { gateway: 'sin_cambios', archivo: 'sin_cambios', environments: 'construido' });
  assert.equal((await graphifyCalls()).length, calls, 'graphify no corrió');
  const contracts = (await graphs()).find((graph) => graph.repo === '_contratos')!;
  assert.notEqual(contracts.subido_en, contractsBefore.subido_en, 'la capa nueva subió');
  assert.equal(contracts.aristas, 3);
  assert.ok(!(await graphs()).some((graph) => graph.repo === 'environments'));
});

test('un repositorio roto queda en error, con el mensaje sin secretos, y los otros suben; después espera más ciclos antes de reintentar', async () => {
  clock = new Date(clock.getTime() + 5 * 60_000);
  await commitTo('backend/gateway.git', 'master', { ROMPER: 'sí\n' });
  const head = await commitTo('backend/archivo.git', 'development', { 'src/helpers/z.ts': 'export {};\n' });
  const jobs = (await builder.tick())!;
  assert.deepEqual(results(jobs), { gateway: 'error', archivo: 'construido', environments: 'sin_cambios' });
  assert.match(jobs.find((job) => job.repo === 'gateway')!.error!, /no se pudo leer el repositorio/);
  assert.equal((await graphs()).find((graph) => graph.repo === 'archivo')!.commit, head);

  clock = new Date(clock.getTime() + 5 * 60_000);
  assert.equal(results((await builder.tick())!)['gateway'], 'error', 'un fallo espera un ciclo: el siguiente lo reintenta');
  clock = new Date(clock.getTime() + 5 * 60_000);
  assert.ok(!('gateway' in results((await builder.tick())!)), 'dos seguidos esperan dos ciclos');
});

test('ni la credencial de GitLab ni un valor de .env aparecen en los registros ni en el estado', async () => {
  // A remote that fails with the token in its address: git's message is cleaned before it goes anywhere.
  process.env['GIT_CONFIG_COUNT'] = '2';
  process.env['GIT_CONFIG_KEY_1'] = `url.${pathToFileURL(path.join(dir, `no-existe-${TOKEN_VALUE}`)).href}/.insteadOf`;
  process.env['GIT_CONFIG_VALUE_1'] = `${R}backend/archivo.git`;
  try {
    clock = new Date(clock.getTime() + 30 * 60_000);
    const jobs = (await builder.tick())!;
    const failed = jobs.find((job) => job.repo === 'archivo')!;
    assert.equal(failed.resultado, 'error');
    assert.match(failed.error!, /\*\*\*/, 'el token, tapado');
  } finally {
    process.env['GIT_CONFIG_COUNT'] = '1';
    delete process.env['GIT_CONFIG_KEY_1'];
    delete process.env['GIT_CONFIG_VALUE_1'];
  }
  const everything = JSON.stringify([logs, await state()]);
  assert.ok(!everything.includes(TOKEN_VALUE), 'el token no está');
  assert.ok(!everything.includes(SECRET_VALUE), 'ningún valor de .env');
  assert.equal(redact(`https://usuario:${TOKEN_VALUE}@gitlab/x.git falló`, { KB_GITLAB_TOKEN: TOKEN_VALUE }), 'https://gitlab/x.git falló');
});

test('otra versión de graphify, o pasados los días y la hora fijada, construye de cero; un pedido del panel no espera el sondeo', async () => {
  // Let the failures above expire, with the gateway readable again.
  await commitTo('backend/gateway.git', 'master', { 'server.js': 'export const listo = 1;\n' });
  await git(path.join(dir, 'trabajo', 'backend/gateway.git'), 'rm', '--quiet', 'ROMPER');
  await git(path.join(dir, 'trabajo', 'backend/gateway.git'), 'commit', '--quiet', '-m', 'arreglado');
  await git(path.join(dir, 'trabajo', 'backend/gateway.git'), 'push', '--quiet', path.join(remotes, 'backend/gateway.git'), 'HEAD:refs/heads/master');
  for (let index = 0; index < 8; index++) {
    clock = new Date(clock.getTime() + 5 * 60_000);
    await builder.tick();
  }
  process.env['GRAPHIFY_FALSO_VERSION'] = '0.2.0';
  clock = new Date(clock.getTime() + 5 * 60_000);
  const upgraded = (await builder.tick())!;
  assert.ok(
    upgraded.filter((job) => job.repo !== 'environments').every((job) => job.de_cero && job.resultado !== 'error'),
    JSON.stringify(upgraded),
  );
  assert.deepEqual((await graphifyCalls()).slice(-2).sort(), ['extract archivo', 'extract gateway']);

  // Seven days later, before the hour: nothing from scratch; at the hour, yes.
  clock = new Date(clock.getFullYear(), clock.getMonth(), clock.getDate() + 7, 1, 0);
  const calls = (await graphifyCalls()).length;
  await builder.tick();
  assert.equal((await graphifyCalls()).length, calls, 'a la 1, todavía no');
  clock = new Date(clock.getFullYear(), clock.getMonth(), clock.getDate(), 2, 30);
  const weekly = (await builder.tick())!;
  assert.ok(weekly.filter((job) => job.repo !== 'environments').every((job) => job.de_cero));
  assert.deepEqual((await graphifyCalls()).slice(-2).sort(), ['extract archivo', 'extract gateway']);

  // «Rebuild now»: within the same minute, without waiting for the poll.
  await service.requestRebuild(ADMIN, { project: 'MV3', repositorio: 'archivo' });
  clock = new Date(clock.getTime() + 60_000);
  const asked = (await builder.tick())!;
  assert.deepEqual(
    asked.map((job) => [job.repo, job.origen, job.de_cero]),
    [['archivo', 'panel', true]],
  );
  assert.equal((await state()).pedidos.length, 0, 'el pedido quedó atendido');
});

test('un solo constructor por carpeta de espejos: el segundo se niega mientras el primero vive', async () => {
  const release = await acquireLock(mirrors);
  await assert.rejects(acquireLock(mirrors), /Ya corre otro constructor/);
  await release();
  const again = await acquireLock(mirrors);
  await again();
});

test('con credenciales del panel, cada repositorio entra con la de su grupo; uno sin credencial falla con su motivo y los demás siguen; ningún token llega al registro ni al estado (SC-2026-011)', async () => {
  const spy = path.join(dir, 'git-espia.log');
  process.env['KB_GIT'] = fileURLToPath(new URL('./fixtures/git-espia.mjs', import.meta.url));
  process.env['GIT_ESPIA_LOG'] = spy;
  const backend = { alcance: `${R}backend/`, usuario: 'oauth2', token: 'tok-backend-1111' };
  try {
    setCredentials([backend, { alcance: R, usuario: 'oauth2', token: 'tok-grupo-2222' }]);
    clock = new Date(clock.getTime() + 60 * 60_000);
    const first = (await builder.tick())!;
    assert.ok(
      first.every((job) => job.resultado !== 'error'),
      JSON.stringify(first),
    );
    // Only the calls that reach GitLab carry a credential: ls-remote and fetch.
    const remote = (await readFile(spy, 'utf8')).split('\n').filter((line) => line.includes('ls-remote') || line.includes(' fetch '));
    const tokensOf = (fragment: string) => [...new Set(remote.filter((line) => line.includes(fragment)).map((line) => line.split('\t')[0]))];
    assert.deepEqual(tokensOf('gateway'), ['tok-backend-1111'], 'el alcance más largo');
    assert.deepEqual(tokensOf('archivo'), ['tok-backend-1111']);
    assert.deepEqual(tokensOf('environments'), ['tok-grupo-2222'], 'el del grupo');

    setCredentials([backend]);
    clock = new Date(clock.getTime() + 60 * 60_000);
    const second = (await builder.tick())!;
    const environments = second.find((job) => job.repo === 'environments')!;
    assert.equal(environments.resultado, 'error');
    assert.match(environments.error ?? '', /Sin credencial de GitLab para .*environments\.git/);
    assert.ok(
      second.filter((job) => job.repo !== 'environments').every((job) => job.resultado !== 'error'),
      'los demás siguen',
    );
    const status = await state();
    assert.equal(status.credenciales[`${R}backend/`].estado, 'aceptada');
    assert.doesNotMatch(JSON.stringify(status) + logs.join('\n'), /tok-backend|tok-grupo/);
  } finally {
    setCredentials([]);
    delete process.env['KB_GIT'];
    delete process.env['GIT_ESPIA_LOG'];
  }
});

test('una dirección que no es https://<servidor>/<ruta> no llega a git; el constructor del servidor no usa la cuenta de su entorno, pasa la dirección después de «--» y llega a GitLab solo por https (SC-2026-015)', async () => {
  const spy = path.join(dir, 'git-espia-015.log');
  const calls = async () => (await readFile(spy, 'utf8').catch(() => '')).split('\n').filter(Boolean);
  process.env['KB_GIT'] = fileURLToPath(new URL('./fixtures/git-espia.mjs', import.meta.url));
  process.env['GIT_ESPIA_LOG'] = spy;
  try {
    const refused = [
      '--upload-pack=touch x',
      'file:///c:/x',
      'ext::sh -c touch% x',
      'http://127.0.0.1/x',
      'https://oauth2:tok@gitlab.test/x.git',
      'https://gitlab.viamatica.com/x.git?upload-pack=y',
      'https://gitlab.viamatica.com/grupo/con espacio.git',
      'https://gitlab.viamatica.com/',
      // Segments the URL parser would resolve, and an empty one (SC-2026-041).
      'https://gitlab.viamatica.com/murano1/../otro-grupo/repo.git',
      'https://gitlab.viamatica.com/murano1/./repo.git',
      'https://gitlab.viamatica.com/murano1/%2e%2e/repo.git',
      'https://gitlab.viamatica.com/murano1//repo.git',
    ];
    for (const url of refused) {
      await assert.rejects(remoteHead(url, null), InvalidRepoUrlError, url);
      await assert.rejects(remoteHead(url, 'master'), InvalidRepoUrlError, url);
      await assert.rejects(remoteBranches(url), InvalidRepoUrlError, url);
      await assert.rejects(checkout(path.join(dir, 'espejo-rechazado'), url, 'master'), InvalidRepoUrlError, url);
      await assert.rejects(fetchTree(path.join(dir, 'arbol-rechazado'), url, 'master'), InvalidRepoUrlError, url);
      await assert.rejects(fileAt(path.join(dir, 'arbol-rechazado'), url, 'master', 'README.md'), InvalidRepoUrlError, url);
    }
    await assert.rejects(remoteHead('https://oauth2:tok-visible@gitlab.test/x.git', null), (error: Error) => !error.message.includes('tok-visible'));
    assert.deepEqual(await calls(), [], 'git nunca corrió');

    // The builder the server runs: KB_GITLAB_TOKEN is in this environment, and a repository without the panel's credential fails before git.
    requirePanelCredentials();
    setCredentials([]);
    await assert.rejects(remoteHead(GATEWAY, 'master'), MissingCredentialError);
    assert.deepEqual(await calls(), [], 'ni con la cuenta del entorno');
    setCredentials([{ alcance: R, usuario: 'oauth2', token: 'tok-del-panel-3333' }]);
    assert.equal((await remoteHead(GATEWAY, 'master')).rama, 'master');
    const [line] = await calls();
    assert.equal(line?.split('\t')[0], 'tok-del-panel-3333', 'la del panel');
    assert.match(line ?? '', / ls-remote -- https:\/\/gitlab\.viamatica\.com\/\S+gateway\.git refs\/heads\/master$/, 'la dirección después de «--»');
    assert.equal((await remoteHead(GATEWAY, null)).rama, 'master', 'la rama por omisión');
    assert.match((await calls())[1] ?? '', / ls-remote --symref -- https:\/\/gitlab\.viamatica\.com\/\S+gateway\.git HEAD$/);

    // Without an environment that allows more, git reaches a remote only by https: the local repository (file) is refused.
    delete process.env['GIT_ALLOW_PROTOCOL'];
    await assert.rejects(remoteHead(GATEWAY, 'master'), /transport 'file' not allowed/);
  } finally {
    process.env['GIT_ALLOW_PROTOCOL'] = 'https:file';
    requirePanelCredentials(false);
    setCredentials([]);
    delete process.env['KB_GIT'];
    delete process.env['GIT_ESPIA_LOG'];
  }
});

test('un contrato a mano guardado en el panel llega a la capa en el minuto siguiente del constructor, sin esperar ningún trabajo, también en un proyecto a pedido (SC-2026-014)', async () => {
  // On request: no repository is looked at by its clock, so no job would end to build the contracts.
  await service.saveGraphWizard(ADMIN, 'MV3', { paso: 4, revision: { modo: 'a_pedido' } });
  clock = new Date(clock.getTime() + 60 * 60_000);
  assert.equal(await builder.tick(), undefined, 'a pedido, ningún repositorio se mira');
  const before = (await graphs()).find((graph) => graph.repo === '_contratos')!;

  await service.saveGraphWizard(ADMIN, 'MV3', {
    paso: 5,
    contratos: { manuales: [{ desde: { repo: 'gateway', nodo: 'server_js' }, hacia: { repo: 'archivo', nodo: 'src_routes_index_ts' }, relacion: 'QUEUE' }] },
  });
  clock = new Date(clock.getTime() + 60_000);
  assert.equal(await builder.tick(), undefined, 'ningún trabajo');
  const after = (await graphs()).find((graph) => graph.repo === '_contratos')!;
  assert.equal(after.aristas, before.aristas + 1);
  const layer = JSON.parse(await readFile(path.join(mirrors, 'MV3', '_contratos.json'), 'utf8'));
  assert.ok(
    layer.links.some(
      (link: { source: string; target: string; confidence: string }) =>
        link.source === 'gateway::server_js' && link.target === 'archivo::src_routes_index_ts' && link.confidence === 'MANUAL',
    ),
    JSON.stringify(layer.links),
  );

  // The same rules a minute later: the layer is not built again.
  const built = logs.filter((line) => line.startsWith('MV3 contratos:')).length;
  clock = new Date(clock.getTime() + 60_000);
  assert.equal(await builder.tick(), undefined);
  assert.equal(logs.filter((line) => line.startsWith('MV3 contratos:')).length, built);
  assert.equal((await graphs()).find((graph) => graph.repo === '_contratos')!.commit, after.commit);
});
