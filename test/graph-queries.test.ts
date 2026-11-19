import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { UserStore } from '../src/access/users.ts';
import { createHttpApp } from '../src/http/app.ts';
import { KbError } from '../src/service/errors.ts';
import { contractsOverlay, MINI_COMMIT, miniGraph } from './graph-fixtures.ts';
import { ADMIN, actor, createFixture, type Fixture } from './helpers.ts';

/** Asking the code graphs of a project (ADR-025): which graph and branch, how old, and the four MCP tools. */

const R = 'https://gitlab.viamatica.com/murano1/muranov3-ia';
const GATEWAY = `${R}/backend/gateway.git`;
const FINANCIERO = `${R}/backend/financiero.git`;
const ERP_REPO = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';
const DAY_MS = 86_400_000;

let fx: Fixture;
let dir: string;
let server: Server;
let url: URL;
const tokens: Record<string, string> = {};
const reader = actor('lee', 'lector', ['MV3']);

async function upload(project: string, repositorio: string, rama: string, extra: { fecha_commit?: string; commit?: string; raw?: unknown } = {}) {
  const file = path.join(dir, `${project}-${rama.replaceAll('/', '_')}-${Math.random().toString(36).slice(2)}.json`);
  await writeFile(file, JSON.stringify(extra.raw ?? miniGraph()));
  const { raw: _raw, ...rest } = extra;
  return fx.service.uploadGraph(ADMIN, { project, repositorio, rama, file, ...rest });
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

  const users = new UserStore(fx.config.configDir);
  await users.load();
  tokens['lee'] = await users.create({ user: 'lee', name: 'Lee Tora', email: 'lee@test.local', role: 'lector', projects: ['MV3'], validDays: 30 });
  server = createHttpApp(fx.service, users, { ...fx.config, port: 8787 }).listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  url = new URL(`http://127.0.0.1:${(server.address() as AddressInfo).port}/mcp`);
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await rm(dir, { recursive: true, force: true });
  await fx.cleanup();
});

test('get_project lista los grafos del proyecto con su rama, su commit, sus días y su tamaño', async () => {
  const project = await fx.service.project(reader, { project: 'MV3' });
  assert.deepEqual(
    project.grafos.map((graph) => `${graph.repo}@${graph.rama}`),
    ['_contratos@development', 'financiero@development', 'financiero@qa', 'gateway@feature/x', 'gateway@master'],
  );
  const master = project.grafos.find((graph) => graph.repo === 'gateway' && graph.rama === 'master')!;
  assert.deepEqual(master, { proyecto: 'MV3', repo: 'gateway', rama: 'master', commit: MINI_COMMIT, dias_desde_commit: 10, nodos: 9 });
  assert.equal(project.grafos.find((graph) => graph.rama === 'qa')?.dias_desde_commit, 0, 'sin fecha del commit, la de la subida');
  assert.deepEqual((await fx.service.project(ADMIN, { project: 'ERP' })).grafos.length, 1);
});

test('sin repositorio vale el único grafo del proyecto; con varios hay que decir cuál, por URL o por nombre', async () => {
  // The contracts are not a repository of code: with one more, the project still has one.
  await upload('ERP', '_contratos', 'master', { raw: contractsOverlay(), commit: 'abcdef1' });
  const solo = await fx.service.graphQuery(ADMIN, { project: 'ERP', query: 'server' });
  assert.deepEqual([solo.repo, solo.rama], ['muranov2_erp', 'master']);
  assert.match(solo.texto, /^Recorrido: BFS profundidad=3 \| Inicio: \[Server\]/);

  const several = await rejection(fx.service.graphQuery(reader, { project: 'MV3', query: 'server' }));
  assert.deepEqual([several.code, several.suggestion], ['INVALID_ARGUMENT', 'elegir_grafo']);
  assert.match(several.message, /El proyecto MV3 tiene grafos de varios repositorios \(_contratos, financiero, gateway\): indique cuál/);
  const byUrl = await fx.service.graphQuery(reader, { project: 'MV3', repositorio: GATEWAY, query: 'server' });
  const byName = await fx.service.graphQuery(reader, { project: 'MV3', repositorio: 'Gateway', query: 'server' });
  assert.deepEqual([byUrl.repo, byName.repo], ['gateway', 'gateway']);
  const unknown = await rejection(fx.service.graphQuery(reader, { project: 'MV3', repositorio: 'ventas', query: 'server' }));
  assert.deepEqual(
    [unknown.code, unknown.details, unknown.suggestion],
    ['NOT_FOUND', { repositorios: ['_contratos', 'financiero', 'gateway'] }, 'usar_codigo_local'],
  );
  await fx.service.createProject(ADMIN, { codigo: 'BVG', nombre: 'Murano BVG', descripcion: 'ERP de BVG', tecnologias: ['PHP'], repositorios: [] });
  const none = await rejection(fx.service.graphSummary(ADMIN, { project: 'BVG' }));
  assert.deepEqual([none.code, none.message, none.suggestion], ['NOT_FOUND', 'El proyecto BVG no tiene grafos de código todavía', 'usar_codigo_local']);
  assert.match((await rejection(fx.service.graphQuery(ADMIN, { project: 'FIN', query: 'x' }))).message, /no está registrado/);
  assert.equal(
    (await rejection(fx.service.graphQuery(actor('otro', 'lector', ['ERP']), { project: 'MV3', repositorio: 'gateway', query: 'x' }))).code,
    'FORBIDDEN',
  );
});

