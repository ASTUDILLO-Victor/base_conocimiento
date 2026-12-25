import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { USAGE_DIR, UsageStore } from '../src/usage/usage.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';

/** How the base is used (SC-2026-034): counters per day and person and per entry, never what was asked. */

let fx: Fixture;
let service: KnowledgeService;
let clock = new Date(2026, 11, 3, 10, 0);
const SECRET_QUERY = 'conciliacion palabra-que-nadie-debe-guardar';

before(async () => {
  fx = await createFixture();
  service = await openService(fx, { now: () => clock });
});

after(async () => {
  await fx.cleanup();
});

test('tres lecturas de una entrada por dos personas dejan los contadores por persona y por entrada; el archivo de uso no guarda el texto de ninguna consulta (SC-2026-034)', async () => {
  const ana = actor('ana', 'contribuidor');
  const beto = actor('beto', 'lector');
  const { id } = await service.create(ana, { project: 'ERP', tipo: 'conocimiento', titulo: 'La conciliación bancaria corre de noche' });

  await service.get(ana, { id });
  clock = new Date(2026, 11, 3, 11, 0);
  await service.get(ana, { id });
  await service.get(beto, { id });
  await service.search(beto, { query: SECRET_QUERY, limit: 10 });
  // What is not a person's use of the base is not counted: a script, and the CLI (another process).
  await service.get({ ...actor('robot', 'lector'), service: true }, { id });
  await service.get({ ...ADMIN, client: 'cli' }, { id });
  await service.search({ ...ADMIN, client: 'cli' }, { query: SECRET_QUERY, limit: 10 });
  await service.idle();

  const dir = path.join(fx.config.configDir, USAGE_DIR);
  const lines = (await readFile(path.join(dir, '2026-12.jsonl'), 'utf8'))
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line));
  assert.deepEqual(lines, [
    { dia: '2026-12-03', usuario: 'ana', busquedas: 0, lecturas: 2, consultas_grafos: 0 },
    { dia: '2026-12-03', usuario: 'beto', busquedas: 1, lecturas: 1, consultas_grafos: 0 },
  ]);
  const reads = JSON.parse(await readFile(path.join(dir, 'lecturas.json'), 'utf8'));
  // With the reads of each day, what the priority of the queue counts (SC-2026-062).
  assert.deepEqual(reads.entradas[id], { lecturas: 3, ultima_lectura: new Date(2026, 11, 3, 11, 0).toISOString(), por_dia: { '2026-12-03': 3 } });
  for (const name of await readdir(dir)) {
    const text = await readFile(path.join(dir, name), 'utf8');
    assert.ok(!text.includes('palabra-que-nadie-debe-guardar') && !text.includes('conciliacion'), `${name} no guarda lo que se buscó`);
  }

  // A reviewer sees in the entry how much it is read; another server over the same configuration reads what was written.
  const again = await openService(fx, { now: () => clock });
  const seen = (await again.get(actor('rita', 'revisor'), { id })) as unknown as { lecturas: number; ultima_lectura: string; reportes: unknown[] };
  assert.deepEqual([seen.lecturas, seen.ultima_lectura, seen.reportes], [3, new Date(2026, 11, 3, 11, 0).toISOString(), []]);
  const own = (await again.get(ana, { id })) as unknown as Record<string, unknown>;
  assert.equal('lecturas' in own, false, 'a quien no revisa, no');
});

test('el detalle por persona se conserva doce meses: al escribir, el mes que quedó más atrás se borra (SC-2026-034)', async () => {
  const store = new UsageStore(path.join(fx.config.configDir, 'retencion'));
  await store.note('ana', 'lecturas', new Date(2025, 11, 15, 10), '2025-12-15');
  await store.note('ana', 'lecturas', new Date(2026, 0, 10, 10), '2026-01-10');
  assert.deepEqual((await readdir(store.dir)).filter((name) => name.endsWith('.jsonl')).sort(), ['2025-12.jsonl', '2026-01.jsonl']);
  await store.note('ana', 'busquedas', new Date(2026, 11, 3, 10), '2026-12-03');
  assert.deepEqual((await readdir(store.dir)).filter((name) => name.endsWith('.jsonl')).sort(), ['2026-01.jsonl', '2026-12.jsonl']);
  assert.deepEqual((await store.days()).map((day) => day.dia).sort(), ['2026-01-10', '2026-12-03']);
});

test('report_entry: más de 30 reportes de una persona en una hora responden 429, y una hora después vuelve a poder (SC-2026-034)', async () => {
  const lee = actor('lee', 'lector');
  const { id } = await service.create(actor('ana', 'contribuidor'), { project: 'ERP', tipo: 'conocimiento', titulo: 'El cierre de caja se hace por turno' });
  clock = new Date(2026, 11, 3, 14, 0);
  // Thirty different entries: the same report on the same entry within a day counts once (SC-2026-053).
  const others = [];
  for (let index = 0; index < 30; index++) {
    others.push(
      (
        await service.create(actor('ana', 'contribuidor'), {
          project: 'ERP',
          tipo: 'conocimiento',
          titulo: `Turno de caja número ${index + 1} de la sucursal`,
          allow_similar: { distinta_porque: 'Cada turno es otra entrada de la prueba' },
        })
      ).id,
    );
  }
  for (const other of others) await service.reportEntry(lee, { id: other, resultado: 'util' });
  await assert.rejects(service.reportEntry(lee, { id, resultado: 'util' }), { code: 'TOO_MANY_REPORTS' });
  clock = new Date(2026, 11, 3, 15, 1);
  assert.equal((await service.reportEntry(lee, { id, resultado: 'util' })).en_cola, false, 'útil: no va a la cola');
});
