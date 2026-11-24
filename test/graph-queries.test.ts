import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { KbError } from '../src/service/errors.ts';
import { contractsOverlay, MINI_COMMIT, miniGraph } from './graph-fixtures.ts';
import { ADMIN, actor, createFixture, type Fixture } from './helpers.ts';

/** Asking the code graphs of a project (ADR-025): which graph and branch, how old; the MCP server is in graph-mcp.test.ts. */

const R = 'https://gitlab.viamatica.com/murano1/muranov3-ia';
const GATEWAY = `${R}/backend/gateway.git`;
const FINANCIERO = `${R}/backend/financiero.git`;
const ERP_REPO = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';
const DAY_MS = 86_400_000;

let fx: Fixture;
let dir: string;
const reader = actor('lee', 'lector', ['MV3']);

async function upload(project: string, repositorio: string, rama: string, extra: { fecha_commit?: string; commit?: string; raw?: unknown } = {}) {
  const file = path.join(dir, `${project}-${rama.replaceAll('/', '_')}-${Math.random().toString(36).slice(2)}.json`);
  await writeFile(file, JSON.stringify(extra.raw ?? miniGraph()));
  const { raw: _raw, ...rest } = extra;
  return fx.service.uploadGraph(ADMIN, { project, repositorio, rama, file, ...rest });
}

/** An answer about one graph, not a union: it names its repository and branch. */
function single<T extends object>(answer: T): T & { repo: string; rama: string } {
  assert.ok(!('union' in answer), 'la respuesta de un solo grafo');
  return answer as T & { repo: string; rama: string };
}

async function rejection(promise: Promise<unknown>): Promise<KbError> {
  const error = await promise.then(
    () => assert.fail('debía rechazarse'),
    (failure: unknown) => failure,
  );
  assert.ok(error instanceof KbError, String(error));
  return error;
}

before(async () => {
  fx = await createFixture();
  dir = await mkdtemp(path.join(os.tmpdir(), 'kb-consultas-'));
  await fx.service.createProject(ADMIN, {
    codigo: 'MV3',
    nombre: 'Murano V3',
    descripcion: 'ERP Murano V3 en microservicios',
    tecnologias: ['Node.js'],
    repositorios: [GATEWAY, FINANCIERO],
    rama_principal: 'development',
  });
  await fx.service.create(ADMIN, {
    project: 'MV3',
    tipo: 'modulo',
    titulo: 'Gateway',
    campos: { codigo_modulo: 'GW', repositorio: GATEWAY, rama_principal: 'master' },
    origen: 'humano',
  });
  const tenDaysAgo = new Date(Date.now() - 10 * DAY_MS - 3_600_000).toISOString();
  await upload('MV3', GATEWAY, 'master', { fecha_commit: tenDaysAgo });
  const grown = miniGraph();
  grown.nodes.push({ ...grown.nodes[8]!, id: 'src_nuevo', label: 'Nuevo' });
  await upload('MV3', GATEWAY, 'feature/x', { raw: grown });
  await upload('MV3', FINANCIERO, 'development');
  await upload('MV3', FINANCIERO, 'qa', { raw: grown });
  await upload('MV3', '_contratos', 'development', { raw: contractsOverlay(), commit: 'abcdef1' });
  await upload('ERP', ERP_REPO, 'master');
});

after(async () => {
  await rm(dir, { recursive: true, force: true });
  await fx.cleanup();
});

test('graph_list da los grafos que el usuario ve, con su rama, su commit, sus días y su tamaño; get_project solo los cuenta', async () => {
  const MV3 = ['_contratos@development', 'financiero@development', 'financiero@qa', 'gateway@feature/x', 'gateway@master'];
  const names = (answer: { grafos: Array<{ repo: string; rama: string }> }) => answer.grafos.map((graph) => `${graph.repo}@${graph.rama}`);
  const mine = await fx.service.graphList(reader);
  assert.deepEqual(names(mine), MV3, 'sin proyecto, los de todos los que ve: el de ERP no');
  const master = mine.grafos.find((graph) => graph.repo === 'gateway' && graph.rama === 'master')!;
  assert.deepEqual(master, { proyecto: 'MV3', repo: 'gateway', rama: 'master', commit: MINI_COMMIT, dias_desde_commit: 10, nodos: 9 });
  assert.equal(mine.grafos.find((graph) => graph.rama === 'qa')?.dias_desde_commit, 0, 'sin fecha del commit, la de la subida');
  assert.deepEqual(names(await fx.service.graphList(reader, { project: 'mv3' })), MV3, 'por código');
  assert.deepEqual(names(await fx.service.graphList(reader, { project: GATEWAY.replace(/\.git$/, '') })), MV3, 'por la URL de un repositorio');
  assert.deepEqual(names(await fx.service.graphList(ADMIN, { project: 'ERP' })), ['muranov2_erp@master']);
  assert.equal((await fx.service.graphList(ADMIN)).grafos.length, MV3.length + 1, 'quien ve todos los proyectos, los de todos');
  assert.equal((await rejection(fx.service.graphList(reader, { project: 'ERP' }))).code, 'FORBIDDEN', 'de un proyecto que no ve, nada');

  assert.equal((await fx.service.project(reader, { project: 'MV3' })).grafos, MV3.length, 'get_project los cuenta: se consultan en kb-grafos');
  assert.equal((await fx.service.project(ADMIN, { project: 'ERP' })).grafos, 1);
});

