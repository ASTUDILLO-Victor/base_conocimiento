import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import type { GraphManifest } from '../src/graph/manifest.ts';
import { type PreparedGraph, prepareGraph } from '../src/graph/prepare.ts';
import { type GraphKey, GraphStore } from '../src/graph/store.ts';
import { contractsOverlay, MINI_COMMIT, miniGraph } from './graph-fixtures.ts';

const GATEWAY: GraphKey = { project: 'MV3', repo: 'gateway', branch: 'development' };

async function newStore(options: Partial<{ maxLoaded: number; now: () => number }> = {}): Promise<GraphStore> {
  const root = path.join(await mkdtemp(path.join(os.tmpdir(), 'kb-grafos-')), 'grafos');
  return new GraphStore(root, { maxLoaded: options.maxLoaded ?? 3, unloadAfterMinutes: 30, ...(options.now ? { now: options.now } : {}) });
}

/** Prepares `raw` in the store's staging area, as an upload would. */
async function stage(store: GraphStore, raw: unknown, overlay = false): Promise<PreparedGraph> {
  const outDir = await store.stagingDir();
  const file = path.join(path.dirname(outDir), `${path.basename(outDir)}.json`);
  await writeFile(file, JSON.stringify(raw));
  const prepared = await prepareGraph({ file, overlay, outDir, maxBytes: 1024 * 1024 });
  await rm(file);
  return prepared;
}

function manifestOf(key: GraphKey, prepared: PreparedGraph, overrides: Partial<GraphManifest> = {}): GraphManifest {
  return {
    version: 1,
    proyecto: key.project,
    repositorio: `https://gitlab.viamatica.com/murano1/muranov3-ia/backend/${key.repo}.git`,
    repo: key.repo,
    rama: key.branch,
    commit: prepared.report.builtAtCommit ?? MINI_COMMIT,
    subido_en: '2026-11-18T20:00:00.000Z',
    subido_por: 'admin',
    canal: 'cli',
    sha256: prepared.sha256,
    bytes: prepared.bytes,
    nodos: prepared.nodes,
    aristas: prepared.edges,
    comunidades: prepared.communities,
    colgantes: prepared.report.dangling,
    omitidos: prepared.report.omitted,
    externos: prepared.external,
    forzado: false,
    ...overrides,
  };
}

async function saveGraph(store: GraphStore, key: GraphKey, raw: unknown = miniGraph()): Promise<GraphManifest> {
  const prepared = await stage(store, raw, key.repo === '_contratos');
  const manifest = manifestOf(key, prepared);
  await store.save(key, prepared, manifest);
  return manifest;
}

/** The mini graph with one more node: another version of the same repository. */
function grown() {
  const raw = miniGraph();
  raw.nodes.push({ ...raw.nodes[8]!, id: 'src_nuevo', label: 'Nuevo' });
  return raw;
}

test('guardar deja el manifiesto y una carpeta por versión, y la nueva versión reemplaza a la anterior sin dejar restos', async () => {
  const store = await newStore();
  const first = await saveGraph(store, GATEWAY);
  const branchDir = path.join(store.root, 'MV3', 'gateway', 'development');
  assert.equal(store.dirOf(GATEWAY), branchDir);
  assert.deepEqual(await readdir(branchDir), [first.sha256.slice(0, 16), 'manifest.json']);
  assert.deepEqual((await readdir(path.join(branchDir, first.sha256.slice(0, 16)))).sort(), ['compacto.json', 'graph.json', 'stats.json']);
  assert.deepEqual(await readdir(path.join(store.root, '.temporal')), [], 'lo preparado se movió, no se copió');
  assert.deepEqual(await store.manifestOf(GATEWAY), first);
  assert.equal((await store.statsOf(GATEWAY))?.nodos_dios[0]?.etiqueta, 'Server');

  const second = await saveGraph(store, GATEWAY, grown());
  assert.notEqual(second.sha256, first.sha256);
  assert.deepEqual(await readdir(branchDir), [second.sha256.slice(0, 16), 'manifest.json'], 'la versión anterior se borró');
  assert.equal((await store.manifestOf(GATEWAY))?.nodos, 10);

  const again = await saveGraph(store, GATEWAY, grown());
  assert.equal(again.sha256, second.sha256);
  assert.deepEqual(await readdir(branchDir), [second.sha256.slice(0, 16), 'manifest.json'], 'el mismo archivo no duplica la versión');
  assert.deepEqual(await readdir(path.join(store.root, '.temporal')), [], 'y lo preparado de más se borra');
});

