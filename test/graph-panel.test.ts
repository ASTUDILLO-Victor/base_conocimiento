import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import type { Actor } from '../src/access/roles.ts';
import { UserStore } from '../src/access/users.ts';
import type { BuilderJob } from '../src/graph/builder-state.ts';
import { rulesReadingSources } from '../src/graph/contracts/rules.ts';
import { createHttpApp, listenPanel } from '../src/http/app.ts';
import { KbError } from '../src/service/errors.ts';
import { SILENCE_MINUTES } from '../src/service/graph-panel.ts';
import { contractsOverlay } from './graph-fixtures.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';

/** What the panel shows of the code graphs (SC-2026-006): the graphs with their state, the builder and the contracts' preview. */

const R = 'https://gitlab.viamatica.com/murano1/muranov3-ia';
const GATEWAY = `${R}/backend/gateway.git`;
const FINANCIERO = `${R}/backend/financiero.git`;
const VENTAS = `${R}/backend/ventas.git`;
const ENVIRONMENTS = `${R}/otros/environments.git`;
const ERP_REPO = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';
const DAY_MS = 86_400_000;

let fx: Fixture;
let dir: string;
let server: Server;
let panel: string;
const tokens: Record<string, string> = {};
const builder: Actor = { ...actor('constructor-grafos', 'contribuidor', ['MV3', 'ERP']), service: true };
const reviewer = actor('revisa', 'revisor', ['MV3', 'ERP']);

async function rejection(promise: Promise<unknown>): Promise<KbError> {
  const error = await promise.then(
    () => assert.fail('debía rechazarse'),
    (failure: unknown) => failure,
  );
  assert.ok(error instanceof KbError, String(error));
  return error;
}

/** A graph whose nodes are files at `L1`: id → file. */
function filesGraph(files: Record<string, string>) {
  return {
    directed: false,
    multigraph: false,
    graph: {},
    nodes: Object.entries(files).map(([id, file]) => ({ id, label: path.basename(file), source_file: file, source_location: 'L1', community: 0 })),
    links: [],
    hyperedges: [],
  };
}

async function upload(project: string, repositorio: string, rama: string, raw: unknown, commit = 'a1b2c3d') {
  const file = path.join(dir, `${Math.random().toString(36).slice(2)}.json`);
  await writeFile(file, JSON.stringify(raw));
  return fx.service.uploadGraph(ADMIN, { project, repositorio, rama, file, commit });
}

function job(fields: Partial<BuilderJob> & Pick<BuilderJob, 'repo'>): BuilderJob {
  return {
    proyecto: 'MV3',
    rama: 'qa',
    commit: 'a1b2c3d',
    inicio: new Date(Date.now() + 1000).toISOString(),
    duracion_ms: 1200,
    resultado: 'construido',
    de_cero: false,
    origen: 'sondeo',
    ...fields,
  };
}

const status = (fields: Record<string, unknown> = {}) => ({ graphify: '0.9.57', espejos_bytes: 1000, disco_libre_bytes: 5000, trabajos: [], ...fields });

/** Each row of the overview as `<project>/<repo>@<branch> <state>`. */
async function states(who: Actor = reviewer, service = fx.service): Promise<string[]> {
  return (await service.graphsOverview(who)).grafos.map((row) => `${row.proyecto}/${row.repo}@${row.rama} ${row.estado}`);
}

const FUENTES = {
  declaraciones: { financiero: { inventario: { variable: 'URL_MS_INVENTARIO', linea: 3 } } },
  usos: {
    financiero: {
      inventario: {
        variable: 'URL_MS_INVENTARIO',
        archivos: { 'src/helpers/inventarioHelper.ts': [[1, true] as [number, boolean], [7, false] as [number, boolean]] },
      },
      nomina: { variable: 'URL_MS_NOMINA', archivos: { 'src/helpers/inventarioHelper.ts': [[9, false] as [number, boolean]] } },
    },
  },
  gateway: [['financiero', 4] as [string, number], ['nomina', 5] as [string, number]],
};
const REPORTED = {
  aristas: 1,
  aristas_por_tipo: { HTTP_CALL: 1, GATEWAY_ROUTE: 0, DEV_PROXY: 0 },
  env_gap: 0,
  repo_fallback: 0,
  a_ausentes: 0,
  ausentes: [],
  anclas_faltantes: [],
};

