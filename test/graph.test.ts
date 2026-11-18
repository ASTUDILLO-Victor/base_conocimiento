import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { compactGraph, OMITTED_TEXT } from '../src/graph/compact.ts';
import { degreeOf, edgesOf, loadGraph } from '../src/graph/loaded.ts';
import { GraphPrepareError, prepareGraph, prepareInWorker } from '../src/graph/prepare.ts';
import { graphStats } from '../src/graph/stats.ts';
import { contractsOverlay, MINI_COMMIT, miniGraph } from './graph-fixtures.ts';

const repoGraph = (raw: unknown) => compactGraph(raw, { overlay: false });
const nodeAt = (graph: ReturnType<typeof repoGraph>['graph'], id: string) => graph.nodes.id.indexOf(id);

test('un grafo de graphify queda en arreglos paralelos, con los textos repetidos una sola vez y sin las aristas que apuntan afuera', () => {
  const { graph, report } = repoGraph(miniGraph());
  assert.deepEqual(report, { builtAtCommit: MINI_COMMIT, dangling: 1, omitted: 0 });
  assert.equal(graph.nodes.id.length, 9);
  assert.equal(graph.edges.source.length, 11, 'la arista a no_existe no entra');
  assert.deepEqual(graph.files, ['src/app.ts', 'src/db.ts', 'package.json', 'src/types.d.ts', 'src/rutas.ts']);
  assert.deepEqual(graph.kinds, ['code', 'concept']);
  assert.deepEqual(graph.confidences, ['EXTRACTED', 'INFERRED']);
  assert.deepEqual(graph.communities, [
    [0, 'app.ts'],
    [1, 'db.ts'],
    [2, ''],
  ]);

  const server = nodeAt(graph, 'src_app_server');
  assert.equal(graph.nodes.label[server], 'Server');
  assert.equal(graph.files[graph.nodes.file[server]!], 'src/app.ts');
  assert.equal(graph.nodes.line[server], 'L5');
  const concept = nodeAt(graph, 'concept_cache');
  assert.equal(graph.nodes.file[concept], -1, 'un concepto no tiene archivo');
  assert.equal(graph.kinds[graph.nodes.kind[concept]!], 'concept');

  const call = graph.edges.source.findIndex((source, edge) => source === server && graph.edges.target[edge] === nodeAt(graph, 'src_db_conexion'));
  assert.equal(graph.relations[graph.edges.relation[call]!], 'calls');
  assert.equal(graph.contexts[graph.edges.context[call]!], 'call');
  assert.equal(graph.edges.line[call], 'L12');
  assert.equal(graph.edges.context[1], -1, 'sin contexto, -1');

  const { links, ...rest } = miniGraph();
  assert.deepEqual(repoGraph({ ...rest, edges: links }).graph, graph, 'acepta "edges" en lugar de "links"');
  const unlabeled = miniGraph();
  delete (unlabeled.nodes[1] as { label?: string }).label;
  assert.equal(repoGraph(unlabeled).graph.nodes.label[1], 'src_app_server', 'sin etiqueta, el id');
  const long = miniGraph();
  long.nodes[1] = { ...long.nodes[1]!, label: 'x'.repeat(600) };
  assert.equal(repoGraph(long).graph.nodes.label[1], 'x'.repeat(500), 'una etiqueta larguísima se corta');
});

test('lo que no es un grafo de graphify se rechaza diciendo qué le falta', () => {
  const fails = (raw: unknown, expected: RegExp, overlay = false) => assert.throws(() => compactGraph(raw, { overlay }), expected);
  fails([], /no es un grafo de graphify: debe ser un objeto JSON/);
  fails({ links: [] }, /falta la lista "nodes"/);
  fails({ nodes: [], links: [] }, /"nodes" está vacía/);
  fails({ nodes: [{ id: 'a' }] }, /falta la lista "links"/);
  fails({ nodes: [{ id: 'a' }, { label: 'b' }], links: [] }, /nodes\.1: sin "id" de texto/);
  fails({ nodes: [{ id: 'a' }, { id: 'a' }], links: [] }, /nodes\.1: el id a se repite/);
  fails({ nodes: [{ id: 'a' }], links: [{ source: 'a' }] }, /links\.0: sin "source" y "target" de texto/);
  fails(
    {
      nodes: [{ id: 'a' }, { id: 'b' }],
      links: [
        { source: 'a', target: 'b' },
        { source: 'a', target: 'x' },
        { source: 'y', target: 'b' },
      ],
    },
    /2 de 3 aristas apuntan a nodos que no están en el grafo/,
  );
  fails({ nodes: [], links: [] }, /la capa de contratos no tiene aristas/, true);
  const half = {
    nodes: [{ id: 'a' }, { id: 'b' }],
    links: [
      { source: 'a', target: 'b' },
      { source: 'a', target: 'x' },
    ],
  };
  assert.equal(repoGraph(half).report.dangling, 1, 'la mitad colgante todavía pasa');
});

