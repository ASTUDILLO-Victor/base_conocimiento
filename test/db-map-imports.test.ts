import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';
import { sampleModel, sampleTables } from './schema-models.ts';

/** SC-2026-067: the entries a change of the map touches, the day of each import, the map that ages and the mark. */

const noonOf = (day: string) => new Date(`${day}T12:00:00`);
let clock = noonOf('2027-01-10');
let fx: Fixture;
let service: KnowledgeService;
const dev = actor('dev1', 'contribuidor');
const reviewer = actor('rev1', 'revisor');
const ids: Record<string, string> = {};

/** The sample model with a new column in `empresas`. */
function changedModel() {
  const tables = sampleTables().map((table) =>
    table.nombre === 'empresas'
      ? { ...table, columnas: [...table.columnas, { nombre: 'ruc', tipo: 'varchar(13)', nulo: true }] }
      : // A table no entry names changes too: it is not listed among the affected.
        table.nombre === 'con_asientos'
        ? { ...table, columnas: [...table.columnas, { nombre: 'observacion', tipo: 'varchar(100)', nulo: true }] }
        : table,
  );
  return sampleModel(tables, '2027-02-01T15:00:00.000Z');
}

async function link(id: string, table: string) {
  const { version } = await service.get(dev, { id });
  await service.update(dev, { id, expected_version: version, operaciones: [{ op: 'add_relation', campo: 'tablas', destino_id: table }] });
}

async function verify(id: string) {
  const { version } = await service.get(reviewer, { id });
  await service.update(reviewer, {
    id,
    expected_version: version,
    operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Comprobado contra el esquema de la base.' }],
  });
}

before(async () => {
  fx = await createFixture();
  service = await openService(fx, { now: () => clock });
  await service.importSchema(ADMIN, { project: 'ERP', model: sampleModel(undefined, '2027-01-10T15:00:00.000Z') });
  ids['empresas'] = (
    await service.create(dev, {
      project: 'ERP',
      tipo: 'conocimiento',
      titulo: 'La empresa se identifica por su RUC',
      secciones: { Descripción: 'Cada empresa lleva su número de RUC.' },
    })
  ).id;
  ids['cuentas'] = (
    await service.create(dev, {
      project: 'ERP',
      tipo: 'conocimiento',
      titulo: 'Las cuentas tienen una cuenta padre',
      secciones: { Descripción: 'Una cuenta contable cuelga de su padre.' },
    })
  ).id;
  await link(ids['empresas']!, 'TBL-ERP-EMPRESAS');
  await link(ids['cuentas']!, 'TBL-ERP-CON_CUENTAS');
  await verify(ids['empresas']!);
  // An entry that only mentions the table in its text, without naming it in `tablas`.
  ids['mencion'] = (
    await service.create(dev, {
      project: 'ERP',
      tipo: 'conocimiento',
      titulo: 'El proceso anual del grupo corre en enero',
      secciones: { Descripción: 'El proceso de enero recalcula los saldos y toca [[TBL-ERP-EMPRESAS]] al final.' },
    })
  ).id;
});

after(async () => {
  await fx.cleanup();
});

test('simular la importación de un mapa con una tabla cambiada lista las entradas que la nombran, y no las que nombran otras tablas (SC-2026-067, criterio 1)', async () => {
  const preview = await service.importSchema(ADMIN, { project: 'ERP', model: changedModel(), dryRun: true });
  assert.deepEqual(preview.cambiadas, ['TBL-ERP-CON_ASIENTOS', 'TBL-ERP-EMPRESAS']);
  assert.deepEqual(
    preview.afectadas.map((item) => [item.tabla, item.cambio, item.columnas, item.entradas.map((entry) => entry.id)]),
    [['TBL-ERP-EMPRESAS', 'cambiada', { agregadas: ['ruc'], cambiadas: [], quitadas: [] }, [ids['empresas']]]],
  );
  assert.equal(preview.afectadas[0]?.entradas[0]?.confianza, 'verificada');
});

