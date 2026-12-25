import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { CONFIG_KEYS, checklistOf, verificationDefaults } from '../src/config.ts';
import { addDays } from '../src/knowledge/freshness.ts';
import type { KbError } from '../src/service/errors.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { UsageStore } from '../src/usage/usage.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';

/** SC-2026-062: the queue by priority, the review by the criticality of the project, and the checklist of a verdict. */

const TODAY = '2027-06-01';
const noonOf = (day: string) => new Date(`${day}T12:00:00`);
let clock = noonOf(TODAY);
let fx: Fixture;
let service: KnowledgeService;
const dev = actor('dev1', 'contribuidor');
const reviewer = actor('rev1', 'revisor');
const reader = actor('ana', 'lector');
const ids: Record<string, string> = {};
let moduleId = '';

const FIX_LIST = ['Se reprodujo o se leyó el síntoma', 'Los commits están en la rama', 'Hay una prueba que lo cubre', 'Dice la causa raíz'];

async function knowledge(titulo: string): Promise<string> {
  return (await service.create(dev, { project: 'ERP', tipo: 'conocimiento', titulo, secciones: { Descripción: `${titulo}: lo que se aprendió en la tarea.` } }))
    .id;
}

async function fix(titulo: string, severidad: string): Promise<string> {
  return (await service.create(dev, { project: 'ERP', tipo: 'fix', titulo, afecta: [moduleId], estado: 'en-analisis', campos: { severidad } })).id;
}

async function setCard(field: string, value: unknown) {
  const card = await service.get(ADMIN, { id: 'PRY-ERP' });
  await service.update(ADMIN, { id: 'PRY-ERP', expected_version: card.version, operaciones: [{ op: 'set_field', campo: field, valor: value } as never] });
}

const NOTE = 'Comprobado contra el código y el extracto del banco.';

async function verdict(
  id: string,
  veredicto: 'verificado' | 'devuelta',
  control?: Array<{ punto: string; respuesta: 'si' | 'no' | 'no_aplica' }>,
  nota = NOTE,
) {
  const { version } = await service.get(reviewer, { id });
  return service.update(reviewer, {
    id,
    expected_version: version,
    operaciones: [{ op: 'set_verdict', veredicto, nota, ...(control ? { control } : {}) }],
  });
}

const allYes = (list: readonly string[]) => list.map((punto) => ({ punto, respuesta: 'si' as const }));

async function queue(orden?: 'antiguedad') {
  return (await service.verificationQueue(reviewer, { clase: 'conocimiento', limit: 200, ...(orden ? { orden } : {}) })).results;
}

