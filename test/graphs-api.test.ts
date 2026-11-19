import assert from 'node:assert/strict';
import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import { once } from 'node:events';
import { connect, type AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { Actor } from '../src/access/roles.ts';
import { UserStore } from '../src/access/users.ts';
import { createHttpApp } from '../src/http/app.ts';
import { UPLOAD_PREFIX } from '../src/http/graphs/router.ts';
import { KbError } from '../src/service/errors.ts';
import { contractsOverlay, MINI_COMMIT, miniGraph } from './graph-fixtures.ts';
import { ADMIN, actor, createFixture, type Fixture } from './helpers.ts';

/** Uploading code graphs (ADR-025): the service's rules, the `/api/graphs` route and the `kb-grafo.mjs` script. */

const R = 'https://gitlab.viamatica.com/murano1/muranov3-ia';
const GATEWAY = `${R}/backend/gateway.git`;
const FINANCIERO = `${R}/backend/financiero.git`;
const SCRIPT = fileURLToPath(new URL('../scripts/kb-grafo.mjs', import.meta.url));

let fx: Fixture;
let server: Server;
let base: string;
let dir: string;
let moduleId: string;
// biome-ignore lint/suspicious/noExplicitAny: the script is plain JavaScript, imported at run time.
let script: any;
const tokens: Record<string, string> = {};
const files: Record<string, string> = {};

const robot: Actor = { ...actor('robot', 'contribuidor', ['MV3']), service: true };
const developer = actor('dev', 'contribuidor', ['MV3']);
const reader = actor('lee', 'lector', ['MV3']);

/** The mini graph with `extra` nodes more, or only its first `keep` nodes (and the edges between them). */
function variant(options: { extra?: number; keep?: number; commit?: string | null }) {
  const raw: Record<string, unknown> & { nodes: Array<Record<string, unknown>>; links: Array<Record<string, unknown>> } = miniGraph();
  for (let index = 0; index < (options.extra ?? 0); index++) raw.nodes.push({ id: `extra_${index}`, label: `Extra${index}`, source_file: 'src/extra.ts' });
  if (options.keep !== undefined) {
    raw.nodes = raw.nodes.slice(0, options.keep);
    const ids = new Set(raw.nodes.map((node) => node['id']));
    raw.links = raw.links.filter((link) => ids.has(link['source']) && ids.has(link['target']));
  }
  if (options.commit === null) delete raw['built_at_commit'];
  else if (options.commit) raw['built_at_commit'] = options.commit;
  return raw;
}

async function graphFile(name: string, raw: unknown): Promise<string> {
  const file = path.join(dir, name);
  await writeFile(file, typeof raw === 'string' ? raw : JSON.stringify(raw));
  files[name] = file;
  return file;
}

async function stagingLeft(): Promise<string[]> {
  return readdir(path.join(fx.config.configDir, 'grafos', '.temporal')).catch(() => []);
}

async function auditLines(): Promise<Array<Record<string, unknown>>> {
  const auditDir = path.join(fx.config.configDir, 'auditoria');
  const names = (await readdir(auditDir)).filter((name) => name.endsWith('.jsonl')).sort();
  const texts = await Promise.all(names.map((name) => readFile(path.join(auditDir, name), 'utf8')));
  return texts
    .join('')
    .trimEnd()
    .split('\n')
    .map((line) => JSON.parse(line) as Record<string, unknown>);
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
  script = await import(pathToFileURL(SCRIPT).href);
  fx = await createFixture();
  await fx.service.createProject(ADMIN, {
    codigo: 'MV3',
    nombre: 'Murano V3',
    descripcion: 'ERP Murano V3 en microservicios',
    tecnologias: ['Node.js'],
    repositorios: [GATEWAY, FINANCIERO, `${R}/frontend/front.git`, `${R}/backend/reportes.git`, `${R}/otros/reportes.git`],
  });
  const module = await fx.service.create(ADMIN, {
    project: 'MV3',
    tipo: 'modulo',
    titulo: 'Gateway',
    campos: { codigo_modulo: 'GW', repositorio: GATEWAY, rama_principal: 'master' },
    origen: 'humano',
  });
  moduleId = module.id;
  const users = new UserStore(fx.config.configDir);
  await users.load();
  const person = { validDays: 30 } as const;
  tokens['robot'] = await users.create({
    user: 'robot',
    name: 'CI MV3',
    email: 'ci@test.local',
    role: 'contribuidor',
    projects: ['MV3'],
    service: true,
    ...person,
  });
  tokens['dev'] = await users.create({ user: 'dev', name: 'Dev Uno', email: 'dev@test.local', role: 'contribuidor', projects: ['MV3'], ...person });
  tokens['lee'] = await users.create({ user: 'lee', name: 'Lee Tora', email: 'lee@test.local', role: 'lector', projects: ['MV3'], ...person });
  tokens['jefa'] = await users.create({ user: 'jefa', name: 'Jefa', email: 'jefa@test.local', role: 'admin', projects: ['*'], ...person });
  tokens['ajeno'] = await users.create({
    user: 'ajeno',
    name: 'CI ERP',
    email: 'erp@test.local',
    role: 'contribuidor',
    projects: ['ERP'],
    service: true,
    ...person,
  });
  server = createHttpApp(fx.service, users, { ...fx.config, port: 8787 }).listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  dir = await mkdtemp(path.join(os.tmpdir(), 'kb-grafos-api-'));
  await graphFile('mini.json', miniGraph());
  await graphFile('crecido.json', variant({ extra: 3 }));
  await graphFile('casi.json', variant({ extra: 1 }));
  await graphFile('achicado.json', variant({ keep: 4 }));
  await graphFile('sin-commit.json', variant({ commit: null }));
  await graphFile('otro-commit.json', variant({ commit: 'f'.repeat(40) }));
  await graphFile('contratos.json', contractsOverlay());
  await graphFile('roto.json', '{"nodes": [], "links": []}');
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await rm(dir, { recursive: true, force: true });
  await fx.cleanup();
});