test('importar sin cambios actualiza importado_en y no generado_en (SC-2026-067, criterio 2)', async () => {
  const before = await service.databaseSummary(reviewer, { project: 'ERP' });
  assert.deepEqual([before.importado_en, before.generado_en], ['2027-01-10', '2027-01-10']);
  clock = noonOf('2027-01-20');
  const same = await service.importSchema(ADMIN, { project: 'ERP', model: sampleModel(undefined, '2027-01-20T15:00:00.000Z') });
  assert.equal(same.commit, undefined, 'nada cambió');
  const after = await service.databaseSummary(reviewer, { project: 'ERP' });
  assert.deepEqual([after.importado_en, after.generado_en], ['2027-01-20', '2027-01-10']);
});

test('un proyecto con el mapa importado hace más de 90 días aparece en Salud; al importarlo, sale (SC-2026-067, criterio 3)', async () => {
  clock = noonOf('2027-04-20');
  const stale = (await service.auditVault(ADMIN)).mapa_viejo;
  assert.deepEqual(stale, [], 'a los 90 días, todavía no');
  clock = noonOf('2027-04-21');
  assert.deepEqual((await service.auditVault(ADMIN)).mapa_viejo, [{ proyecto: 'ERP', importado_en: '2027-01-20', dias: 91 }]);
  assert.equal((await service.vaultStatus(ADMIN)).mapas_viejos, 1, 'Inicio lo cuenta');
  await service.importSchema(ADMIN, { project: 'ERP', model: sampleModel(undefined, '2027-04-21T15:00:00.000Z') });
  assert.deepEqual((await service.auditVault(ADMIN)).mapa_viejo, []);
});

test('una entrada que nombra una tabla cambiada muestra la marca durante 30 días y aparece en la cola (SC-2026-067, criterio 4)', async () => {
  clock = noonOf('2027-05-01');
  await service.importSchema(ADMIN, { project: 'ERP', model: changedModel() });
  const marked = await service.get(reviewer, { id: ids['empresas']! });
  assert.deepEqual(marked.tabla_cambiada, { tabla: 'TBL-ERP-EMPRESAS', fecha: '2027-05-01' });
  assert.equal((await service.get(reviewer, { id: ids['cuentas']! })).tabla_cambiada, undefined, 'otra tabla, sin marca');
  assert.equal((await service.get(reviewer, { id: ids['mencion']! })).tabla_cambiada, undefined, 'nombrarla en el texto no es nombrarla en tablas');
  const queue = await service.verificationQueue(reviewer, { clase: 'conocimiento', limit: 50 });
  const row = queue.results.find((one) => one.id === ids['empresas']);
  assert.deepEqual(row?.tabla_cambiada, { tabla: 'TBL-ERP-EMPRESAS', fecha: '2027-05-01' }, 'verificada, vuelve a la cola con la marca');
  const mention = queue.results.find((one) => one.id === ids['mencion']);
  assert.ok(mention, 'pendiente, está en la cola');
  assert.equal(mention.tabla_cambiada, undefined, 'pero sin la marca: no la nombra en tablas');
  clock = noonOf('2027-05-30');
  assert.ok((await service.get(reviewer, { id: ids['empresas']! })).tabla_cambiada, 'el día 29, sigue');
  clock = noonOf('2027-05-31');
  assert.equal((await service.get(reviewer, { id: ids['empresas']! })).tabla_cambiada, undefined, 'a los 30 días, se va');
  // A newer verdict takes it away before.
  clock = noonOf('2027-05-02');
  await verify(ids['empresas']!);
  assert.equal((await service.get(reviewer, { id: ids['empresas']! })).tabla_cambiada, undefined, 'un veredicto nuevo la saca');
  assert.equal(
    (await service.verificationQueue(reviewer, { clase: 'conocimiento', limit: 50 })).results.some((one) => one.id === ids['empresas']),
    false,
  );
});
