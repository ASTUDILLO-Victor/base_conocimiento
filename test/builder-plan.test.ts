import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { after, before, test } from 'node:test';
import type { Actor } from '../src/access/roles.ts';
import { UserStore } from '../src/access/users.ts';
import type { BuilderJob } from '../src/graph/builder-state.ts';
import { createHttpApp } from '../src/http/app.ts';
import { KbError } from '../src/service/errors.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';

/** The server's side of the graph builder (SC-2026-004): the plan, the state it reports and «rebuild now». */

const R = 'https://gitlab.viamatica.com/murano1/muranov3-ia';
const GATEWAY = `${R}/backend/gateway.git`;
const FINANCIERO = `${R}/backend/financiero.git`;
const VENTAS = `${R}/backend/ventas.git`;
const ENVIRONMENTS = `${R}/otros/environments.git`;
const ERP_REPO = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';

let fx: Fixture;
let server: Server;
let base: string;
const tokens: Record<string, string> = {};
const builder: Actor = { ...actor('constructor-grafos', 'contribuidor', ['MV3', 'ERP']), service: true };

async function rejection(promise: Promise<unknown>): Promise<KbError> {
  const error = await promise.then(
    () => assert.fail('debía rechazarse'),
    (failure: unknown) => failure,
  );
  assert.ok(error instanceof KbError, String(error));
  return error;
}

/** Each audit line as `<tool> <result>`. */
async function auditTools(): Promise<string[]> {
  const dir = path.join(fx.config.configDir, 'auditoria');
  const names = (await readdir(dir)).filter((name) => name.endsWith('.jsonl')).sort();
  const texts = await Promise.all(names.map((name) => readFile(path.join(dir, name), 'utf8')));
  return texts
    .join('')
    .trimEnd()
    .split('\n')
    .map((line) => JSON.parse(line) as { tool: string; result: string })
    .map(({ tool, result }) => `${tool} ${result}`);
}

function job(fields: Partial<BuilderJob> & Pick<BuilderJob, 'repo'>): BuilderJob {
  return {
    proyecto: 'MV3',
    rama: 'development',
    commit: 'a1b2c3d',
    inicio: new Date().toISOString(),
    duracion_ms: 1200,
    resultado: 'construido',
    de_cero: false,
    origen: 'sondeo',
    ...fields,
  };
}

before(async () => {
  fx = await createFixture();
  await fx.service.createProject(ADMIN, {
    codigo: 'MV3',
    nombre: 'Murano V3',
    descripcion: 'ERP Murano V3 en microservicios',
    tecnologias: ['Node.js'],
    repositorios: [GATEWAY, FINANCIERO, VENTAS, ENVIRONMENTS],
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
    repos: {
      [GATEWAY]: { activo: true, perfil: 'gateway' },
      [FINANCIERO]: { activo: true, rama: 'qa', perfil: 'node-ts', excluir: ['src/legacy/'] },
      [VENTAS]: { activo: false, perfil: 'node-ts' },
    },
    contratos: { anclas: { financiero: 'src/modules/routes.ts' } },
  });
  await fx.service.configureProjectGraphs(ADMIN, 'ERP', { repos: { [ERP_REPO]: { activo: true, perfil: 'personalizado' } } });

  const users = new UserStore(fx.config.configDir);
  await users.load();
  const service = { role: 'contribuidor', service: true, validDays: 30 } as const;
  tokens['constructor'] = await users.create({ user: 'constructor-grafos', name: 'Constructor', email: 'cg@test.local', projects: ['MV3', 'ERP'], ...service });
  tokens['dev'] = await users.create({ user: 'dev', name: 'Dev', email: 'dev@test.local', role: 'contribuidor', projects: ['MV3'], validDays: 30 });
  server = createHttpApp(fx.service, users, { ...fx.config, port: 8787 }).listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await fx.cleanup();
});

