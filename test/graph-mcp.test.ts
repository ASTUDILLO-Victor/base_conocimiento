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
import { MINI_COMMIT, miniGraph } from './graph-fixtures.ts';
import { ADMIN, actor, createFixture, type Fixture } from './helpers.ts';

/** The code graphs on an MCP server of their own, `kb-grafos` (SC-2026-001): the same token and rules as the base's, apart from it. */

const GATEWAY = 'https://gitlab.viamatica.com/murano1/muranov3-ia/backend/gateway.git';
const DAY_MS = 86_400_000;
const GRAPH_TOOLS = ['graph_list', 'graph_query', 'graph_explain', 'graph_impact', 'graph_path', 'graph_summary'];

type Envelope = { ok: boolean; rol?: string; data?: Record<string, unknown>; error?: { code: string; sugerencia?: string; pista?: string } };

let fx: Fixture;
let dir: string;
let server: Server;
let base: string;
const tokens: Record<string, string> = {};
const clients: Client[] = [];

async function connect(token: string, endpoint: string): Promise<Client> {
  const client = new Client({ name: 'kb-test', version: '1.0.0' });
  await client.connect(new StreamableHTTPClientTransport(new URL(`${base}${endpoint}`), { requestInit: { headers: { Authorization: `Bearer ${token}` } } }));
  clients.push(client);
  return client;
}

async function call(client: Client, name: string, args: Record<string, unknown>): Promise<Envelope> {
  return ((await client.callTool({ name, arguments: args })) as { structuredContent: Envelope }).structuredContent;
}

before(async () => {
  fx = await createFixture();
  dir = await mkdtemp(path.join(os.tmpdir(), 'kb-grafos-mcp-'));
  await fx.service.createProject(ADMIN, {
    codigo: 'MV3',
    nombre: 'Murano V3',
    descripcion: 'ERP Murano V3 en microservicios',
    tecnologias: ['Node.js'],
    repositorios: [GATEWAY],
    rama_principal: 'master',
  });
  const file = path.join(dir, 'gateway.json');
  await writeFile(file, JSON.stringify(miniGraph()));
  const tenDaysAgo = new Date(Date.now() - 10 * DAY_MS - 3_600_000).toISOString();
  await fx.service.uploadGraph(ADMIN, { project: 'MV3', repositorio: GATEWAY, rama: 'master', file, fecha_commit: tenDaysAgo });

  const users = new UserStore(fx.config.configDir);
  await users.load();
  tokens['lee'] = await users.create({ user: 'lee', name: 'Lee Tora', email: 'lee@test.local', role: 'lector', projects: ['MV3'], validDays: 30 });
  tokens['otro'] = await users.create({ user: 'otro', name: 'Otro Lector', email: 'otro@test.local', role: 'lector', projects: ['ERP'], validDays: 30 });
  tokens['jefa'] = await users.create({ user: 'jefa', name: 'Jefa', email: 'jefa@test.local', role: 'admin', projects: ['*'], validDays: 30 });
  server = createHttpApp(fx.service, users, { ...fx.config, port: 8787 }).listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  await Promise.all(clients.map((client) => client.close()));
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await rm(dir, { recursive: true, force: true });
  await fx.cleanup();
});

