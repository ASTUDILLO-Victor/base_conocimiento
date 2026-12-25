import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { KbError } from '../src/service/errors.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';

/** SC-2026-061: the route of induction of a project. */

let fx: Fixture;
let service: KnowledgeService;
const dev = actor('dev1', 'contribuidor');
const reviewer = actor('rev1', 'revisor');
const ids: Record<string, string> = {};

async function make(project: string, tipo: 'arquitectura' | 'decision' | 'conocimiento', titulo: string, estado?: string) {
  const sections: Record<string, Record<string, string>> = {
    arquitectura: { Descripción: `${titulo}: cómo se arma el sistema.` },
    decision: { Contexto: `${titulo}: el porqué.`, Decisión: 'Se usa así.' },
    conocimiento: { Descripción: `${titulo}: lo que se aprendió.` },
  };
  return (await service.create(tipo === 'conocimiento' ? dev : ADMIN, { project, tipo, titulo, secciones: sections[tipo]!, ...(estado ? { estado } : {}) })).id;
}

before(async () => {
  fx = await createFixture();
  service = await openService(fx);
  await service.createProject(ADMIN, {
    codigo: 'CRM',
    nombre: 'crm',
    slug: 'crm',
    descripcion: 'El CRM de la empresa para seguimiento comercial',
    tecnologias: ['Node'],
    repositorios: ['https://gitlab.viamatica.com/murano1/crm.git'],
  });
  ids['arq'] = await make('ERP', 'arquitectura', 'Arquitectura del ERP en capas');
  ids['dec'] = await make('ERP', 'decision', 'Se usa Zend para los formularios', 'aceptada');
  ids['old'] = await make('ERP', 'decision', 'Se usaba otra librería de reportes', 'reemplazada');
  ids['proposed'] = await make('ERP', 'decision', 'Pasar los reportes a otra base', 'propuesta');
  ids['unverified'] = await make('ERP', 'conocimiento', 'Los pagos parciales se agrupan por día');
  ids['k1'] = await make('ERP', 'conocimiento', 'El cierre bloquea los asientos del mes');
  ids['k2'] = await make('ERP', 'conocimiento', 'Las facturas anuladas no se reabren');
  ids['crm'] = await make('CRM', 'conocimiento', 'El CRM manda los leads a ventas');
  for (const id of [ids['k1']!, ids['k2']!]) {
    const { version } = await service.get(reviewer, { id });
    await service.update(reviewer, {
      id,
      expected_version: version,
      operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Comprobado en el sistema contable.' }],
    });
  }
  // k2 is the most read.
  for (let read = 0; read < 3; read += 1) await service.get(actor('ana', 'lector'), { id: ids['k2']! });
  // The most read of all, but nobody verified it: never suggested.
  for (let read = 0; read < 5; read += 1) await service.get(actor('ana', 'lector'), { id: ids['unverified']! });
  await service.get(actor('ana', 'lector'), { id: ids['k1']! });
});

after(async () => {
  await fx.cleanup();
});

test('la ficha acepta hasta 15 elementos en orden y rechaza un ID inexistente, uno de otro proyecto y más de 15, con su motivo (SC-2026-061, criterio 1)', async () => {
  await service.setRoute(reviewer, 'ERP', [
    { entrada: ids['arq']!, por_que: 'Para entender las capas' },
    { entrada: ids['dec']! },
    { entrada: ids['k1']!, por_que: 'Lo que más se pregunta del cierre' },
  ]);
  const card = await service.get(ADMIN, { id: 'PRY-ERP' });
  assert.deepEqual(card.frontmatter['ruta_induccion'], [
    { entrada: `[[${ids['arq']}]]`, por_que: 'Para entender las capas' },
    { entrada: `[[${ids['dec']}]]` },
    { entrada: `[[${ids['k1']}]]`, por_que: 'Lo que más se pregunta del cierre' },
  ]);
  const refused = async (items: Array<{ entrada: string; por_que?: string }>, pattern: RegExp) =>
    assert.rejects(service.setRoute(reviewer, 'ERP', items), (error: KbError) => error.code === 'INVALID_ARGUMENT' && pattern.test(error.message));
  await refused([{ entrada: 'CON-ERP-20270101-ZZZZ' }], /CON-ERP-20270101-ZZZZ no existe/);
  await refused([{ entrada: ids['crm']! }], /es de otro proyecto \(CRM\)/);
  await refused(
    Array.from({ length: 16 }, () => ({ entrada: ids['arq']! })),
    /hasta 15 elementos/,
  );
  await refused([{ entrada: ids['arq']!, por_que: 'x'.repeat(161) }], /pasa de 160/);
  await refused([{ entrada: 'PRY-ERP' }], /es proyecto/);
  await refused([{ entrada: ids['arq']! }, { entrada: ids['arq']! }], /está repetida/);
  await assert.rejects(
    service.setRoute(dev, 'ERP', [{ entrada: ids['arq']! }]),
    (error: KbError) => error.code === 'FORBIDDEN',
    'un contribuidor no la cambia',
  );
});