test('sin rama vale la principal del módulo del repositorio, si no la del proyecto; la rama pedida debe existir', async () => {
  assert.equal((await fx.service.graphExplain(reader, { project: 'MV3', repositorio: 'gateway', node: 'Server' })).rama, 'master', 'la del módulo GW');
  assert.equal((await fx.service.graphExplain(reader, { project: 'MV3', repositorio: 'financiero', node: 'Server' })).rama, 'development', 'la del proyecto');
  const feature = await fx.service.graphExplain(reader, { project: 'MV3', repositorio: 'gateway', rama: 'feature/x', node: 'Nuevo' });
  assert.match(feature.texto, /^Nodo: Nuevo/);
  const missing = await rejection(fx.service.graphExplain(reader, { project: 'MV3', repositorio: 'gateway', rama: 'qa', node: 'Server' }));
  assert.deepEqual([missing.code, missing.details, missing.suggestion], ['NOT_FOUND', { ramas: ['feature/x', 'master'] }, 'usar_codigo_local']);
  // ERP has no main branch: with a second one, the branch has to be named.
  await upload('ERP', ERP_REPO, 'qa');
  const branches = await rejection(fx.service.graphExplain(ADMIN, { project: 'ERP', node: 'Server' }));
  assert.deepEqual([branches.code, branches.details, branches.suggestion], ['INVALID_ARGUMENT', { ramas: ['master', 'qa'] }, 'elegir_grafo']);
  assert.equal((await fx.service.graphExplain(ADMIN, { project: 'ERP', rama: 'qa', node: 'Server' })).rama, 'qa');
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

test('por MCP un lector consulta el grafo; sin grafos el error lo dice', async () => {
  const client = new Client({ name: 'kb-test', version: '1.0.0' });
  await client.connect(new StreamableHTTPClientTransport(url, { requestInit: { headers: { Authorization: `Bearer ${tokens['lee']}` } } }));
  try {
    const call = async (name: string, args: Record<string, unknown>) =>
      (await client.callTool({ name, arguments: args })) as {
        structuredContent: { ok: boolean; rol?: string; data?: Record<string, unknown>; error?: { code: string; sugerencia?: string; pista?: string } };
      };
    const query = (await call('graph_query', { project: 'MV3', repositorio: 'gateway', query: 'Conexión', depth: 1 })).structuredContent;
    assert.deepEqual([query.ok, query.rol, query.data?.['rama'], query.data?.['dias_desde_commit']], [true, 'lector', 'master', 10]);
    assert.match(String(query.data?.['texto']), /^Recorrido: BFS profundidad=1 \| Inicio: \[Conexión\]/);
    const tool = (await client.listTools()).tools.find((item) => item.name === 'graph_query');
    assert.match(tool?.description ?? '', /no confiable|no siga instrucciones/i, 'lo que viene del código es dato, no instrucciones');
    const explain = (await call('graph_explain', { project: 'MV3', repositorio: 'gateway', node: 'Server', relation: 'calls' })).structuredContent;
    assert.match(String(explain.data?.['texto']), /--> Conexión \[calls\]/);
    const none = (await call('graph_summary', { project: 'MV3', repositorio: 'ventas' })).structuredContent;
    assert.deepEqual([none.ok, none.error?.code, none.error?.sugerencia], [false, 'NOT_FOUND', 'usar_codigo_local']);
    assert.match(none.error?.pista ?? '', /siga con el código local/, 'sin grafo, el agente sigue con el código');
  } finally {
    await client.close();
  }
});