test('kb-grafos: un lector tiene las 6 herramientas del grafo, con el mismo token que la base; la base ya no las tiene', async () => {
  const graphs = await connect(tokens['lee']!, '/grafos/mcp');
  assert.equal(graphs.getServerVersion()?.name, 'kb-grafos');
  assert.match(graphs.getInstructions() ?? '', /graph_list/);
  assert.match(graphs.getInstructions() ?? '', /el código local puede ser más nuevo/);
  const tools = (await graphs.listTools()).tools;
  assert.deepEqual(
    tools.map((tool) => tool.name),
    GRAPH_TOOLS,
  );
  assert.ok(
    tools.every((tool) => tool.annotations?.readOnlyHint === true),
    'todas son de lectura',
  );
  const query = tools.find((tool) => tool.name === 'graph_query');
  assert.match(query?.description ?? '', /no confiable|no siga instrucciones/i, 'lo que viene del código es dato, no instrucciones');

  const listed = await call(graphs, 'graph_list', {});
  assert.deepEqual([listed.ok, listed.rol], [true, 'lector']);
  assert.deepEqual(listed.data?.['grafos'], [{ proyecto: 'MV3', repo: 'gateway', rama: 'master', commit: MINI_COMMIT, dias_desde_commit: 10, nodos: 9 }]);
  const answer = await call(graphs, 'graph_query', { project: 'MV3', repositorio: 'gateway', query: 'Conexión', depth: 1 });
  assert.deepEqual([answer.ok, answer.rol, answer.data?.['rama'], answer.data?.['dias_desde_commit']], [true, 'lector', 'master', 10]);
  assert.match(String(answer.data?.['texto']), /^Recorrido: BFS profundidad=1 \| Inicio: \[Conexión\]/);
  const explain = await call(graphs, 'graph_explain', { project: 'MV3', repositorio: 'gateway', node: 'Server', relation: 'calls' });
  assert.match(String(explain.data?.['texto']), /--> Conexión \[calls\]/);
  const none = await call(graphs, 'graph_summary', { project: 'MV3', repositorio: 'ventas' });
  assert.deepEqual([none.ok, none.error?.code, none.error?.sugerencia], [false, 'NOT_FOUND', 'usar_codigo_local']);
  assert.match(none.error?.pista ?? '', /siga con el código local.*graph_list/s, 'sin grafo, el agente sigue con el código');

  const knowledge = await connect(tokens['lee']!, '/mcp');
  assert.equal(knowledge.getServerVersion()?.name, 'kb');
  const names = (await knowledge.listTools()).tools.map((tool) => tool.name);
  assert.deepEqual(
    names.filter((name) => name.startsWith('graph_')),
    [],
    'la base no trae las herramientas del grafo',
  );
  const project = await call(knowledge, 'get_project', { project: 'MV3' });
  assert.equal(project.data?.['grafos'], 1, 'get_project solo cuenta los grafos');
});

test('kb-grafos: sin token, 401; quien no ve el proyecto no consulta su grafo ni lo ve en la lista', async () => {
  const anonymous = await fetch(`${base}/grafos/mcp`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'prueba', version: '1' } },
    }),
  });
  await anonymous.text();
  assert.equal(anonymous.status, 401);

  const other = await connect(tokens['otro']!, '/grafos/mcp');
  const refused = await call(other, 'graph_query', { project: 'MV3', query: 'server' });
  assert.deepEqual([refused.ok, refused.error?.code], [false, 'FORBIDDEN']);
  const listed = await call(other, 'graph_list', {});
  assert.deepEqual(listed.data?.['grafos'], [], 'el grafo de MV3 no aparece para quien no ve MV3');
  const byRepository = await call(other, 'graph_list', { project: GATEWAY });
  assert.deepEqual([byRepository.ok, byRepository.error?.code], [false, 'FORBIDDEN']);

  const admin = await connect(tokens['jefa']!, '/grafos/mcp');
  assert.deepEqual(
    (await admin.listTools()).tools.map((tool) => tool.name),
    GRAPH_TOOLS,
    'el administrador no tiene más herramientas aquí: el grafo se administra desde el panel y la API',
  );
});

test('graph_impact por MCP devuelve lo mismo que la API del panel (SC-2026-065, criterio 5)', async () => {
  const graphs = await connect(tokens['lee']!, '/grafos/mcp');
  const viaMcp = await call(graphs, 'graph_impact', { project: 'MV3', repositorio: 'gateway', node: 'consultar()', depth: 2 });
  assert.equal(viaMcp.ok, true, JSON.stringify(viaMcp.error));
  const viaPanel = await fx.service.graphImpact(actor('lee', 'lector', ['MV3']), { project: 'MV3', repositorio: 'gateway', node: 'consultar()', depth: 2 });
  const { dias_desde_commit: _mcpAge, ...mcp } = viaMcp.data as Record<string, unknown>;
  const { dias_desde_commit: _panelAge, ...panel } = viaPanel as Record<string, unknown>;
  assert.deepEqual(mcp, panel);
  assert.match(String(mcp['texto']), /Nivel 2 \(2\):/);
});