test('la sugerencia trae la arquitectura, las decisiones vigentes y las más leídas del proyecto, y no escribe nada (SC-2026-061, criterio 2)', async () => {
  const head = await fx.git.head();
  const { sugerencia } = await service.suggestRoute(reviewer, 'ERP');
  assert.deepEqual(
    sugerencia.map((item) => item.entrada),
    [ids['arq'], ids['dec'], ids['k2'], ids['k1']],
    'la arquitectura, la decisión vigente (no la reemplazada) y las verificadas por lecturas',
  );
  assert.ok(sugerencia.every((item) => item.por_que.length > 0));
  assert.equal(await fx.git.head(), head, 'no escribe nada');
});

test('get_project devuelve la ruta primero, con el título y el estado de cada elemento (SC-2026-061, criterio 3)', async () => {
  const project = await service.project(dev, { project: 'ERP' });
  assert.equal(Object.keys(project)[0], 'ruta_induccion');
  assert.deepEqual(
    project.ruta_induccion.map((item) => [item.entrada, (item as { titulo?: string }).titulo, item.estado, item.vigente]),
    [
      [ids['arq'], 'Arquitectura del ERP en capas', 'vigente', true],
      [ids['dec'], 'Se usa Zend para los formularios', 'vigente', true],
      [ids['k1'], 'El cierre bloquea los asientos del mes', 'vigente', true],
    ],
  );
});

test('archivar una entrada de la ruta la marca «ya no vigente» y la hace aparecer en Salud (SC-2026-061, criterio 4)', async () => {
  const { version } = await service.get(dev, { id: ids['k1']! });
  const proposal = await service.propose(dev, { id: ids['k1']!, tipo_cambio: 'archivar', expected_version: version, motivo: 'Ya no se usa ese cierre.' });
  await service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'Revisado: corresponde.' });
  const item = (await service.project(dev, { project: 'ERP' })).ruta_induccion.find((one) => one.entrada === ids['k1']);
  assert.deepEqual([item?.vigente, item?.aviso], [false, 'ya no vigente']);
  const report = await service.auditVault(ADMIN);
  assert.deepEqual(report.ruta_con_elementos_no_vigentes, [{ proyecto: 'ERP', elementos: [ids['k1']] }]);
});

test('un lector ve en Mi cuenta la ruta de sus proyectos, y solo la de esos (SC-2026-061, criterio 5)', async () => {
  await service.setRoute(ADMIN, 'CRM', [{ entrada: ids['crm']!, por_que: 'Cómo llegan los leads' }]);
  const erpReader = await service.myRoutes(actor('ana', 'lector', ['ERP']));
  assert.deepEqual(
    erpReader.rutas.map((route) => route.proyecto),
    ['ERP'],
  );
  const both = await service.myRoutes(actor('beto', 'lector'));
  assert.deepEqual(
    both.rutas.map((route) => route.proyecto),
    ['CRM', 'ERP'],
  );
  assert.equal(both.rutas.find((route) => route.proyecto === 'CRM')?.ruta[0]?.por_que, 'Cómo llegan los leads');
  // An empty list takes the route out of the card.
  await service.setRoute(ADMIN, 'CRM', []);
  assert.deepEqual(
    (await service.myRoutes(actor('beto', 'lector'))).rutas.map((route) => route.proyecto),
    ['ERP'],
    'un proyecto sin ruta no aparece',
  );
  assert.equal((await service.get(ADMIN, { id: 'PRY-CRM' })).frontmatter['ruta_induccion'], undefined);
  // A replaced decision in a route no longer counts.
  await service.setRoute(ADMIN, 'ERP', [{ entrada: ids['old']! }]);
  assert.equal((await service.myRoutes(actor('ana', 'lector', ['ERP']))).rutas[0]?.ruta[0]?.vigente, false);
});