test('la lista trae los manifiestos ordenados, de todo o de un proyecto, y los nombres raros viajan a carpetas que Windows acepta', async () => {
  const store = await newStore();
  const feature = { project: 'MV3', repo: 'front', branch: 'feature/login' };
  const reserved = { project: 'CON', repo: 'con', branch: 'aux' };
  await saveGraph(store, feature);
  await saveGraph(store, GATEWAY);
  await saveGraph(store, { project: 'MV3', repo: '_contratos', branch: 'development' }, contractsOverlay());
  await saveGraph(store, reserved);
  assert.equal(store.dirOf(feature), path.join(store.root, 'MV3', 'front', 'feature%2Flogin'));
  assert.equal(store.dirOf(reserved), path.join(store.root, '%43ON', '%63on', '%61ux'));
  assert.equal(store.dirOf({ ...GATEWAY, branch: "rel(1)!'*~" }), path.join(store.root, 'MV3', 'gateway', 'rel%281%29%21%27%2A%7E'));
  assert.deepEqual(
    (await store.list()).map((manifest) => `${manifest.proyecto}/${manifest.repo}/${manifest.rama}`),
    ['CON/con/aux', 'MV3/_contratos/development', 'MV3/front/feature/login', 'MV3/gateway/development'],
  );
  assert.deepEqual(
    (await store.list('MV3')).map((manifest) => manifest.repo),
    ['_contratos', 'front', 'gateway'],
  );
  assert.deepEqual(await store.list('ERP'), []);
  assert.equal((await store.list('MV3'))[0]?.externos, 4);

  assert.throws(() => store.dirOf({ ...GATEWAY, repo: '../fuera' }), /nombre de repositorio inválido/);
  assert.throws(() => store.dirOf({ ...GATEWAY, project: 'mv3' }), /proyecto inválido/);
  assert.throws(() => store.dirOf({ ...GATEWAY, branch: '' }), /rama inválida/);
  const prepared = await stage(store, miniGraph());
  await assert.rejects(store.save(GATEWAY, prepared, manifestOf({ ...GATEWAY, repo: 'front' }, prepared)), /no corresponde al grafo MV3\/gateway\/development/);
  await assert.rejects(store.save(GATEWAY, prepared, manifestOf(GATEWAY, prepared, { sha256: '0'.repeat(64) })), /no corresponde/);
});

test('cargar lee el compacto una vez, nota la versión que guardó otro proceso, y borrar lo saca del disco y de la memoria', async () => {
  const store = await newStore();
  assert.equal(await store.load(GATEWAY), undefined);
  const saved = await saveGraph(store, GATEWAY);
  const first = await store.load(GATEWAY);
  assert.deepEqual(first?.manifest, saved);
  assert.equal(first?.graph.graph.nodes.id.length, 9);
  assert.equal((await store.load(GATEWAY))?.graph, first?.graph, 'la segunda vez, de la memoria');
  const together = await Promise.all([store.load({ ...GATEWAY, repo: 'front' }), store.load(GATEWAY)]);
  assert.equal(together[1]?.graph, first?.graph);

  const cli = new GraphStore(store.root, { maxLoaded: 1, unloadAfterMinutes: 30 });
  await saveGraph(cli, GATEWAY, grown());
  assert.equal((await store.load(GATEWAY))?.graph.graph.nodes.id.length, 10, 'el servidor ve lo que guardó la CLI');

  assert.equal(await store.remove(GATEWAY), true);
  assert.equal(await store.remove(GATEWAY), false);
  assert.equal(await store.manifestOf(GATEWAY), undefined);
  assert.equal(await store.load(GATEWAY), undefined);
  assert.deepEqual(store.residentKeys(), []);
  store.close();
});