before(async () => {
  fx = await createFixture();
  dir = await mkdtemp(path.join(os.tmpdir(), 'kb-panel-grafos-'));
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
  await fx.service.configureProjectGraphs(ADMIN, 'MV3', {
    repos: {
      [GATEWAY]: { activo: true, perfil: 'gateway' },
      [FINANCIERO]: { activo: true, rama: 'qa', perfil: 'node-ts' },
      [VENTAS]: { activo: true, perfil: 'node-ts' },
    },
  });
  await upload('MV3', GATEWAY, 'master', filesGraph({ server: 'server.js' }));
  const financiero = filesGraph({ src_modules_routes: 'src/modules/routes.ts', src_helpers_inventariohelper: 'src/helpers/inventarioHelper.ts' });
  await upload('MV3', FINANCIERO, 'qa', financiero);
  await upload('MV3', FINANCIERO, 'development', financiero, 'b2c3d4e');
  await upload('MV3', '_contratos', 'development', contractsOverlay(), 'abcdef1');
  await upload('ERP', ERP_REPO, 'master', filesGraph({ index: 'index.php' }));

  const users = new UserStore(fx.config.configDir);
  await users.load();
  const person = { validDays: 30, projects: ['MV3'] };
  tokens['admin'] = await users.create({ user: 'jefa', name: 'Jefa', email: 'jefa@test.local', role: 'admin', ...person, projects: ['*'] });
  tokens['revisor'] = await users.create({ user: 'revisa', name: 'Revisa', email: 'revisa@test.local', role: 'revisor', ...person });
  tokens['dev'] = await users.create({ user: 'dev', name: 'Dev', email: 'dev@test.local', role: 'contribuidor', ...person });
  const config = { ...fx.config, port: 8787, admin: { enabled: true, host: '127.0.0.1', port: 0 } };
  server = listenPanel(createHttpApp(fx.service, users, config), config)!;
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  panel = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await rm(dir, { recursive: true, force: true });
  await fx.cleanup();
});

test('el constructor antes de su primer informe: sin latido cuando hay algo que construir, y nada que avisar a quien no ve repositorios activos', async () => {
  const first = await fx.service.builderOverview(reviewer);
  assert.equal(first.latido, undefined);
  assert.deepEqual([first.esperado, first.sin_latido, first.minutos_sin_latido], [true, true, 3]);
  assert.deepEqual(first.webhook, { activo: false }, 'el webhook espera a SC-2026-005');
  const onlyErp = await fx.service.builderOverview(actor('otra', 'revisor', ['ERP']));
  assert.deepEqual([onlyErp.esperado, onlyErp.sin_latido], [false, false], 'ERP no tiene repositorios activos');
  assert.equal(SILENCE_MINUTES, 3, 'informa cada minuto, también mientras construye (SC-2026-013)');
  assert.equal((await rejection(fx.service.builderOverview(actor('dev', 'contribuidor', ['MV3'])))).code, 'FORBIDDEN');
});