test('el administrador sube un grafo; el mismo archivo otra vez no cambia nada, y la auditoría nombra el módulo del repositorio', async () => {
  const first = await fx.service.uploadGraph(ADMIN, { project: 'MV3', repositorio: GATEWAY, rama: 'master', file: files['mini.json']!, graphify: '0.9.57' });
  assert.deepEqual(
    { ...first, subido_en: undefined },
    {
      proyecto: 'MV3',
      repositorio: GATEWAY,
      repo: 'gateway',
      rama: 'master',
      commit: MINI_COMMIT,
      subido_en: undefined,
      subido_por: 'admin',
      nodos: 9,
      aristas: 11,
      comunidades: 3,
      bytes: (await readFile(files['mini.json']!)).length,
      colgantes: 1,
      cambio: true,
    },
  );
  const manifest = await fx.service.listGraphs(ADMIN, { project: 'MV3' });
  assert.deepEqual(
    manifest.grafos.map((graph) => graph.repo),
    ['gateway'],
  );
  const line = (await auditLines()).findLast((record) => record['tool'] === 'subir_grafo')!;
  assert.deepEqual([line['ids'], line['counts']], [[moduleId], { nodos: 9, aristas: 11, omitidos: 0, colgantes: 1 }]);

  const again = await fx.service.uploadGraph(ADMIN, { project: 'MV3', repositorio: GATEWAY, rama: 'master', file: files['mini.json']! });
  assert.equal(again.cambio, false);
  assert.equal(again.subido_en, first.subido_en, 'no se procesó de nuevo: la fecha de subida es la misma');
  assert.ok(again.comprobado_en, 'solo se anota que el constructor lo volvió a enviar');
  assert.deepEqual(await stagingLeft(), []);
});

