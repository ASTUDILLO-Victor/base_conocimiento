import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { SchemaTable } from '../src/schema-map/model.ts';
import { VaultRepository } from '../src/vault/repository.ts';
import { KnowledgeIndex } from '../src/vault/search-index.ts';
import { ADMIN, createFixture, type Fixture } from './helpers.ts';
import { sampleModel } from './schema-models.ts';

/**
 * The size of the map of Murano V3 (about 800 tables, ADR-024): one import, the index rebuilt from disk as the
 * server does when it starts, and a second import of the same structure. The numbers go to the test output.
 */

const TABLES = 800;
const PREFIXES = ['con', 'cxc', 'cxp', 'inv', 'nom', 'ban', 'fac', 'com', 'ven', 'seg', 'par', 'act', 'pre', 'tes', 'rrhh', 'imp', 'log', 'pos', 'crm', 'gen'];

function syntheticTables(): SchemaTable[] {
  return Array.from({ length: TABLES }, (_, index) => {
    const name = `${PREFIXES[index % PREFIXES.length]}_tabla_${String(index).padStart(3, '0')}`;
    const parents = [1, 7, 31]
      .filter((step) => index >= step)
      .map((step) => `${PREFIXES[(index - step) % PREFIXES.length]}_tabla_${String(index - step).padStart(3, '0')}`);
    return {
      nombre: name,
      clase: 'tabla',
      motor: 'InnoDB',
      comentario: `Tabla sintética número ${index} del mapa de carga`,
      columnas: [
        { nombre: 'id', tipo: 'int(10) unsigned', nulo: false, extra: 'auto_increment' },
        ...parents.map((_parent, position) => ({ nombre: `padre_${position}_id`, tipo: 'int(10) unsigned', nulo: true })),
        ...Array.from({ length: 12 }, (_none, column) => ({
          nombre: `campo_${column}`,
          tipo: column % 3 === 0 ? 'decimal(14,2)' : 'varchar(120)',
          nulo: column % 2 === 0,
          comentario: `Dato ${column} de ${name}`,
        })),
      ],
      claves_primarias: ['id'],
      indices: [{ nombre: 'idx_campo_0', unico: false, columnas: ['campo_0'] }],
      claves_foraneas: parents.map((parent, position) => ({
        nombre: `fk_${index}_${position}`,
        columnas: [`padre_${position}_id`],
        esquema_destino: 'maestra_empresa',
        tabla_destino: parent,
        columnas_destino: ['id'],
        al_borrar: 'RESTRICT',
        al_actualizar: 'RESTRICT',
      })),
    } satisfies SchemaTable;
  });
}

let fx: Fixture;

before(async () => {
  fx = await createFixture();
});

after(() => fx.cleanup());

test(`${TABLES} tablas se importan en un commit, el índice se rearma en menos de 3 s y la segunda importación no escribe`, async (t) => {
  const model = sampleModel(syntheticTables());
  let start = performance.now();
  const first = await fx.service.importSchema(ADMIN, { project: 'ERP', model });
  const importMs = performance.now() - start;
  assert.equal(first.nuevas.length, TABLES);
  assert.ok(first.commit);

  start = performance.now();
  const { entries, problems } = await new VaultRepository(fx.config.vaultDir).loadAll();
  const loadMs = performance.now() - start;
  assert.deepEqual(problems, []);
  const heapBefore = process.memoryUsage().heapUsed;
  const index = new KnowledgeIndex();
  start = performance.now();
  index.rebuild(entries);
  const rebuildMs = performance.now() - start;
  const heapMb = (process.memoryUsage().heapUsed - heapBefore) / 1024 / 1024;
  assert.ok(rebuildMs < 3000, `el índice tardó ${Math.round(rebuildMs)} ms en rearmarse`);
  assert.equal(index.list({ types: ['tabla'] }).length, TABLES);
  assert.deepEqual(index.query('campo_5 cxc_tabla_021', { types: ['tabla'] }).map((hit) => hit.entry.id)[0], 'TBL-ERP-CXC_TABLA_021');

  start = performance.now();
  const again = await fx.service.importSchema(ADMIN, { project: 'ERP', model: sampleModel(syntheticTables(), '2026-11-30T12:00:00.000Z') });
  const againMs = performance.now() - start;
  assert.equal(again.commit, undefined);
  assert.equal(again.sin_cambios, TABLES);
  assert.equal((await fx.service.project(ADMIN, { project: 'ERP' })).mapa_bd?.tablas, TABLES);

  t.diagnostic(
    `importar ${Math.round(importMs)} ms; leer el vault ${Math.round(loadMs)} ms (${entries.length} notas); rearmar el índice ${Math.round(rebuildMs)} ms, ~${heapMb.toFixed(1)} MB de heap; reimportar sin cambios ${Math.round(againMs)} ms`,
  );
});