test('los grafos: cada uno con su estado, los repositorios activos sin grafo, otra rama del mismo repositorio fuera del plan, y lo que cuenta Inicio', async () => {
  assert.deepEqual(await states(), [
    'ERP/muranov2_erp@master construido',
    'MV3/_contratos@development construido',
    'MV3/financiero@development construido',
    'MV3/financiero@qa construido',
    'MV3/gateway@master construido',
    'MV3/ventas@development sin_enviar',
  ]);
  const view = await fx.service.graphsOverview(reviewer);
  const row = (repo: string, rama: string) => view.grafos.find((one) => one.repo === repo && one.rama === rama)!;
  assert.deepEqual(
    view.grafos.map((one) => one.activo),
    [false, true, false, true, true, true],
    'activos: la rama del plan de cada repositorio activo, y los contratos',
  );
  assert.equal(row('ventas', 'development').grafo, undefined, 'sin grafo todavía');
  assert.equal(row('gateway', 'master').repositorio, GATEWAY);
  assert.deepEqual([row('gateway', 'master').grafo!.commit, row('gateway', 'master').grafo!.dias_sin_enviar], ['a1b2c3d', 0]);
  assert.equal(view.dias_aviso, 7);
  assert.deepEqual({ ...view.resumen, mas_viejo: undefined }, { grafos: 5, construyendo: 0, en_cola: 0, fallidos: 0, sin_enviar: 1, mas_viejo: undefined });
  assert.ok(view.resumen.mas_viejo?.enviado_en, 'el envío más viejo');

  assert.deepEqual(await states(actor('otra', 'revisor', ['ERP'])), ['ERP/muranov2_erp@master construido'], 'solo sus proyectos');
  assert.equal((await rejection(fx.service.graphsOverview(actor('dev', 'contribuidor', ['MV3'])))).code, 'FORBIDDEN');

  // Nine days later nothing was sent again: every graph waits for its builder.
  const later = await openService(fx, { now: () => new Date(Date.now() + 9 * DAY_MS) });
  const stale = (await later.graphsOverview(reviewer)).grafos;
  assert.ok(
    stale.every((one) => one.estado === 'sin_enviar'),
    stale.map((one) => one.estado).join(),
  );
  assert.equal(stale.find((one) => one.repo === 'gateway')!.grafo!.dias_sin_enviar, 9);
});

test('reconstruir ahora: en cola hasta que el constructor dice que lo construye, construyendo hasta que un trabajo lo atiende; un trabajo fallido marca su grafo', async () => {
  await fx.service.requestRebuild(ADMIN, { project: 'MV3', repositorio: 'financiero' });
  assert.ok((await states()).includes('MV3/financiero@qa en_cola'));
  assert.ok((await states()).includes('MV3/financiero@development construido'), 'el pedido es de la rama del plan');
  assert.equal((await fx.service.graphsOverview(reviewer)).resumen.en_cola, 1);

  await fx.service.graphPlan(builder);
  assert.ok((await states()).includes('MV3/financiero@qa en_cola'), 'entregado, espera en la cola del constructor (SC-2026-013)');
  const handed = JSON.parse(await readFile(path.join(fx.config.configDir, 'grafos', 'estado.json'), 'utf8')).pedidos[0].entregado_en;
  assert.ok(handed);
  await fx.service.graphPlan(builder);
  const again = JSON.parse(await readFile(path.join(fx.config.configDir, 'grafos', 'estado.json'), 'utf8')).pedidos[0].entregado_en;
  assert.equal(again, handed, 'el plan siguiente no cambia cuándo se entregó');
  const queue = (await fx.service.builderOverview(reviewer)).cola;
  assert.deepEqual(
    queue.map((one) => [one.repo, one.pedido_por, Boolean(one.entregado_en)]),
    [['financiero', 'admin', true]],
  );

  // The builder says it builds it, and that a heavy build of ventas waits for its lane (SC-2026-013).
  const since = new Date().toISOString();
  await fx.service.reportBuilderStatus(
    builder,
    status({
      en_curso: [{ proyecto: 'MV3', repo: 'financiero', desde: since, fase: 'construir', carril: 'pesado', de_cero: true, estimado_ms: 2_700_000 }],
      cola: [{ proyecto: 'MV3', repo: 'ventas', motivo: 'cambio', fase: 'construir', desde: since }],
    }),
  );
  const building = await fx.service.graphsOverview(reviewer);
  assert.ok((await states()).includes('MV3/financiero@qa construyendo'));
  assert.ok((await states()).includes('MV3/ventas@development en_cola'), 'su construcción espera un lugar');
  assert.deepEqual(building.grafos.find((one) => one.repo === 'financiero' && one.rama === 'qa')!.en_curso, {
    desde: since,
    fase: 'construir',
    carril: 'pesado',
    de_cero: true,
    estimado_ms: 2_700_000,
  });
  assert.deepEqual([building.resumen.construyendo, building.resumen.en_cola], [1, 1]);
  const live = await fx.service.builderOverview(reviewer);
  assert.deepEqual([live.en_curso.map((one) => one.repo), live.en_espera.map((one) => `${one.repo} ${one.motivo}`)], [['financiero'], ['ventas cambio']]);
  assert.deepEqual((await fx.service.builderOverview(actor('otra', 'revisor', ['ERP']))).en_curso, [], 'solo sus proyectos');

  await fx.service.reportBuilderStatus(builder, status({ trabajos: [job({ repo: 'financiero', resultado: 'error', error: 'graphify salió con 1' })] }));
  assert.ok((await states()).includes('MV3/financiero@qa fallido'), 'atendido, y falló');
  const failed = (await fx.service.graphsOverview(reviewer)).grafos.find((one) => one.repo === 'financiero' && one.rama === 'qa')!;
  assert.equal(failed.ultimo_trabajo?.error, 'graphify salió con 1');
  assert.equal(failed.pedido, undefined);
  assert.equal(failed.en_curso, undefined, 'cada informe trae lo que corre: este ya no');

  await fx.service.reportBuilderStatus(
    builder,
    status({ trabajos: [job({ repo: 'financiero' }), job({ repo: 'ventas', rama: 'development', resultado: 'error', error: 'la rama no existe' })] }),
  );
  const now = await states();
  assert.ok(now.includes('MV3/financiero@qa construido'), 'el trabajo siguiente lo dejó bien');
  assert.ok(now.includes('MV3/ventas@development fallido'), 'un repositorio sin grafo también falla');
  assert.equal((await fx.service.graphsOverview(reviewer)).resumen.fallidos, 1);
  assert.equal(
    (await fx.service.graphsOverview(reviewer)).grafos.find((one) => one.repo === 'financiero' && one.rama === 'qa')!.ultima_construccion_ms,
    1200,
    'cuánto tardó su última construcción',
  );
});