test('sin repositorio vale el único grafo de código del proyecto; con repositorio, ese, por URL o por nombre', async () => {
  // The contracts are not a repository of code: with one more, the project still has one.
  await upload('ERP', '_contratos', 'master', { raw: contractsOverlay(), commit: 'abcdef1' });
  const solo = single(await fx.service.graphQuery(ADMIN, { project: 'ERP', query: 'server' }));
  assert.deepEqual([solo.repo, solo.rama], ['muranov2_erp', 'master']);
  assert.match(solo.texto, /^Recorrido: BFS profundidad=3 \| Inicio: \[Server\]/);

  const byUrl = single(await fx.service.graphQuery(reader, { project: 'MV3', repositorio: GATEWAY, query: 'server' }));
  const byName = single(await fx.service.graphQuery(reader, { project: 'MV3', repositorio: 'Gateway', query: 'server' }));
  assert.deepEqual([byUrl.repo, byName.repo], ['gateway', 'gateway']);
  const unknown = await rejection(fx.service.graphQuery(reader, { project: 'MV3', repositorio: 'ventas', query: 'server' }));
  assert.deepEqual(
    [unknown.code, unknown.details, unknown.suggestion],
    ['NOT_FOUND', { repositorios: ['_contratos', 'financiero', 'gateway'] }, 'usar_codigo_local'],
  );
  await fx.service.createProject(ADMIN, { codigo: 'BVG', nombre: 'Murano BVG', descripcion: 'ERP de BVG', tecnologias: ['PHP'], repositorios: [] });
  assert.equal((await fx.service.project(ADMIN, { project: 'BVG' })).grafos, 0, 'get_project cuenta cero');
  const none = await rejection(fx.service.graphSummary(ADMIN, { project: 'BVG' }));
  assert.deepEqual([none.code, none.message, none.suggestion], ['NOT_FOUND', 'El proyecto BVG no tiene grafos de código todavía', 'usar_codigo_local']);
  assert.match((await rejection(fx.service.graphQuery(ADMIN, { project: 'FIN', query: 'x' }))).message, /no está registrado/);
  assert.equal(
    (await rejection(fx.service.graphQuery(actor('otro', 'lector', ['ERP']), { project: 'MV3', repositorio: 'gateway', query: 'x' }))).code,
    'FORBIDDEN',
  );
});

test('sin rama vale la principal del módulo del repositorio, si no la del proyecto; la rama pedida debe existir', async () => {
  assert.equal(single(await fx.service.graphExplain(reader, { project: 'MV3', repositorio: 'gateway', node: 'Server' })).rama, 'master', 'la del módulo GW');
  assert.equal(
    single(await fx.service.graphExplain(reader, { project: 'MV3', repositorio: 'financiero', node: 'Server' })).rama,
    'development',
    'la del proyecto',
  );
  const feature = await fx.service.graphExplain(reader, { project: 'MV3', repositorio: 'gateway', rama: 'feature/x', node: 'Nuevo' });
  assert.match(feature.texto, /^Nodo: Nuevo/);
  const missing = await rejection(fx.service.graphExplain(reader, { project: 'MV3', repositorio: 'gateway', rama: 'qa', node: 'Server' }));
  assert.deepEqual([missing.code, missing.details, missing.suggestion], ['NOT_FOUND', { ramas: ['feature/x', 'master'] }, 'usar_codigo_local']);
  // ERP has no main branch: with a second one, the branch has to be named.
  await upload('ERP', ERP_REPO, 'qa');
  const branches = await rejection(fx.service.graphExplain(ADMIN, { project: 'ERP', node: 'Server' }));
  assert.deepEqual([branches.code, branches.details, branches.suggestion], ['INVALID_ARGUMENT', { ramas: ['master', 'qa'] }, 'elegir_grafo']);
  assert.equal(single(await fx.service.graphExplain(ADMIN, { project: 'ERP', rama: 'qa', node: 'Server' })).rama, 'qa');
});

