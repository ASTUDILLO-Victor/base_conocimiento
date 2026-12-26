import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { compactGraph } from '../src/graph/compact.ts';
import { loadGraph } from '../src/graph/loaded.ts';
import { impactOf } from '../src/graph/query.ts';
import { readerMayTake } from '../src/http/auth.ts';
import { confidenceOf } from '../src/knowledge/verification.ts';
import { miniGraph } from './graph-fixtures.ts';
import { ADMIN, actor, createFixture, type Fixture } from './helpers.ts';

/** SC-2026-065: who depends on a node of the code graph, and the entries on the modules of what it reaches. */

const ERP_REPO = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';
const mini = () => loadGraph(compactGraph(miniGraph(), { overlay: false }).graph);
const labels = (level: Array<{ label: string }> | undefined) => (level ?? []).map((item) => item.label).sort();

let fx: Fixture;
let dir = '';
let fixId = '';
let moduleId = '';

before(async () => {
  fx = await createFixture();
  dir = await mkdtemp(path.join(os.tmpdir(), 'kb-impacto-'));
  const file = path.join(dir, 'erp.json');
  await writeFile(file, JSON.stringify(miniGraph()));
  await fx.service.uploadGraph(ADMIN, { project: 'ERP', repositorio: ERP_REPO, rama: 'master', file });
  moduleId = (
    await fx.service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Base de datos', campos: { codigo_modulo: 'BD', rutas_codigo: ['src/db.ts'] } })
  ).id;
  const ui = (await fx.service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Interfaz', campos: { codigo_modulo: 'UI', rutas_codigo: ['web/'] } }))
    .id;
  // A fix of another module: none of the files reached is under web/.
  await fx.service.create(actor('dev1', 'contribuidor'), {
    project: 'ERP',
    tipo: 'fix',
    titulo: 'El botón de guardar no responde',
    afecta: [ui],
    estado: 'en-analisis',
    campos: { severidad: 'baja' },
  });
  fixId = (
    await fx.service.create(actor('dev1', 'contribuidor'), {
      project: 'ERP',
      tipo: 'fix',
      titulo: 'La conexión se cierra antes de consultar',
      afecta: [moduleId],
      estado: 'en-analisis',
      campos: { severidad: 'alta' },
    })
  ).id;
});

after(async () => {
  await fx.cleanup();
  await rm(dir, { recursive: true, force: true });
});

test('el impacto de una función trae exactamente los que la llaman (nivel 1) y los que llaman a esos (nivel 2), sin los vecinos salientes (SC-2026-065, criterio 1)', () => {
  const impact = impactOf(mini(), 'consultar()', { depth: 2, budget: 200 });
  assert.ok(!('message' in impact), JSON.stringify(impact));
  assert.equal(impact.nodo.label, 'consultar()');
  assert.deepEqual(labels(impact.niveles[0]), ['Conexión']);
  assert.equal(impact.niveles[0]?.[0]?.relation, 'calls');
  assert.deepEqual(labels(impact.niveles[1]), ['Server', 'rutas']);
  assert.equal(impact.niveles.length, 2);
  const all = impact.niveles.flat().map((item) => item.label);
  assert.equal(all.includes('Caché'), false, 'Conexión llama a Caché: un saliente no es impacto');
  assert.equal(new Set(all).size, all.length, 'cada nodo una vez');
  // Three hops: who reaches Server (the file that contains it); rutas is not repeated.
  const deep = impactOf(mini(), 'consultar()', { depth: 3, budget: 200 });
  assert.ok(!('message' in deep));
  assert.deepEqual(labels(deep.niveles[2]), ['app.ts']);
  // One hop, those that depend directly.
  const near = impactOf(mini(), 'consultar()', { depth: 1, budget: 200 });
  assert.ok(!('message' in near));
  assert.equal(near.niveles.length, 1);
  assert.equal(near.recortado, false);
  // A name that matches nothing says so.
  assert.ok('message' in impactOf(mini(), 'nada-que-exista', { depth: 1, budget: 200 }));
});

test('el tope de nodos corta el recorrido y lo dice (SC-2026-065, criterio 2)', () => {
  const impact = impactOf(mini(), 'consultar()', { depth: 3, budget: 2 });
  assert.ok(!('message' in impact));
  assert.equal(impact.recortado, true);
  assert.equal(impact.niveles.flat().length, 2);
});

test('las entradas que afectan al módulo de los archivos encontrados aparecen con su confianza (SC-2026-065, criterio 3)', async () => {
  const answer = await fx.service.graphImpact(ADMIN, { project: 'ERP', node: 'consultar()', depth: 2 });
  const fix = await fx.service.get(ADMIN, { id: fixId });
  assert.deepEqual(
    answer.entradas.map((entry) => [entry.id, entry.confianza]),
    [[fixId, confidenceOf({ type: 'fix', frontmatter: fix.frontmatter })]],
    'el fix del módulo de src/db.ts, y nada del módulo web/',
  );
  assert.match(answer.texto, /Nivel 1 \(1\):/);
  assert.match(answer.texto, /Entradas de la base sobre esos módulos:/);
  assert.equal(answer.nodo?.file, 'src/db.ts');
  assert.equal(answer.niveles.length, 2, 'los dos saltos pedidos');
});

test('un lector o contribuidor no llega a /graphs/impact, con las mismas reglas que /graphs/query (SC-2026-065, criterio 4)', () => {
  for (const route of ['/graphs/impact', '/graphs/explain', '/graphs/query']) {
    assert.equal(readerMayTake('POST', route), false, route);
  }
});