test('suben el administrador y las cuentas de servicio del proyecto; una persona, otro proyecto o un repositorio ajeno no', async () => {
  const input = { project: 'MV3', repositorio: FINANCIERO, rama: 'development', file: files['mini.json']! };
  assert.equal((await fx.service.uploadGraph(robot, input)).cambio, true);
  assert.equal((await rejection(fx.service.uploadGraph(developer, input))).code, 'FORBIDDEN');
  assert.equal((await rejection(fx.service.uploadGraph({ ...reader, service: true }, input))).code, 'FORBIDDEN', 'una cuenta de servicio lectora tampoco');
  const outsider = await rejection(fx.service.uploadGraph({ ...robot, projects: new Set(['ERP']) }, input));
  assert.deepEqual([outsider.code, outsider.suggestion], ['FORBIDDEN', 'pedir_acceso']);
  const foreign = await rejection(fx.service.uploadGraph(robot, { ...input, repositorio: 'https://gitlab.viamatica.com/otro/repo.git' }));
  assert.deepEqual([foreign.code, foreign.suggestion], ['NOT_FOUND', 'registrar_repositorio']);
  const twins = await rejection(fx.service.uploadGraph(robot, { ...input, repositorio: `${R}/backend/reportes.git` }));
  assert.equal(twins.code, 'INVALID_ARGUMENT');
  assert.match(twins.message, /Otro repositorio del proyecto MV3 también se llama reportes: .*otros\/reportes\.git; sus grafos se pisarían/);
  for (const rama of ['', 'con espacio', 'a..b', 'rama/', 'x~1']) {
    assert.match((await rejection(fx.service.uploadGraph(robot, { ...input, rama }))).message, /Rama inválida/);
  }
  assert.match((await rejection(fx.service.uploadGraph(robot, { ...input, commit: 'zzz' }))).message, /Commit inválido/);
  assert.match((await rejection(fx.service.uploadGraph(robot, { ...input, fecha_commit: 'ayer' }))).message, /Fecha del commit inválida/);
});

test('el commit del grafo manda: otro commit se rechaza y, sin ninguno, la subida debe decirlo', async () => {
  const input = { project: 'MV3', repositorio: GATEWAY, rama: 'feature/x' };
  const mismatch = await rejection(fx.service.uploadGraph(ADMIN, { ...input, file: files['otro-commit.json']!, commit: 'abc1234' }));
  assert.match(mismatch.message, /El grafo se construyó con el commit ffffffffffff y la subida dice abc1234/);
  assert.equal(
    (await fx.service.uploadGraph(ADMIN, { ...input, file: files['otro-commit.json']!, commit: 'FFFFFFF' })).commit,
    'f'.repeat(40),
    'un prefijo vale',
  );
  const missing = await rejection(fx.service.uploadGraph(ADMIN, { ...input, file: files['sin-commit.json']! }));
  assert.match(missing.message, /Falta el commit: el grafo no dice de qué commit se construyó/);
  const stated = await fx.service.uploadGraph(ADMIN, {
    ...input,
    file: files['sin-commit.json']!,
    commit: 'ABCDEF1',
    fecha_commit: '2026-11-18T10:00:00-05:00',
  });
  assert.deepEqual([stated.commit, stated.fecha_commit], ['abcdef1', '2026-11-18T15:00:00.000Z']);
  assert.deepEqual(await stagingLeft(), [], 'lo preparado de los rechazos se borró');
});