test('el constructor después de informar: su latido, GitLab, el disco y los trabajos del más nuevo al más viejo; sin informes por más de 3 minutos, sin latido', async () => {
  await fx.service.reportBuilderStatus(builder, status({ gitlab: 'ok', trabajos: [job({ repo: 'gateway', rama: 'master' })] }));
  await fx.service.reportBuilderStatus(builder, status({ graphify: '0.9.58', trabajos: [job({ repo: 'muranov2_erp', proyecto: 'ERP', rama: 'master' })] }));
  const view = await fx.service.builderOverview(reviewer);
  assert.ok(view.latido);
  assert.equal(view.sin_latido, false);
  assert.equal(view.gitlab?.estado, 'ok', 'un ciclo que no preguntó a GitLab conserva la última respuesta');
  assert.equal(view.graphify, '0.9.58');
  assert.deepEqual([view.espejos_bytes, view.disco_libre_bytes], [1000, 5000]);
  assert.deepEqual(
    view.trabajos.slice(0, 2).map((one) => one.repo),
    ['muranov2_erp', 'gateway'],
    'el más nuevo primero',
  );
  assert.ok(!(await fx.service.builderOverview(actor('otra', 'revisor', ['ERP']))).trabajos.some((one) => one.proyecto === 'MV3'), 'solo sus proyectos');

  await fx.service.reportBuilderStatus(builder, status({ gitlab: 'falla' }));
  assert.equal((await fx.service.builderOverview(reviewer)).gitlab?.estado, 'falla');
  const soon = await openService(fx, { now: () => new Date(Date.now() + 2 * 60_000) });
  assert.equal((await soon.builderOverview(reviewer)).sin_latido, false, 'a los 2 min todavía no');
  const later = await openService(fx, { now: () => new Date(Date.now() + 4 * 60_000) });
  assert.equal((await later.builderOverview(reviewer)).sin_latido, true, 'a los 4 min, sí');
  const state = await readFile(path.join(fx.config.configDir, 'grafos', 'estado.json'), 'utf8');
  assert.ok(!/token|password|contrase/i.test(state), 'el estado no guarda credenciales');
});