test('en memoria quedan los más usados hasta el máximo, y salen solos después del tiempo sin uso', async () => {
  let clock = 0;
  const store = await newStore({ maxLoaded: 2, now: () => clock });
  const keys = ['gateway', 'front', 'financiero'].map((repo) => ({ ...GATEWAY, repo }));
  for (const key of keys) await saveGraph(store, key);
  for (const key of keys) await store.load(key);
  assert.deepEqual(store.residentKeys(), ['MV3/front/development', 'MV3/financiero/development'], 'el menos usado salió');
  clock += 5 * 60_000;
  await store.load(keys[1]!);
  assert.deepEqual(store.residentKeys(), ['MV3/financiero/development', 'MV3/front/development'], 'usar uno lo pone último');
  clock += 26 * 60_000;
  await store.load(keys[0]!);
  assert.deepEqual(store.residentKeys(), ['MV3/front/development', 'MV3/gateway/development'], 'financiero llevaba 31 minutos sin uso');
  store.close();
});

test('un manifiesto que nombra un compacto que no está da un error claro, y al arrancar se limpia lo que dejó una subida cortada', async () => {
  const store = await newStore();
  const saved = await saveGraph(store, GATEWAY);
  await rm(path.join(store.dirOf(GATEWAY), saved.sha256.slice(0, 16), 'compacto.json'));
  await assert.rejects(store.load(GATEWAY), /el manifiesto nombra un grafo que no está/);

  const leftover = await store.stagingDir();
  await mkdir(path.join(leftover, 'algo'));
  await store.clearStaging();
  assert.deepEqual((await readdir(store.root)).sort(), ['MV3']);
  await store.clearStaging();
});

test('la unión de un proyecto queda en memoria como un grafo más y se arma de nuevo cuando cambia uno de sus grafos', async () => {
  const store = await newStore();
  const financiero: GraphKey = { project: 'MV3', repo: 'financiero', branch: 'development' };
  const contracts: GraphKey = { project: 'MV3', repo: '_contratos', branch: 'development' };
  const members = [await saveGraph(store, GATEWAY), await saveGraph(store, financiero), await saveGraph(store, contracts, contractsOverlay())];
  const union = await store.loadUnion('MV3', members);
  assert.equal(union.graph.nodes.id.length, 9 + 9 + 1 + 4, 'los dos repositorios, el nodo propio de los contratos y sus 4 extremos sin grafo');
  assert.ok(union.graph.nodes.id.includes('absent::nomina'), 'los contratos se unen con sus propios nombres, no como un repositorio más');
  assert.deepEqual(store.residentKeys(), ['MV3/*'], 'los grafos de la unión se leen sin quedar en memoria');
  assert.equal(await store.loadUnion('MV3', [...members].reverse()), union, 'los mismos grafos, en otro orden, son la misma unión');

  const changed = [members[0]!, await saveGraph(store, financiero, grown()), members[2]!];
  const again = await store.loadUnion('MV3', changed);
  assert.notEqual(again, union);
  assert.equal(again.graph.nodes.id.length, 24);
});

test('el almacén recuerda el último listado sin leer el disco; lo que guarda otro proceso aparece en el listado siguiente', async () => {
  const store = await newStore();
  const other = new GraphStore(store.root, { maxLoaded: 3, unloadAfterMinutes: 30 });
  const saved = await saveGraph(store, GATEWAY);
  assert.deepEqual(store.known(), [saved], 'lo que guarda lo recuerda');
  assert.deepEqual(other.known(), [], 'otro proceso no lo ve hasta listar');
  await other.list();
  assert.deepEqual(other.known(), [saved]);

  assert.equal((await store.confirm(GATEWAY, new Date('2026-11-20T08:00:00.000Z')))?.comprobado_en, '2026-11-20T08:00:00.000Z');
  assert.equal((await store.manifestOf(GATEWAY))?.comprobado_en, '2026-11-20T08:00:00.000Z', 'el manifiesto lo guarda');
  assert.equal(store.known()[0]?.comprobado_en, '2026-11-20T08:00:00.000Z');
  assert.equal(await store.confirm({ ...GATEWAY, branch: 'otra' }, new Date()), undefined);

  await other.list('ERP');
  assert.deepEqual(other.known(), [saved], 'listar un proyecto deja los demás como estaban');
  await store.remove(GATEWAY);
  assert.deepEqual(store.known(), []);
  await other.list('MV3');
  assert.deepEqual(other.known(), []);
});