test('un grafo que perdió muchos nodos se rechaza y queda el actual, salvo que se fuerce; un archivo que no es grafo dice por qué', async () => {
  const input = { project: 'MV3', repositorio: GATEWAY, rama: 'development' };
  await fx.service.uploadGraph(ADMIN, { ...input, file: files['crecido.json']! });
  // From 12 to 10 nodes is within the 20 %: a normal change.
  const within = await fx.service.uploadGraph(ADMIN, { ...input, file: files['casi.json']! });
  assert.deepEqual([within.nodos, within.forzado], [10, undefined]);
  const shrunk = await rejection(fx.service.uploadGraph(ADMIN, { ...input, file: files['achicado.json']! }));
  assert.deepEqual([shrunk.code, shrunk.suggestion, shrunk.details], ['GRAPH_SHRUNK', 'forzar_subida', { nodos: 4, nodos_actuales: 10 }]);
  assert.match(shrunk.message, /El grafo nuevo tiene 4 nodos y el actual 10: perdió más del 20 %; se conserva el actual/);
  assert.equal(
    (await fx.service.listGraphs(ADMIN, { project: 'MV3' })).grafos.find((graph) => graph.rama === 'development' && graph.repo === 'gateway')?.nodos,
    10,
  );
  const forced = await fx.service.uploadGraph(ADMIN, { ...input, file: files['achicado.json']!, forzar: true });
  assert.deepEqual([forced.nodos, forced.forzado, forced.cambio && 'nodos_antes' in forced ? forced.nodos_antes : undefined], [4, true, 10]);
  // Losing up to the tolerance is a normal change.
  assert.equal((await fx.service.uploadGraph(ADMIN, { ...input, file: files['mini.json']! })).forzado, undefined);

  const broken = await rejection(fx.service.uploadGraph(ADMIN, { ...input, file: files['roto.json']! }));
  assert.deepEqual([broken.code, broken.details], ['INVALID_ARGUMENT', { problemas: ['"nodes" está vacía'] }]);
  assert.match(broken.message, /^El archivo no es un grafo de graphify/);
  assert.deepEqual(await stagingLeft(), []);
});

test('la capa de contratos se sube como _contratos; lista quien ve el proyecto y borra solo el administrador', async () => {
  // The overlay says no commit of its own: the upload gives the one of the repository its URLs come from.
  const overlay = await fx.service.uploadGraph(robot, {
    project: 'MV3',
    repositorio: '_contratos',
    rama: 'development',
    commit: '1234567',
    file: files['contratos.json']!,
  });
  assert.deepEqual([overlay.repositorio, overlay.repo, overlay.externos, overlay.nodos], ['_contratos', '_contratos', 4, 1]);
  const listed = await fx.service.listGraphs(reader);
  assert.ok(listed.grafos.some((graph) => graph.repo === '_contratos'));
  assert.deepEqual((await fx.service.listGraphs(actor('otro', 'admin', ['ERP']))).grafos, [], 'quien no ve MV3 no ve sus grafos');

  assert.equal((await rejection(fx.service.removeGraph(robot, { project: 'MV3', repositorio: '_contratos', rama: 'development' }))).code, 'FORBIDDEN');
  const removed = await fx.service.removeGraph(ADMIN, { project: 'MV3', repositorio: 'gateway', rama: 'feature/x' });
  assert.deepEqual([removed.repo, removed.borrado], ['gateway', true]);
  assert.equal((await rejection(fx.service.removeGraph(ADMIN, { project: 'MV3', repositorio: GATEWAY, rama: 'feature/x' }))).code, 'NOT_FOUND');
  const line = (await auditLines()).findLast((record) => record['tool'] === 'borrar_grafo' && record['result'] === 'ok')!;
  assert.deepEqual(line['ids'], [moduleId]);
});

interface Answer {
  status: number;
  // biome-ignore lint/suspicious/noExplicitAny: each test reads a different answer.
  body: any;
}