test('la vista previa de los contratos: sin fuentes, solo las reglas; con fuentes, el recálculo sin guardar, y qué reglas esperan al constructor', async () => {
  const empty = await fx.service.previewContracts(ADMIN, { project: 'MV3' });
  assert.deepEqual([empty.reglas, empty.fuentes_cambian, empty.borrador, empty.vista, empty.ultimo], [{}, [], false, undefined, undefined]);
  assert.equal(empty.predeterminadas.variables.archivo, 'ms-<repo>.env', 'los valores detectados, para mostrarlos como tales');
  assert.equal(
    (await rejection(fx.service.previewContracts(reviewer, { project: 'MV3' }))).code,
    'FORBIDDEN',
    'las pestañas del proyecto son del administrador',
  );

  await fx.service.reportBuilderStatus(builder, status({ contratos: [{ proyecto: 'MV3', informe: REPORTED, fuentes: FUENTES }] }));
  const saved = await fx.service.previewContracts(ADMIN, { project: 'MV3' });
  assert.deepEqual(saved.ultimo, REPORTED, 'lo que construyó el constructor');
  assert.ok(saved.fuentes_en);
  const { sin_declarar, repos, ...informe } = saved.vista!;
  assert.deepEqual(repos, ['financiero', 'gateway'], 'los grafos de la rama del plan; ventas no tiene');
  assert.deepEqual(informe, {
    aristas: 4,
    aristas_por_tipo: { HTTP_CALL: 2, GATEWAY_ROUTE: 2, DEV_PROXY: 0 },
    env_gap: 1,
    repo_fallback: 0,
    a_ausentes: 3,
    ausentes: ['inventario', 'nomina'],
    anclas_faltantes: [],
  });
  assert.deepEqual(sin_declarar, [{ repo: 'financiero', variable: 'URL_MS_NOMINA', archivo: 'financiero/src/helpers/inventarioHelper.ts', linea: 9 }]);

  const mapped = await fx.service.previewContracts(ADMIN, { project: 'MV3', reglas: { servicios: { inventario: 'financiero' } } });
  assert.deepEqual([mapped.vista?.ausentes, mapped.borrador, mapped.fuentes_cambian], [['nomina'], true, []]);
  const anchored = await fx.service.previewContracts(ADMIN, { project: 'MV3', reglas: { anclas: { financiero: 'src/no-existe.ts' } } });
  assert.deepEqual(anchored.vista?.anclas_faltantes, [{ repo: 'financiero', archivo: 'src/no-existe.ts', para: 'destino' }]);
  assert.equal(anchored.vista?.aristas_por_tipo.GATEWAY_ROUTE, 1, 'la ruta al ancla que falta queda fuera');
  assert.equal(((await fx.service.graphConfig(ADMIN)).proyectos['MV3'] as { contratos?: unknown }).contratos, undefined, 'nada se guardó');

  const reading = await fx.service.previewContracts(ADMIN, {
    project: 'MV3',
    reglas: { variables: { archivo: 'env/<repo>.env' }, proxy: { claves: { '/api': 'gateway', '/files': 'archivo', '/x': 'ventas' } } },
  });
  assert.deepEqual(reading.fuentes_cambian, ['variables', 'proxy'], 'leer otro archivo u otra clave lo hace el constructor en su ciclo');

  await fx.service.configureProjectGraphs(ADMIN, 'MV3', {
    repos: {
      [GATEWAY]: { activo: true, perfil: 'gateway' },
      [FINANCIERO]: { activo: true, rama: 'qa', perfil: 'node-ts' },
      [VENTAS]: { activo: true, perfil: 'node-ts' },
    },
    contratos: { servicios: { inventario: 'financiero' } },
  });
  const stored = await fx.service.previewContracts(ADMIN, { project: 'MV3' });
  assert.deepEqual([stored.reglas, stored.vista?.ausentes, stored.borrador], [{ servicios: { inventario: 'financiero' } }, ['nomina'], false]);
  assert.deepEqual((await fx.service.previewContracts(ADMIN, { project: 'MV3', reglas: {} })).fuentes_cambian, [], 'volver a lo detectado no cambia fuentes');
});