before(async () => {
  fx = await createFixture();
  // The fixture verifies without checklists: these tests use the ones of the defaults.
  fx.config.verificacion.listas = verificationDefaults().listas;
  service = await openService(fx, { now: () => clock });
  moduleId = (await service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Bancos', campos: { codigo_modulo: 'BAN' } })).id;
  clock = noonOf(addDays(TODAY, -120)!);
  ids['old'] = await knowledge('Lo que espera desde hace meses');
  clock = noonOf(addDays(TODAY, -5)!);
  ids['e1'] = await knowledge('Antigua sin lecturas');
  clock = noonOf(TODAY);
  ids['a'] = await knowledge('Poco leída');
  ids['b'] = await knowledge('Muy leída');
  ids['c'] = await knowledge('Reportada');
  ids['e2'] = await knowledge('Nueva sin lecturas');
  ids['f1'] = await fix('Depósito duplicado en el cierre', 'critica');
  ids['f2'] = await fix('Etiqueta mal alineada', 'baja');
  for (let read = 0; read < 3; read += 1) await service.get(reader, { id: ids['b']! });
  await service.reportEntry(reader, { id: ids['c']!, resultado: 'incorrecta', nota: 'El valor del corte no es el que dice la entrada.' });
});

after(async () => {
  await fx.cleanup();
});

test('la más leída va primero, un fix crítico pasa adelante de uno bajo, lo reportado sube, a igual puntaje la más antigua, y cada fila dice por qué (SC-2026-062, criterio 1)', async () => {
  const rows = await queue();
  const at = (id: string) => rows.findIndex((row) => row.id === id);
  const row = (id: string) => rows.find((one) => one.id === id);
  assert.ok(at(ids['b']!) < at(ids['a']!), 'del mismo día, la más leída primero');
  assert.ok(at(ids['f1']!) < at(ids['f2']!), 'el fix crítico antes que el bajo');
  assert.ok(at(ids['c']!) < at(ids['b']!), 'un reporte abierto pesa más que tres lecturas');
  assert.ok(at(ids['f1']!) < at(ids['e1']!), 'no va por fecha: el fix crítico de hoy antes que la de hace 5 días');
  assert.deepEqual(row(ids['b']!)?.motivo, ['3 lecturas']);
  assert.deepEqual(row(ids['f1']!)?.motivo, ['crítica']);
  assert.deepEqual(row(ids['c']!)?.motivo, ['1 reporte abierto']);
  assert.deepEqual(row(ids['e1']!)?.motivo, ['5 días en espera']);
  const weights = fx.config.verificacion.pesos;
  assert.equal(row(ids['b']!)?.prioridad, 3 * weights.lecturas + weights.criticidad, 'tres lecturas y un proyecto sin criticidad');
  assert.equal(row(ids['f1']!)?.prioridad, 3 * weights.severidad + weights.criticidad);
  assert.ok(
    rows.every((one) => typeof one.prioridad === 'number' && Array.isArray(one.motivo)),
    'cada fila trae su puntaje y su motivo',
  );
  // The same score, the oldest first: without the weight of the days, the two without reads tie.
  const days = weights.dia;
  weights.dia = 0;
  try {
    const tied = await queue();
    const index = (id: string) => tied.findIndex((one) => one.id === id);
    assert.equal(tied.find((one) => one.id === ids['e1'])?.prioridad, tied.find((one) => one.id === ids['e2'])?.prioridad);
    assert.ok(index(ids['e1']!) < index(ids['e2']!), 'a igual puntaje, la más antigua primero');
  } finally {
    weights.dia = days;
  }
  // «Más antiguas primero»: the order of before.
  const oldest = await queue('antiguedad');
  assert.deepEqual(
    oldest.slice(0, 2).map((one) => one.id),
    [ids['old'], ids['e1']],
  );
});

test('una entrada que espera mucho termina arriba aunque nadie la lea (SC-2026-062, criterio 2)', async () => {
  const [first] = await queue();
  assert.equal(first?.id, ids['old']);
  assert.ok(first?.motivo?.includes('120 días en espera'), JSON.stringify(first));
});

test('con el proyecto en criticidad alta, la revisión vence a los 90 días y no a los 89; sin criticidad, a los 180 (SC-2026-062, criterio 3)', async () => {
  const id = await knowledge('El banco corta a las 18 horas');
  await verdict(id, 'verificado', allYes(fx.config.verificacion.listas.conocimiento));
  await setCard('criticidad', 'alta');
  try {
    assert.equal((await service.get(reviewer, { id })).revisar_en, addDays(TODAY, 90));
    clock = noonOf(addDays(TODAY, 89)!);
    assert.equal(
      (await service.reviewQueue(reviewer, { limit: 50 })).results.some((row) => row.id === id),
      false,
      'a los 89 días, todavía no',
    );
    clock = noonOf(addDays(TODAY, 90)!);
    assert.equal(
      (await service.reviewQueue(reviewer, { limit: 50 })).results.some((row) => row.id === id),
      true,
      'a los 90',
    );
  } finally {
    clock = noonOf(TODAY);
    await setCard('criticidad', null);
  }
  assert.equal((await service.get(reviewer, { id })).revisar_en, addDays(TODAY, 180), 'sin criticidad, como antes');
  // Changing the days moves the date, which is never stored.
  const kept = fx.config.verificacion.revisionDias.sinCriticidad;
  fx.config.verificacion.revisionDias.sinCriticidad = 200;
  try {
    assert.equal((await service.get(reviewer, { id })).revisar_en, addDays(TODAY, 200));
  } finally {
    fx.config.verificacion.revisionDias.sinCriticidad = kept;
  }
});

test('verificar un fix pide su lista de control: sin ella o con un «No» se rechaza, y las respuestas quedan en la nota y en el historial (SC-2026-062, criterio 4)', async () => {
  const id = ids['f2']!;
  assert.deepEqual((await service.get(reviewer, { id })).lista_control, FIX_LIST, 'el revisor ve la lista de su tipo');
  assert.equal((await service.get(dev, { id })).lista_control, undefined, 'quien no verifica, no');
  await assert.rejects(verdict(id, 'verificado'), (error: KbError) => error.code === 'INVALID_ARGUMENT' && /lista de control/.test(error.message));
  await assert.rejects(
    verdict(
      id,
      'verificado',
      FIX_LIST.map((punto, index) => ({ punto, respuesta: index === 2 ? 'no' : 'si' })),
    ),
    (error: KbError) => error.code === 'INVALID_ARGUMENT' && /«Hay una prueba que lo cubre» tiene «No».*devuélvala/.test(error.message),
  );
  await assert.rejects(
    verdict(id, 'verificado', [...allYes(FIX_LIST), { punto: 'Otro punto', respuesta: 'si' }]),
    (error: KbError) => error.code === 'INVALID_ARGUMENT' && /no está en la lista de control/.test(error.message),
  );
  await verdict(
    id,
    'verificado',
    FIX_LIST.map((punto, index) => ({ punto, respuesta: index === 2 ? 'no_aplica' : 'si' })),
  );
  const note = String((await service.get(ADMIN, { id })).frontmatter['nota_verificacion']);
  assert.ok(
    note.endsWith(
      'Lista de control: Se reprodujo o se leyó el síntoma: Sí; Los commits están en la rama: Sí; Hay una prueba que lo cubre: No aplica; Dice la causa raíz: Sí.',
    ),
    note,
  );
  const { eventos } = await service.entryTimeline(reviewer, id);
  assert.ok(
    eventos.some((event) => event.tipo === 'veredicto' && event.nota?.includes('Lista de control')),
    'y en el historial',
  );
  // Returned: the note of before is enough.
  // A note that, with the list, goes past 2000 characters: shorten the note.
  await assert.rejects(
    verdict(ids['f1']!, 'verificado', allYes(FIX_LIST), 'x'.repeat(1990)),
    (error: KbError) => error.code === 'INVALID_ARGUMENT' && /acorte la nota/.test(error.message),
  );
  await verdict(ids['f1']!, 'devuelta');
  assert.equal((await service.get(ADMIN, { id: ids['f1']! })).frontmatter['nota_verificacion'], NOTE, 'sin lista, la nota sola');
  assert.equal((await service.get(ADMIN, { id: ids['f1']! })).frontmatter['verificacion'], 'devuelta');
});

test('las listas, los plazos y los pesos se cambian desde Sistema → Servidor y se aplican sin reiniciar (SC-2026-062, criterio 5)', async () => {
  const keys = new Map(CONFIG_KEYS.map((key) => [key.key, key]));
  const ours = [
    ...['alta', 'media', 'baja', 'sinCriticidad'].map((one) => `verificacion.revisionDias.${one}`),
    ...['lecturas', 'reporte', 'severidad', 'criticidad', 'dia'].map((one) => `verificacion.pesos.${one}`),
    ...['fix', 'funcionalidad', 'opcionNueva', 'conocimiento', 'decision', 'arquitectura'].map((one) => `verificacion.listas.${one}`),
  ];
  for (const key of ours) assert.equal(keys.get(key)?.applies, 'caliente', `${key} se aplica al guardar`);
  assert.equal(keys.get('verificacion.listas.fix')?.kind, 'lista');
  // The type opcion-nueva has its list under opcionNueva.
  assert.deepEqual(checklistOf(fx.config, 'opcion-nueva'), fx.config.verificacion.listas.opcionNueva);
  assert.ok(checklistOf(fx.config, 'opcion-nueva').length > 0);
  assert.deepEqual(checklistOf(fx.config, 'modulo'), [], 'el catálogo se acepta por grupo, sin lista');
  // A weight changed while running moves the score.
  const weights = fx.config.verificacion.pesos;
  const before = (await queue()).find((row) => row.id === ids['b'])?.prioridad ?? 0;
  const kept = weights.lecturas;
  weights.lecturas = kept + 3;
  try {
    assert.equal((await queue()).find((row) => row.id === ids['b'])?.prioridad, before + 9);
  } finally {
    weights.lecturas = kept;
  }
  // A list changed while running is the one asked.
  const lists = fx.config.verificacion.listas;
  const list = lists.conocimiento;
  lists.conocimiento = ['Uno solo'];
  try {
    await verdict(ids['e2']!, 'verificado', [{ punto: 'Uno solo', respuesta: 'si' }]);
    assert.equal((await service.get(ADMIN, { id: ids['e2']! })).frontmatter['verificacion'], 'verificado');
  } finally {
    lists.conocimiento = list;
  }
  // An empty list asks nothing.
  lists.conocimiento = [];
  try {
    await verdict(ids['e1']!, 'verificado');
  } finally {
    lists.conocimiento = list;
  }
});

test('las lecturas por día: cuentan las de los últimos 30 días y las más viejas se descartan (SC-2026-062)', async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'kb-lecturas-'));
  try {
    const store = new UsageStore(dir);
    for (const day of ['2027-01-16', '2027-01-17', '2027-02-15']) await store.note('ana', 'lecturas', noonOf(day), day, 'CON-ERP-1');
    assert.equal((await store.recentReads('2027-02-15')).get('CON-ERP-1'), 2, 'el 17 de enero es el día 30; el 16, no');
    assert.equal((await store.recentReads('2027-03-20')).get('CON-ERP-1'), undefined, 'un mes sin lecturas, nada');
    assert.equal((await store.readsOf('CON-ERP-1'))?.lecturas, 3, 'el total sigue');
    assert.deepEqual(Object.keys((await store.readsOf('CON-ERP-1'))?.por_dia ?? {}), ['2027-01-17', '2027-02-15'], 'lo viejo no se guarda');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