test('camino, resumen y comunidad responden sobre el grafo elegido y dicen de qué commit son', async () => {
  const target = { project: 'MV3', repositorio: 'gateway' };
  const route = await fx.service.graphPath(reader, { ...target, source: 'rutas', target: 'consultar' });
  assert.deepEqual(route, {
    proyecto: 'MV3',
    repo: 'gateway',
    rama: 'master',
    commit: MINI_COMMIT,
    dias_desde_commit: 10,
    texto: 'Camino más corto (2 saltos):\n  rutas --calls [INFERRED]--> Conexión --calls [EXTRACTED]--> consultar()',
  });
  const summary = await fx.service.graphSummary(reader, { ...target, top: 2 });
  assert.deepEqual(
    [summary['nodos'], summary['aristas'], summary['comunidades'], summary['nodos_dios'], summary['mayores_comunidades']],
    [
      9,
      11,
      3,
      [
        { id: 'src_app_server', etiqueta: 'Server', grado: 5, archivo: 'src/app.ts' },
        { id: 'src_db_conexion', etiqueta: 'Conexión', grado: 4, archivo: 'src/db.ts' },
      ],
      [
        { id: 1, nombre: 'db.ts', nodos: 4 },
        { id: 0, nombre: 'app.ts', nodos: 3 },
      ],
    ],
  );
  const community = await fx.service.graphSummary(reader, { ...target, community: 0 });
  assert.match(String(community['texto']), /^Comunidad 0: app\.ts \(3 nodos\)\n {2}Server \[src\/app\.ts\]/);
  const overlay = await fx.service.graphSummary(reader, { project: 'MV3', repositorio: '_contratos' });
  assert.deepEqual([overlay['nodos'], overlay['externos'], overlay['commit']], [1, 4, 'abcdef1']);
});

test('sin repositorio, los repositorios del proyecto se consultan unidos por los contratos, cada uno en su rama principal', async () => {
  const overlay = contractsOverlay();
  overlay.links.push({ ...overlay.links[0]!, source: 'gateway::src_app_server', target: 'financiero::src_rutas', context: 'URL_MS_FINANCIERO' });
  await upload('MV3', '_contratos', 'development', { raw: overlay, commit: 'abcdef2' });

  const union = await fx.service.graphQuery(reader, { project: 'MV3', query: 'server gateway', depth: 1 });
  assert.ok('union' in union);
  assert.deepEqual(
    union.grafos.map((graph) => `${graph.repo}@${graph.rama}:${graph.dias_desde_commit}`),
    ['_contratos@development:0', 'financiero@development:0', 'gateway@master:10'],
  );
  assert.deepEqual([union.contratos_sin_resolver, union.omitidos], [4, undefined]);
  assert.match(union.texto, /^Recorrido: BFS profundidad=1 \| Inicio: \[Server \(gateway\)\] \| 7 nodos\n/);
  assert.ok(union.texto.includes('NODE Server (gateway) [src=gateway/src/app.ts loc=L5 community=gateway::app.ts]'));
  assert.ok(
    union.texto.includes('EDGE Server (gateway) --HTTP_CALL [DECLARED context=URL_MS_FINANCIERO]--> rutas (financiero) at=environments/ms-financiero.env:L36'),
    'la arista del contrato cruza de un repositorio a otro',
  );

  const route = await fx.service.graphPath(reader, { project: 'MV3', source: 'gateway::src_app_server', target: 'financiero::src_db_consultar' });
  assert.match(route.texto, /^Camino más corto \(3 saltos\):\n {2}Server \(gateway\) --HTTP_CALL \[DECLARED\]--> rutas \(financiero\)/);
  const summary = await fx.service.graphSummary(reader, { project: 'MV3', top: 1 });
  assert.deepEqual(
    [summary['union'], summary['nodos'], summary['aristas'], summary['comunidades'], summary['externos'], summary['nodos_dios']],
    [true, 19, 26, 7, 4, [{ id: 'gateway::src_app_server', etiqueta: 'Server', grado: 6, archivo: 'gateway/src/app.ts' }]],
  );
  const community = await fx.service.graphSummary(reader, { project: 'MV3', community: 3 });
  assert.match(String(community['texto']), /^Comunidad 3: gateway::app\.ts \(3 nodos\)\n {2}Server \(gateway\) \[gateway\/src\/app\.ts\]/);

  // With a branch, each repository on it; the ones without it are left out and named. The contracts keep theirs.
  const qa = await fx.service.graphExplain(reader, { project: 'MV3', rama: 'qa', node: 'financiero::src_nuevo' });
  assert.ok('union' in qa);
  assert.deepEqual(
    [qa.grafos.map((graph) => `${graph.repo}@${graph.rama}`), qa.omitidos],
    [['_contratos@development', 'financiero@qa'], [{ repo: 'gateway', ramas: ['feature/x', 'master'] }]],
  );
  assert.match(qa.texto, /^Nodo: Nuevo \(financiero\)/);
  const nowhere = await rejection(fx.service.graphQuery(reader, { project: 'MV3', rama: 'nada', query: 'server' }));
  assert.deepEqual([nowhere.code, nowhere.suggestion], ['INVALID_ARGUMENT', 'elegir_grafo']);
  assert.match(nowhere.message, /No se pueden unir los grafos de MV3: ningún repositorio tiene grafo en la rama nada/);

  await upload('BVG', '_contratos', 'master', { raw: contractsOverlay(), commit: 'abcdef1' });
  const onlyContracts = await rejection(fx.service.graphQuery(ADMIN, { project: 'BVG', query: 'server' }));
  assert.deepEqual([onlyContracts.code, onlyContracts.suggestion], ['NOT_FOUND', 'usar_codigo_local']);
  assert.match(onlyContracts.message, /tiene solo la capa de contratos/);
});
