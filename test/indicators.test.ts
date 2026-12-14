import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';

/** A creation alike to others of the test on purpose (SC-2026-035): it says why it is not the same. */
const OTHER_CASE = { distinta_porque: 'Otro caso de la prueba, distinto de los parecidos' };

/**
 * The indicators (SC-2026-034) against a vault whose numbers are known by hand: in the week of Monday
 * 2026-11-23, two people write 24 entries of knowledge; one reviewer gives 2 verdicts five minutes apart and
 * another 20 in a minute, three seconds apart.
 */

let fx: Fixture;
let service: KnowledgeService;
let clock = new Date(2026, 10, 25, 9, 0);
const WEEK = { desde: '2026-11-23', hasta: '2026-11-29' };

before(async () => {
  fx = await createFixture();
  service = await openService(fx, { now: () => clock });
  const ana = actor('ana', 'contribuidor');
  const beto = actor('beto', 'contribuidor');
  const created: Array<{ id: string; version: string }> = [];
  for (let index = 0; index < 23; index++) {
    created.push(
      await service.create(ana, { project: 'ERP', tipo: 'conocimiento', titulo: `Hallazgo número ${index + 1} de la caja`, allow_similar: OTHER_CASE }),
    );
  }
  created.push(await service.create(beto, { project: 'ERP', tipo: 'conocimiento', titulo: 'Las retenciones se cuadran a fin de mes' }));

  const verdict = (who: string, entry: { id: string; version: string }, veredicto: 'verificado' | 'devuelta' = 'verificado') =>
    service.update(actor(who, 'revisor'), {
      id: entry.id,
      expected_version: entry.version,
      operaciones: [{ op: 'set_verdict', veredicto, nota: 'Revisado contra el código y la base de pruebas.' }],
    });
  // Rita reads before she judges: five minutes between her two verdicts, one of them returned.
  clock = new Date(2026, 10, 26, 10, 0);
  await verdict('rita', created[0]!);
  clock = new Date(2026, 10, 26, 10, 5);
  await verdict('rita', created[1]!, 'devuelta');
  // Quique verifies twenty in a minute.
  for (let index = 2; index < 22; index++) {
    clock = new Date(2026, 10, 27, 16, 0, (index - 2) * 3);
    await verdict('quique', created[index]!);
  }
  clock = new Date(2026, 10, 30, 9, 0);
});

after(async () => {
  await fx.cleanup();
});

test('los números de adopción, curación y confianza coinciden con los contados a mano, y una ráfaga de 20 veredictos en un minuto se marca (SC-2026-034)', async () => {
  const data = await service.indicators(ADMIN, WEEK);
  assert.equal(data.semanas.length, 1);
  const week = data.semanas[0]!;
  assert.equal(week.semana, '2026-11-23');
  assert.deepEqual(week.adopcion, { escribieron: 2, leyeron: 0, entradas_conocimiento: 24 });
  assert.equal(week.curacion.veredictos, 22);
  assert.equal(week.curacion.devueltas, 1);
  assert.deepEqual(week.curacion.por_revisor, {
    rita: { veredictos: 2, segundos_entre_veredictos: 300 },
    quique: { veredictos: 20, segundos_entre_veredictos: 3 },
  });
  assert.equal(week.curacion.segundos_entre_veredictos, 151.5, 'la mediana de las de cada revisor');
  assert.equal(week.curacion.apurado, true, 'veinte en un minuto: nadie lee así');

  // As of today: 24 of knowledge, 21 verified (one was returned), none by its own author.
  assert.deepEqual(data.actual.confianza, {
    conocimiento: 24,
    verificadas: 21,
    porcentaje_verificado: 88,
    verificadas_por_su_autor: 0,
    resueltos_con_evidencia_comprobada: { comprobados: 0, resueltos: 0 },
  });
  assert.equal(data.actual.curacion.cola_conocimiento, 2, 'las dos que nadie miró; la devuelta espera a su autora');
  assert.deepEqual(data.actual.cobertura.tablas_con_descripcion, { descritas: 0, tablas: 0 }, 'sin mapa de la base de datos (SC-2026-030)');
  assert.deepEqual(data.actual.uso.mas_leidas, [], 'nadie leyó todavía');

  // A reviewer sees the totals, not who did what; the month's report is the administrator's.
  const reviewer = await service.indicators(actor('rita', 'revisor'), WEEK);
  assert.equal('por_revisor' in reviewer.semanas[0]!.curacion, false);
  assert.equal(reviewer.semanas[0]!.curacion.apurado, true);
  await assert.rejects(service.indicators(actor('ana', 'contribuidor'), WEEK), { code: 'FORBIDDEN' });
  await assert.rejects(service.monthReport(actor('rita', 'revisor'), '2026-11'), { code: 'FORBIDDEN' });
  const report = await service.monthReport(ADMIN, '2026-11');
  assert.deepEqual([report.mes, report.desde, report.hasta], ['2026-11', '2026-11-01', '2026-11-30']);
  assert.equal(report.semanas.find((one) => one.semana === '2026-11-23')?.curacion.veredictos, 22);
});

test('una semana tranquila no se marca: dos veredictos con cinco minutos entre uno y otro (SC-2026-034)', async () => {
  const data = await service.indicators(ADMIN, { ...WEEK, project: 'ERP' });
  const calm = data.semanas[0]?.curacion.por_revisor?.['rita'];
  assert.ok((calm?.segundos_entre_veredictos ?? 0) >= 30);
  await assert.rejects(service.indicators(ADMIN, { desde: '2026-11-30', hasta: '2026-11-23' }), { code: 'INVALID_ARGUMENT' });
});