test('el plan: los repositorios activos de la ficha con su rama y su perfil; con dos o más, las reglas de contratos y el repositorio de las variables como fuente', async () => {
  const plan = await fx.service.graphPlan(builder);
  assert.deepEqual([plan.intervaloMinutos, plan.paralelo, plan.reconstruirCadaDias, plan.horaReconstruccion], [5, 4, 7, 2]);
  assert.deepEqual(
    [plan.pesados, plan.umbralPesadoMinutos, plan.ventana],
    [1, 10, { desde: '20:00', hasta: '06:00' }],
    'los carriles y la ventana (SC-2026-013)',
  );
  const periodic = { modo: 'periodica', minutos: 5 };
  assert.deepEqual(plan.proyectos, [
    { proyecto: 'ERP', repos: [{ url: ERP_REPO, repo: 'muranov2_erp', rama: null, perfil: 'personalizado', excluir: [] }], revision: periodic },
    {
      proyecto: 'MV3',
      repos: [
        { url: GATEWAY, repo: 'gateway', rama: 'master', perfil: 'gateway', excluir: [] },
        { url: FINANCIERO, repo: 'financiero', rama: 'qa', perfil: 'node-ts', excluir: ['src/legacy/'] },
        { url: ENVIRONMENTS, repo: 'environments', rama: 'master', perfil: 'personalizado', excluir: [], solo_fuente: true },
      ],
      contratos: { anclas: { financiero: 'src/modules/routes.ts' } },
      rama_contratos: 'development',
      revision: periodic,
    },
  ]);
  assert.deepEqual(
    (await fx.service.graphPlan({ ...builder, projects: new Set(['ERP']) })).proyectos.map((project) => project.proyecto),
    ['ERP'],
    'cada cuenta, sus proyectos',
  );
  assert.equal((await fx.service.graphPlan(ADMIN)).proyectos.length, 2, 'el administrador también lo lee');
  assert.equal((await rejection(fx.service.graphPlan(actor('dev', 'contribuidor', ['MV3'])))).code, 'FORBIDDEN', 'el token de una persona no');
});

test('el estado: el latido, los últimos trabajos hasta constructor.registros y el informe de contratos con sus fuentes; un proyecto ajeno no', async () => {
  await fx.service.configureGraphBuilder(ADMIN, { registros: 3 });
  const informe = {
    aristas: 1,
    aristas_por_tipo: { HTTP_CALL: 1, GATEWAY_ROUTE: 0, DEV_PROXY: 0 },
    env_gap: 0,
    repo_fallback: 0,
    a_ausentes: 0,
    ausentes: [],
    anclas_faltantes: [{ repo: 'gateway', archivo: 'server.js', para: 'origen' as const }],
  };
  const fuentes = { declaraciones: { financiero: { gateway: { variable: 'URL_MS_GATEWAY', linea: 2 } } }, usos: {} };
  const first = await fx.service.reportBuilderStatus(builder, {
    graphify: '0.9.57',
    espejos_bytes: 1000,
    disco_libre_bytes: 5000,
    trabajos: [job({ repo: 'gateway' }), job({ repo: 'financiero', resultado: 'error', error: 'graphify salió con 1' })],
    contratos: [{ proyecto: 'MV3', informe, fuentes }],
  });
  assert.deepEqual(first, { recibido: true, pedidos_atendidos: 0 });
  await fx.service.reportBuilderStatus(builder, {
    graphify: '0.9.58',
    espejos_bytes: 1200,
    disco_libre_bytes: 4800,
    trabajos: [job({ repo: 'gateway' }), job({ repo: 'muranov2_erp', proyecto: 'ERP' })],
  });
  const state = JSON.parse(await readFile(path.join(fx.config.configDir, 'grafos', 'estado.json'), 'utf8'));
  assert.equal(state.graphify, '0.9.58');
  assert.deepEqual([state.espejos_bytes, state.disco_libre_bytes], [1200, 4800]);
  assert.deepEqual(
    state.trabajos.map((one: BuilderJob) => one.repo),
    ['financiero', 'gateway', 'muranov2_erp'],
    'los últimos 3',
  );
  assert.deepEqual(state.contratos.MV3.fuentes, fuentes, 'el informe queda hasta el próximo');
  assert.ok(Date.parse(state.latido) > 0);

  assert.equal(
    (
      await rejection(
        fx.service.reportBuilderStatus(
          { ...builder, projects: new Set(['ERP']) },
          { graphify: 'x', espejos_bytes: 0, disco_libre_bytes: 0, trabajos: [job({ repo: 'gateway' })] },
        ),
      )
    ).code,
    'FORBIDDEN',
  );
  const audited = await auditTools();
  assert.ok(!audited.includes('estado_constructor ok'), 'cada ciclo es como una sonda: solo una falla va a la auditoría');
  assert.ok(audited.includes('estado_constructor error'), 'el rechazo, sí');
});