async function call(method: string, url: string, options: { token?: string | null; bytes?: Buffer | string; type?: string } = {}): Promise<Answer> {
  const headers: Record<string, string> = {};
  const token = options.token === undefined ? tokens['robot'] : options.token;
  if (token) headers['authorization'] = `Bearer ${token}`;
  if (options.bytes !== undefined) headers['content-type'] = options.type ?? 'application/octet-stream';
  const body = options.bytes === undefined ? undefined : typeof options.bytes === 'string' ? options.bytes : new Uint8Array(options.bytes);
  const response = await fetch(`${base}${url}`, { method, headers, body });
  const json = response.headers.get('content-type')?.includes('application/json');
  return { status: response.status, body: json ? await response.json() : await response.text() };
}

const query = (fields: Record<string, string>) => `?${new URLSearchParams({ project: 'MV3', repositorio: FINANCIERO, rama: 'main', ...fields })}`;

test('por HTTP sube una cuenta de servicio con su token, como application/octet-stream; la auditoría y el manifiesto dicen canal api', async () => {
  const uploaded = await call('POST', `/api/graphs${query({})}`, { bytes: await readFile(files['crecido.json']!) });
  assert.equal(uploaded.status, 200, JSON.stringify(uploaded.body));
  assert.deepEqual([uploaded.body.ok, uploaded.body.data.cambio, uploaded.body.data.nodos], [true, true, 12]);
  const line = (await auditLines()).findLast((record) => record['tool'] === 'subir_grafo')!;
  assert.deepEqual([line['user'], line['client']], ['robot', 'api']);
  const manifestFile = path.join(fx.config.configDir, 'grafos', 'MV3', 'financiero', 'main', 'manifest.json');
  assert.equal(JSON.parse(await readFile(manifestFile, 'utf8')).canal, 'api');

  const forced = await call('POST', `/api/graphs${query({ forzar: '1' })}`, { bytes: await readFile(files['achicado.json']!) });
  assert.equal(forced.body.data.forzado, true);
  const listed = await call('GET', '/api/graphs?project=MV3', { token: tokens['lee'] });
  assert.equal(listed.status, 200);
  assert.ok(listed.body.data.grafos.some((graph: { repo: string; rama: string }) => graph.repo === 'financiero' && graph.rama === 'main'));
  const removed = await call('DELETE', `/api/graphs${query({})}`, { token: tokens['jefa'] });
  assert.deepEqual([removed.status, removed.body.data.borrado], [200, true]);
});

test('por HTTP: sin token 401; una persona, otro proyecto o borrar sin ser administrador 403; otro tipo de cuerpo 400; más grande que el límite 413', async () => {
  const bytes = await readFile(files['mini.json']!);
  assert.equal((await call('POST', `/api/graphs${query({})}`, { token: null, bytes })).status, 401);
  assert.deepEqual(
    [
      (await call('POST', `/api/graphs${query({})}`, { token: tokens['dev'], bytes })).body.error.code,
      (await call('POST', `/api/graphs${query({})}`, { token: tokens['ajeno'], bytes })).status,
    ],
    ['FORBIDDEN', 403],
  );
  assert.equal((await call('DELETE', `/api/graphs${query({})}`)).status, 403);
  const json = await call('POST', `/api/graphs${query({})}`, { bytes, type: 'application/json' });
  assert.deepEqual([json.status, json.body.error.code], [400, 'INVALID_ARGUMENT']);
  assert.match(json.body.error.message, /como application\/octet-stream/);
  const missing = await call('POST', '/api/graphs?project=MV3', { bytes });
  assert.deepEqual([missing.status, missing.body.error.code], [400, 'INVALID_ARGUMENT']);
  const empty = await call('POST', `/api/graphs${query({})}`, { bytes: Buffer.alloc(0) });
  assert.deepEqual([empty.status, empty.body.error.code], [400, 'INVALID_ARGUMENT']);

  const large = Buffer.concat([bytes, Buffer.alloc(fx.config.graphs.maxGraphBytes, 32)]);
  const declared = await call('POST', `/api/graphs${query({})}`, { bytes: large });
  assert.deepEqual([declared.status, declared.body.error.code], [413, 'TOO_LARGE']);
  // Sent in chunks, without a declared length: the route stops reading at the limit.
  const chunked = await fetch(`${base}/api/graphs${query({})}`, {
    method: 'POST',
    headers: { authorization: `Bearer ${tokens['robot']}`, 'content-type': 'application/octet-stream' },
    body: new ReadableStream({
      start(controller) {
        for (let offset = 0; offset < large.length; offset += 64 * 1024) controller.enqueue(new Uint8Array(large.subarray(offset, offset + 64 * 1024)));
        controller.close();
      },
    }),
    duplex: 'half',
  } as RequestInit);
  assert.equal(chunked.status, 413);
  assert.deepEqual(await stagingLeft(), []);
});