test('la capa de contratos nombra nodos de otros repositorios: quedan como externos, uno por id, para unirlos con su grafo', () => {
  const { graph, report } = compactGraph(contractsOverlay(), { overlay: true });
  assert.equal(report.dangling, 0);
  assert.equal(report.builtAtCommit, undefined);
  assert.deepEqual(graph.nodes.id, [
    'absent::nomina',
    'financiero::src_helpers_inventariohelper',
    'inventario::src_modules_routes',
    'gateway::server',
    'financiero::src_helpers_nominahelper',
  ]);
  assert.deepEqual(graph.external, [1, 2, 3, 4]);
  assert.equal(graph.nodes.label[2], 'src_modules_routes', 'la etiqueta es el id local');
  assert.deepEqual(graph.relations, ['HTTP_CALL', 'GATEWAY_ROUTE']);
  assert.deepEqual(graph.edges.target.slice(0, 2), [2, 2], 'el mismo externo para las dos aristas');
  assert.equal(graphStats(loadGraph(graph)).externos, 4);
  assert.equal(graphStats(loadGraph(graph)).nodos, 1);
});

test('una etiqueta, un id o un archivo que parece un secreto se reemplaza y se cuenta, sin cortar las aristas', () => {
  const raw: { nodes: Array<Record<string, unknown>>; links: Array<Record<string, unknown>> } = miniGraph();
  raw.nodes[3] = { ...raw.nodes[3]!, label: 'glpat-abcdefghijklmnopqrstuvwxyz' };
  raw.nodes[8] = { ...raw.nodes[8]!, source_file: 'https://usuario:secreto123@gitlab.local/x.ts' };
  raw.links[0] = { ...raw.links[0]!, source_file: 'https://usuario:secreto123@gitlab.local/app.ts' };
  const { graph, report } = repoGraph(raw);
  assert.equal(report.omitted, 2);
  assert.equal(graph.nodes.id[3], 'omitido-3');
  assert.equal(graph.nodes.label[3], OMITTED_TEXT);
  assert.equal(graph.nodes.file[3], -1);
  assert.equal(graph.nodes.label[8], OMITTED_TEXT);
  assert.equal(graph.edges.file[0], -1);
  assert.ok(!JSON.stringify(graph).includes('glpat-') && !JSON.stringify(graph).includes('secreto123'), 'el valor no queda en ningún lado');
  assert.equal(graph.edges.source.filter((_, edge) => graph.edges.target[edge] === 3).length, 2, 'las aristas a Conexión siguen');
});

test('cargado, cada nodo sabe qué aristas lo tocan en los dos sentidos, y un lazo cuenta una vez', () => {
  const { graph } = repoGraph(miniGraph());
  const loaded = loadGraph(graph);
  const server = nodeAt(graph, 'src_app_server');
  const rutas = nodeAt(graph, 'src_rutas');
  assert.equal(degreeOf(loaded, server), 5);
  assert.equal(degreeOf(loaded, rutas), 3);
  assert.deepEqual(
    [...edgesOf(loaded, rutas)].map((edge) => `${graph.nodes.id[graph.edges.source[edge]!]}>${graph.nodes.id[graph.edges.target[edge]!]}`),
    ['src_rutas>src_app_server', 'src_rutas>src_db_conexion', 'src_rutas>src_rutas'],
  );
  const loop = loadGraph(
    repoGraph({
      nodes: [{ id: 'a' }, { id: 'b' }],
      links: [
        { source: 'a', target: 'b' },
        { source: 'a', target: 'a' },
      ],
    }).graph,
  );
  assert.deepEqual([[...edgesOf(loop, 0)], [...edgesOf(loop, 1)]], [[0, 1], [0]], 'el lazo de a no pisa las aristas de b');
  assert.equal(loaded.norm[nodeAt(graph, 'src_db_conexion')], 'conexion', 'sin tildes y en minúsculas');
  assert.equal(loaded.norm[nodeAt(graph, 'concept_cache')], 'cache');
  assert.throws(() => loadGraph({ ...graph, version: 2 as 1 }), /compacto de otra versión o dañado/);
  assert.throws(() => loadGraph({ ...graph, nodes: { ...graph.nodes, label: [] } }), /dañado/);
});