test('qué reglas cambian lo que lee el constructor: repositorio, archivo, patrón, carpeta o claves; no los servicios, las anclas, la entrada ni adónde va cada clave', () => {
  assert.deepEqual(rulesReadingSources({}, { servicios: { a: 'b' }, anclas: { a: 'x.ts' }, gateway: { entrada: 'main.js' } }), []);
  assert.deepEqual(rulesReadingSources({}, { proxy: { claves: { '/files': 'archivo', '/api': 'financiero' } } }), [], 'las mismas claves');
  assert.deepEqual(rulesReadingSources({}, { variables: { repo: 'environments' } }), [], 'el mismo valor que el detectado');
  assert.deepEqual(rulesReadingSources({}, { consumidores: { carpeta: 'lib' }, gateway: { ruta: '/v1/<servicio>/*' } }), ['consumidores', 'gateway']);
  assert.deepEqual(rulesReadingSources({ gateway: { archivo: 'a.yml' } }, {}), ['gateway'], 'volver a lo detectado también');
});

test('la configuración trae lo que deja fuera cada perfil, para mostrarlo junto a la elección', async () => {
  const config = await fx.service.graphConfig(reviewer);
  assert.ok(config.contenido_perfiles.gateway.length > 0);
  assert.ok(config.contenido_perfiles['node-ts'].every((line) => line && !line.startsWith('#')));
  assert.deepEqual(config.contenido_perfiles.personalizado, []);
});

test('por HTTP: el revisor lee los grafos y el constructor; la vista previa es del administrador; reglas inválidas, 400; el contribuidor no entra al panel', async () => {
  const call = (method: string, route: string, token: string, json?: unknown) =>
    fetch(`${panel}/api/admin${route}`, {
      method,
      headers: { authorization: `Bearer ${token}`, ...(json === undefined ? {} : { 'content-type': 'application/json' }) },
      ...(json === undefined ? {} : { body: JSON.stringify(json) }),
    }).then(async (response) => ({ status: response.status, body: (await response.json()) as { data?: Record<string, unknown> } }));
  const graphs = await call('GET', '/graphs', tokens['revisor']!);
  assert.equal(graphs.status, 200, JSON.stringify(graphs.body));
  assert.ok(Array.isArray(graphs.body.data?.['grafos']));
  assert.equal((await call('GET', '/graphs/builder', tokens['revisor']!)).status, 200);
  assert.equal((await call('GET', '/graphs', tokens['dev']!)).status, 403);
  assert.equal((await call('POST', '/graphs/contracts/preview', tokens['revisor']!, { project: 'MV3' })).status, 403);
  const preview = await call('POST', '/graphs/contracts/preview', tokens['admin']!, { project: 'MV3', reglas: { anclas: { financiero: 'src/x.ts' } } });
  assert.equal(preview.status, 200, JSON.stringify(preview.body));
  assert.equal(preview.body.data?.['borrador'], true);
  const wrong = await call('POST', '/graphs/contracts/preview', tokens['admin']!, { project: 'MV3', reglas: { variables: { archivo: 'sin-marcador.env' } } });
  assert.equal(wrong.status, 400, 'el archivo de variables debe incluir <repo>');
  assert.equal((await call('POST', '/graphs/contracts/preview', tokens['admin']!, { project: 'MV3', otra: 1 })).status, 400);

  // «Borrar» de las pantallas: solo el administrador, por el nombre del repositorio.
  const erp = new URLSearchParams({ project: 'ERP', repositorio: 'muranov2_erp', rama: 'master' });
  assert.equal((await call('DELETE', `/graphs?${erp}`, tokens['revisor']!)).status, 403);
  const removed = await call('DELETE', `/graphs?${erp}`, tokens['admin']!);
  assert.equal(removed.status, 200, JSON.stringify(removed.body));
  assert.equal(removed.body.data?.['borrado'], true);
  assert.equal((await call('DELETE', `/graphs?${erp}`, tokens['admin']!)).status, 404, 'ya no está');
  assert.equal((await call('DELETE', '/graphs?project=ERP', tokens['admin']!)).status, 400, 'sin repositorio ni rama');
});