test('reconstruir ahora: el administrador lo pide para un repositorio activo o para todos; el plan lo entrega y un trabajo que empieza después lo atiende', async () => {
  assert.equal((await rejection(fx.service.requestRebuild(actor('revisa', 'revisor'), { project: 'MV3' }))).code, 'FORBIDDEN');
  assert.equal((await rejection(fx.service.requestRebuild(ADMIN, { project: 'MV3', repositorio: VENTAS }))).code, 'NOT_FOUND', 'uno inactivo no');
  const asked = await fx.service.requestRebuild(ADMIN, { project: 'MV3', repositorio: 'gateway' });
  assert.deepEqual(asked, { pedido: true, proyecto: 'MV3', repos: ['gateway'], modo: 'reconstruir' });
  assert.equal((await auditTools()).at(-1), 'reconstruir_grafos ok');
  const pending = (await fx.service.graphPlan(builder)).proyectos.find((project) => project.proyecto === 'MV3')!;
  assert.deepEqual(
    pending.repos.map((repo) => [repo.repo, repo.pedido ?? null]),
    [
      ['gateway', 'reconstruir'],
      ['financiero', null],
      ['environments', null],
    ],
  );
  assert.ok(Date.parse(pending.repos[0]!.pedido_en!) > 0, 'con cuándo se pidió: el constructor atiende cada pedido una vez');

  // A job that started before the request does not attend it; one that started after does.
  const before = new Date(Date.now() - 60_000).toISOString();
  assert.equal(
    (
      await fx.service.reportBuilderStatus(builder, {
        graphify: 'x',
        espejos_bytes: 0,
        disco_libre_bytes: 0,
        trabajos: [job({ repo: 'gateway', inicio: before })],
      })
    ).pedidos_atendidos,
    0,
  );
  const attended = await fx.service.reportBuilderStatus(builder, {
    graphify: 'x',
    espejos_bytes: 0,
    disco_libre_bytes: 0,
    trabajos: [job({ repo: 'gateway', origen: 'panel', inicio: new Date(Date.now() + 1000).toISOString() })],
  });
  assert.equal(attended.pedidos_atendidos, 1);
  assert.ok(!(await fx.service.graphPlan(builder)).proyectos.some((project) => project.repos.some((repo) => repo.pedido)));

  assert.deepEqual((await fx.service.requestRebuild(ADMIN, { project: 'MV3' })).repos, ['gateway', 'financiero'], 'sin repositorio, todos los activos');
});

test('actualizar ahora (SC-2026-013): para un repositorio o el proyecto entero; uno igual o más débil deja el que espera, uno de cero lo reemplaza; la revisión de cada proyecto va en el plan y se conserva', async () => {
  // The requests the test before left waiting, attended.
  const later = new Date(Date.now() + 5000).toISOString();
  await fx.service.reportBuilderStatus(builder, {
    graphify: 'x',
    espejos_bytes: 0,
    disco_libre_bytes: 0,
    trabajos: [job({ repo: 'gateway', inicio: later }), job({ repo: 'financiero', inicio: later })],
  });
  const requests = async () =>
    Object.fromEntries(
      (await fx.service.graphPlan(builder)).proyectos
        .find((project) => project.proyecto === 'MV3')!
        .repos.filter((repo) => repo.pedido)
        .map((repo) => [repo.repo, [repo.pedido, repo.pedido_en]]),
    );
  assert.deepEqual(await requests(), {});

  const whole = await fx.service.requestRebuild(ADMIN, { project: 'MV3', modo: 'actualizar' });
  assert.deepEqual([whole.repos, whole.modo], [['gateway', 'financiero'], 'actualizar']);
  const first = await requests();
  assert.deepEqual(
    Object.entries(first).map(([repo, [modo]]) => [repo, modo]),
    [
      ['gateway', 'actualizar'],
      ['financiero', 'actualizar'],
    ],
  );

  await new Promise((resolve) => setTimeout(resolve, 5));
  await fx.service.requestRebuild(ADMIN, { project: 'MV3', repositorio: 'financiero', modo: 'actualizar' });
  assert.deepEqual((await requests())['financiero'], first['financiero'], 'el mismo pedido otra vez: queda el que espera, con su hora');
  await fx.service.requestRebuild(ADMIN, { project: 'MV3', repositorio: 'gateway' });
  const stronger = await requests();
  assert.equal(stronger['gateway']![0], 'reconstruir', 'de cero cubre una actualización');
  assert.ok(Date.parse(stronger['gateway']![1]!) > Date.parse(first['gateway']![1]!), 'un pedido nuevo, con su hora');
  await fx.service.requestRebuild(ADMIN, { project: 'MV3', repositorio: 'gateway', modo: 'actualizar' });
  assert.deepEqual((await requests())['gateway'], stronger['gateway'], 'una actualización no rebaja uno de cero');

  // Only when asked: the plan says so; a screen that saves the repositories without it keeps it.
  const settings = {
    [GATEWAY]: { activo: true, perfil: 'gateway' as const },
    [FINANCIERO]: { activo: true, rama: 'qa', perfil: 'node-ts' as const, excluir: ['src/legacy/'] },
    [VENTAS]: { activo: false, perfil: 'node-ts' as const },
  };
  await fx.service.configureProjectGraphs(ADMIN, 'MV3', {
    repos: settings,
    contratos: { anclas: { financiero: 'src/modules/routes.ts' } },
    revision: { modo: 'a_pedido' },
  });
  const revisionOf = async () => (await fx.service.graphPlan(builder)).proyectos.find((project) => project.proyecto === 'MV3')!.revision;
  assert.deepEqual(await revisionOf(), { modo: 'a_pedido', minutos: 5 });
  await fx.service.configureProjectGraphs(ADMIN, 'MV3', { repos: settings, contratos: { anclas: { financiero: 'src/modules/routes.ts' } } });
  assert.deepEqual(await revisionOf(), { modo: 'a_pedido', minutos: 5 }, 'sin revisión en el cuerpo, se conserva');
  assert.deepEqual(((await fx.service.graphConfig(ADMIN)).proyectos['MV3'] as { revision?: unknown }).revision, { modo: 'a_pedido' }, 'el panel la ve');
  await fx.service.configureProjectGraphs(ADMIN, 'MV3', {
    repos: settings,
    contratos: { anclas: { financiero: 'src/modules/routes.ts' } },
    revision: { modo: 'periodica', minutos: 30 },
  });
  assert.deepEqual(await revisionOf(), { modo: 'periodica', minutos: 30 });
});