/** The temporary folders of uploads in course: an upload cut short must not leave its own behind. */
async function uploadsInCourse(): Promise<string[]> {
  return (await readdir(os.tmpdir())).filter((name) => name.startsWith(UPLOAD_PREFIX));
}

async function until(condition: () => Promise<boolean>, what: string): Promise<void> {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (await condition()) return;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  assert.fail(what);
}

test('una subida que se corta a mitad de camino no deja su archivo temporal', async () => {
  const before = await uploadsInCourse();
  const socket = connect((server.address() as AddressInfo).port, '127.0.0.1');
  await once(socket, 'connect');
  socket.write(
    [
      `POST /api/graphs${query({})} HTTP/1.1`,
      'Host: 127.0.0.1',
      `Authorization: Bearer ${tokens['robot']}`,
      'Content-Type: application/octet-stream',
      'Content-Length: 100000',
      '',
      '{"nodes": [',
    ].join('\r\n'),
  );
  await until(async () => (await uploadsInCourse()).length > before.length, 'la subida no empezó');
  socket.destroy();
  await until(async () => (await uploadsInCourse()).length === before.length, 'el temporal de la subida cortada quedó');
});

test('kb-grafo.mjs arma la solicitud, sube el archivo a medida que lo lee y explica el resultado', async () => {
  const env = { KB_URL: `${base}/mcp`, KB_TOKEN: tokens['robot'] };
  const args = {
    file: files['mini.json'],
    proyecto: 'mv3',
    repositorio: FINANCIERO,
    rama: 'qa',
    commit: MINI_COMMIT,
    'fecha-commit': '2026-11-18',
    forzar: true,
  };
  const request = script.buildRequest(args, env);
  const url = new URL(request.url);
  assert.equal(url.pathname, '/api/graphs', 'KB_URL puede ser la misma del MCP');
  assert.deepEqual(Object.fromEntries(url.searchParams), {
    project: 'MV3',
    repositorio: FINANCIERO,
    rama: 'qa',
    commit: MINI_COMMIT,
    fecha_commit: '2026-11-18',
    forzar: '1',
  });
  assert.throws(() => script.buildRequest({ ...args, rama: undefined }, env), /Indique --proyecto, --repositorio y --rama/);
  assert.throws(() => script.buildRequest(args, { KB_URL: base }), /Defina KB_TOKEN/);

  const done = script.describe(await script.upload(args, env));
  assert.equal(done.code, 0, done.lines.join('\n'));
  assert.match(done.lines[0], /^MV3 financiero \(qa\) commit a1b2c3d4e5f6: 9 nodos, 11 aristas: guardado\.$/);
  assert.match(script.describe(await script.upload(args, env)).lines[0], /es el mismo archivo que ya estaba; nada cambió/);
  const shrunk = script.describe(await script.upload({ ...args, file: files['achicado.json'], forzar: false }, env));
  assert.equal(shrunk.code, 1);
  assert.deepEqual(shrunk.lines.slice(1, 2), ['Si la reducción es correcta, repita con --forzar.']);
  assert.match(script.describe(await script.upload(args, { ...env, KB_TOKEN: 'kb_falso' })).lines[0], /Revise KB_TOKEN/);
});
