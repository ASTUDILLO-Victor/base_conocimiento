import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { readerMayTake } from '../src/http/auth.ts';
import { linkTarget } from '../src/knowledge/note.ts';
import type { KbError } from '../src/service/errors.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';

/** SC-2026-066: the saved views of Entradas and the changes in batch. */

let fx: Fixture;
const dev = actor('dev1', 'contribuidor');
const r1 = actor('rev1', 'revisor');
const r2 = actor('rev2', 'revisor');
const ids: string[] = [];
let from = '';
let to = '';
const moduleOf = async (id: string) => linkTarget((await fx.service.get(ADMIN, { id })).frontmatter['modulo']);

before(async () => {
  fx = await createFixture();
  await fx.users.create({ user: 'ana', name: 'Ana Pérez', email: 'ana@test.local', role: 'contribuidor', projects: ['ERP'], validDays: 30 });
  // A script, not a person: it is never an owner.
  await fx.users.create({ user: 'robot', name: 'Robot', email: 'robot@test.local', role: 'contribuidor', projects: ['ERP'], validDays: 30, service: true });
  from = (await fx.service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Cobros', campos: { codigo_modulo: 'COB' } })).id;
  to = (await fx.service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Bancos', campos: { codigo_modulo: 'BAN' } })).id;
  for (const [titulo, text] of [
    ['El cobro se registra al día siguiente', 'El cobro con tarjeta se registra al día siguiente.'],
    ['Las notas de crédito restan del saldo', 'Una nota de crédito resta del saldo del cliente.'],
    ['El cheque rechazado vuelve a la cartera', 'Un cheque rechazado vuelve a la cartera con su multa.'],
  ]) {
    ids.push((await fx.service.create(dev, { project: 'ERP', tipo: 'conocimiento', titulo: titulo!, secciones: { Descripción: text! }, modulo: from })).id);
  }
});

after(async () => {
  await fx.cleanup();
});

test('una vista guardada vuelve con los mismos filtros en otra sesión; la de otra persona no se ve si no está publicada (SC-2026-066, criterio 1)', async () => {
  const filtros = { proyecto: 'ERP', tipo: 'fix', verificacion: 'pendiente', orden: 'antiguos' };
  const mine = await fx.service.createView(r1, { nombre: 'Fixes pendientes de ERP', filtros: { ...filtros, autor: '' } });
  assert.deepEqual(mine.filtros, filtros, 'sin los filtros vacíos');
  const again = await openService(fx);
  const listed = (await again.listViews(r1)).vistas.find((view) => view.id === mine.id);
  assert.deepEqual(listed?.filtros, filtros, 'la misma vista en otra sesión del servidor');
  assert.equal(listed?.propia, true);
  assert.equal(
    (await fx.service.listViews(r2)).vistas.some((view) => view.id === mine.id),
    false,
    'la de otra persona no se ve',
  );
  await assert.rejects(
    fx.service.createView(r1, { nombre: 'Del equipo', filtros, publica: true }),
    (error: KbError) => error.code === 'FORBIDDEN',
    'solo un administrador publica',
  );
  const team = await fx.service.createView(ADMIN, { nombre: 'Pendientes de ERP', filtros: { proyecto: 'ERP', verificacion: 'pendiente' }, publica: true });
  assert.ok(
    (await fx.service.listViews(r2)).vistas.some((view) => view.id === team.id && view.publica),
    'la del equipo, sí',
  );
  await assert.rejects(fx.service.deleteView(r2, team.id), (error: KbError) => error.code === 'FORBIDDEN', 'la del equipo no la borra otro revisor');
  await assert.rejects(fx.service.updateView(r2, mine.id, { nombre: 'Otro' }), (error: KbError) => error.code === 'NOT_FOUND', 'ni la ve');
  const renamed = await fx.service.updateView(r1, mine.id, { nombre: 'Fixes viejos de ERP' });
  assert.equal(renamed.nombre, 'Fixes viejos de ERP');
  await fx.service.deleteView(r1, mine.id);
  assert.equal(
    (await fx.service.listViews(r1)).vistas.some((view) => view.id === mine.id),
    false,
  );
  await assert.rejects(fx.service.createView(r1, { nombre: 'Rara', filtros: { otra_cosa: 'x' } }), (error: KbError) => error.code === 'INVALID_ARGUMENT');
});

test('un lote de 3 entradas cambia el módulo de las tres en un solo commit; si una falla, no cambia ninguna y dice cuál y por qué (SC-2026-066, criterio 2)', async () => {
  const ghost = 'CON-ERP-20270101-ZZZZ';
  const head = await fx.git.head();
  const refused = await fx.service.batchUpdate(r1, { ids: [...ids, ghost], cambio: { modulo: to } });
  assert.equal(refused.aplicadas, 0);
  assert.deepEqual(
    refused.rechazadas.map((one) => one.id),
    [ghost],
  );
  assert.match(refused.rechazadas[0]?.motivo ?? '', /ZZZZ/);
  assert.equal(await fx.git.head(), head, 'no cambió ninguna');
  for (const id of ids) assert.equal(await moduleOf(id), from);
  const applied = await fx.service.batchUpdate(r1, { ids, cambio: { modulo: to } });
  assert.equal(applied.aplicadas, 3);
  assert.ok(applied.commit);
  const log = await fx.git.log({ limit: 5 });
  assert.equal(
    log.findIndex((commit) => commit.sha === head),
    1,
    'un solo commit para las tres',
  );
  for (const id of ids) assert.equal(await moduleOf(id), to);
  // Tags and the owner, on the same three.
  await fx.service.batchUpdate(r1, { ids, cambio: { tags_agregar: ['cobranza'], responsable: 'ana' } });
  const tagged = await fx.service.get(ADMIN, { id: ids[0]! });
  assert.deepEqual([tagged.frontmatter['tags'], tagged.frontmatter['responsable']], [['cobranza'], '[[USR-ana]]']);
  await fx.service.batchUpdate(r1, { ids, cambio: { tags_quitar: ['cobranza'] } });
  assert.deepEqual((await fx.service.get(ADMIN, { id: ids[0]! })).frontmatter['tags'], []);
  const wrongModule = await fx.service.batchUpdate(r1, { ids, cambio: { modulo: ids[0]! } });
  assert.equal(wrongModule.rechazadas.length, 3, 'una entrada no es un módulo');
  // A module of another project, a module itself, and an owner that is not a person: refused.
  await fx.service.createProject(ADMIN, {
    codigo: 'CRM',
    nombre: 'crm',
    slug: 'crm',
    descripcion: 'El CRM de la empresa para seguimiento comercial',
    tecnologias: ['Node'],
    repositorios: ['https://gitlab.viamatica.com/murano1/crm.git'],
  });
  const foreign = (await fx.service.create(ADMIN, { project: 'CRM', tipo: 'modulo', titulo: 'Leads', campos: { codigo_modulo: 'LEA' } })).id;
  const elsewhere = await fx.service.batchUpdate(r1, { ids, cambio: { modulo: foreign } });
  assert.match(elsewhere.rechazadas[0]?.motivo ?? '', /no es un módulo del proyecto ERP/);
  const moduleItself = await fx.service.batchUpdate(r1, { ids: [from], cambio: { modulo: to } });
  assert.match(moduleItself.rechazadas[0]?.motivo ?? '', /propuesta de mover/);
  const script = await fx.service.batchUpdate(r1, { ids, cambio: { responsable: 'robot' } });
  assert.match(script.rechazadas[0]?.motivo ?? '', /no es una persona activa/);
});

test('un cambio sensible en lote se rechaza con la sugerencia de proponerlo; simular no escribe nada (SC-2026-066, criterio 3)', async () => {
  const head = await fx.git.head();
  const archive = await fx.service.batchUpdate(r1, { ids, cambio: { estado: 'archivado' } });
  assert.equal(archive.aplicadas, 0);
  assert.deepEqual(
    archive.rechazadas.map((one) => one.sugerencia),
    ['proponer_archivar', 'proponer_archivar', 'proponer_archivar'],
  );
  const simulated = await fx.service.batchUpdate(r1, { ids, cambio: { modulo: from }, simular: true });
  assert.deepEqual([simulated.aplicadas, simulated.rechazadas.length, simulated.simulado, simulated.commit], [3, 0, true, undefined]);
  assert.equal(await fx.git.head(), head, 'simular no escribe');
  assert.equal(await moduleOf(ids[0]!), to);
});

test('un lector o contribuidor no llega a /entries/batch; más de 200 ids se rechaza (SC-2026-066, criterio 4)', async () => {
  await assert.rejects(fx.service.batchUpdate(dev, { ids, cambio: { modulo: from } }), (error: KbError) => error.code === 'FORBIDDEN');
  await assert.rejects(fx.service.batchUpdate(actor('lee', 'lector'), { ids, cambio: { modulo: from } }), (error: KbError) => error.code === 'FORBIDDEN');
  assert.equal(readerMayTake('POST', '/entries/batch'), false, 'el panel no lo deja pasar');
  const many = Array.from({ length: 201 }, (_, index) => `CON-ERP-20270101-${String(index).padStart(4, '0')}`);
  await assert.rejects(fx.service.batchUpdate(r1, { ids: many, cambio: { modulo: from } }), (error: KbError) => error.code === 'TOO_LARGE');
  await assert.rejects(fx.service.batchUpdate(r1, { ids, cambio: {} }), (error: KbError) => error.code === 'INVALID_ARGUMENT', 'sin nada que cambiar');
});