test('las estadísticas cuentan por tipo, relación y confianza, ordenan las comunidades y dejan afuera de los nodos dios lo que no es un símbolo', () => {
  const stats = graphStats(loadGraph(repoGraph(miniGraph()).graph));
  assert.equal(stats.nodos, 9);
  assert.equal(stats.aristas, 11);
  assert.equal(stats.comunidades, 3);
  assert.equal(stats.externos, 0);
  assert.deepEqual(stats.por_tipo, { code: 8, concept: 1 });
  assert.deepEqual(stats.por_relacion, { contains: 2, method: 1, calls: 5, imports_from: 1, references: 2 });
  assert.deepEqual(stats.por_confianza, { EXTRACTED: 8, INFERRED: 3 });
  assert.deepEqual(stats.nodos_dios, [
    { id: 'src_app_server', etiqueta: 'Server', grado: 5, archivo: 'src/app.ts' },
    { id: 'src_db_conexion', etiqueta: 'Conexión', grado: 4, archivo: 'src/db.ts' },
    { id: 'src_rutas', etiqueta: 'rutas', grado: 3, archivo: 'src/rutas.ts' },
  ]);
  assert.deepEqual(stats.lista_comunidades, [
    { id: 1, nombre: 'db.ts', nodos: 4 },
    { id: 0, nombre: 'app.ts', nodos: 3 },
    { id: 2, nombre: 'Comunidad 2', nodos: 2 },
  ]);
});

async function tempDir(): Promise<string> {
  return mkdtemp(path.join(os.tmpdir(), 'kb-grafo-'));
}

test('preparar un grafo deja el archivo, su compacto y sus estadísticas, con el SHA-256 de lo subido', async () => {
  const dir = await tempDir();
  const file = path.join(dir, 'subido.json');
  const content = `﻿${JSON.stringify(miniGraph())}`;
  await writeFile(file, content);
  const outDir = path.join(dir, 'version');
  const prepared = await prepareInWorker({ file, overlay: false, outDir, maxBytes: 1024 * 1024 }, 256);
  assert.deepEqual(prepared, {
    dir: outDir,
    sha256: createHash('sha256').update(content).digest('hex'),
    bytes: Buffer.byteLength(content),
    report: { builtAtCommit: MINI_COMMIT, dangling: 1, omitted: 0 },
    nodes: 9,
    edges: 11,
    communities: 3,
    external: 0,
  });
  assert.equal(await readFile(path.join(outDir, 'graph.json'), 'utf8'), content, 'el archivo tal como llegó');
  const compact = JSON.parse(await readFile(path.join(outDir, 'compacto.json'), 'utf8'));
  assert.deepEqual(compact, repoGraph(miniGraph()).graph);
  const stats = JSON.parse(await readFile(path.join(outDir, 'stats.json'), 'utf8'));
  assert.equal(stats.nodos_dios[0].etiqueta, 'Server');
});

test('preparar rechaza un grafo muy grande, un JSON roto o uno que no es de graphify, con el motivo, también desde el hilo de trabajo', async () => {
  const dir = await tempDir();
  const write = async (name: string, content: string) => {
    const file = path.join(dir, name);
    await writeFile(file, content);
    return { file, overlay: false, outDir: path.join(dir, `${name}-salida`), maxBytes: 1000 };
  };
  const rejects = async (promise: Promise<unknown>, reason: string, message: RegExp, problems?: string[]) => {
    const error = await promise.then(
      () => assert.fail('debía rechazarse'),
      (failure: unknown) => failure,
    );
    assert.ok(error instanceof GraphPrepareError, String(error));
    assert.equal(error.reason, reason);
    assert.match(error.message, message);
    if (problems) assert.deepEqual(error.problems, problems);
  };
  await rejects(prepareGraph(await write('grande.json', 'x'.repeat(1001))), 'tamano', /pesa 1001 bytes y el máximo es 1000/);
  await rejects(prepareInWorker(await write('roto.json', '{"nodes": ['), 256), 'formato', /no es JSON válido/);
  await rejects(prepareInWorker(await write('otro.json', '{"nodes": [], "links": []}'), 256), 'formato', /"nodes" está vacía/, ['"nodes" está vacía']);
});

test('un grafo que necesita más memoria que la permitida se rechaza y el servidor sigue', async () => {
  const dir = await tempDir();
  const file = path.join(dir, 'pesado.json');
  const nodes = Array.from({ length: 60_000 }, (_, index) => ({ id: `n${index}`, label: `Simbolo${index}`, source_file: `src/f${index % 500}.ts` }));
  const links = nodes.slice(1).map((node, index) => ({ source: `n${index}`, target: node.id, relation: 'calls', confidence: 'EXTRACTED' }));
  await writeFile(file, JSON.stringify({ nodes, links }));
  const error = await prepareInWorker({ file, overlay: false, outDir: path.join(dir, 'salida'), maxBytes: 100 * 1024 * 1024 }, 8).then(
    () => assert.fail('debía quedarse sin memoria'),
    (failure: unknown) => failure,
  );
  assert.ok(error instanceof GraphPrepareError && error.reason === 'memoria', String(error));
  assert.match(error.message, /necesita más de 8 MB de memoria/);
});