test('por HTTP: el plan y el estado son de la cuenta de servicio; el token de una persona recibe 403, uno ausente 401, y un estado con un valor de .env, 400', async () => {
  const call = (method: string, url: string, token: string | null, json?: unknown) =>
    fetch(`${base}${url}`, {
      method,
      headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), ...(json === undefined ? {} : { 'content-type': 'application/json' }) },
      ...(json === undefined ? {} : { body: JSON.stringify(json) }),
    }).then(async (response) => ({ status: response.status, body: await response.json() }));
  const plan = await call('GET', '/api/graphs/plan', tokens['constructor']!);
  assert.equal(plan.status, 200, JSON.stringify(plan.body));
  assert.deepEqual(
    plan.body.data.proyectos.map((project: { proyecto: string }) => project.proyecto),
    ['ERP', 'MV3'],
  );
  assert.equal((await call('GET', '/api/graphs/plan', tokens['dev']!)).status, 403);
  assert.equal((await call('GET', '/api/graphs/plan', null)).status, 401);

  const status = { graphify: '0.9.57', espejos_bytes: 1, disco_libre_bytes: 2, trabajos: [job({ repo: 'gateway' })] };
  assert.equal((await call('POST', '/api/graphs/status', tokens['constructor']!, status)).status, 200);
  assert.equal((await call('POST', '/api/graphs/status', tokens['dev']!, status)).status, 403);
  const leaked = await call('POST', '/api/graphs/status', tokens['constructor']!, {
    ...status,
    contratos: [
      {
        proyecto: 'MV3',
        informe: {
          aristas: 0,
          aristas_por_tipo: { HTTP_CALL: 0, GATEWAY_ROUTE: 0, DEV_PROXY: 0 },
          env_gap: 0,
          repo_fallback: 0,
          a_ausentes: 0,
          ausentes: [],
          anclas_faltantes: [],
        },
        fuentes: { declaraciones: { ventas: { x: { variable: 'URL_MS_X=http://10.0.0.1', linea: 1 } } }, usos: {} },
      },
    ],
  });
  assert.equal(leaked.status, 400, 'un valor de .env no entra al estado');
  assert.ok(!(await readFile(path.join(fx.config.configDir, 'grafos', 'estado.json'), 'utf8')).includes('10.0.0.1'));
});

test('el constructor habla solo con los servidores de graphs.allowedRepoHosts: el plan deja afuera los demás y el asistente no pregunta por ellos (SC-2026-041)', async () => {
  const only = (hosts: string[]) => openService(fx, { config: { ...fx.config, graphs: { ...fx.config.graphs, allowedRepoHosts: hosts } } });
  const elsewhere = await only(['gitlab.otro-servidor.example']);
  assert.deepEqual((await elsewhere.graphPlan(builder)).proyectos, [], 'ningún repositorio de otro servidor llega al constructor');
  const here = await only(['GitLab.Viamatica.com']);
  assert.deepEqual(
    (await here.graphPlan(builder)).proyectos.map((project) => project.proyecto),
    ['ERP', 'MV3'],
    'el suyo sí, sin importar mayúsculas',
  );
  for (const ask of [
    () => elsewhere.wizardBranches(ADMIN, 'MV3', { repositorio: GATEWAY }),
    () => elsewhere.probeWizardRepos(ADMIN, 'MV3', { repositorios: [GATEWAY] }),
    () => elsewhere.wizardPreview(ADMIN, 'MV3', { repositorio: GATEWAY, rama: 'master', perfil: 'gateway' }),
  ]) {
    const refused = await rejection(ask());
    assert.equal(refused.code, 'INVALID_ARGUMENT');
    assert.match(refused.message, /no está entre los permitidos/);
  }
  const allowed = await rejection(here.wizardBranches(ADMIN, 'MV3', { repositorio: GATEWAY }));
  assert.doesNotMatch(allowed.message, /no está entre los permitidos/, 'un servidor permitido pasa: lo que falta es el constructor');
});
