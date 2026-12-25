import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { CONFIG_KEYS, resolveConfig } from '../src/config.ts';
import type { KbError } from '../src/service/errors.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { createBackup } from '../src/backup/respaldo.ts';
import { REPORTS_DIR } from '../src/service/month-reports.ts';
import { USAGE_DIR, ZERO_RESULTS_FILE } from '../src/usage/usage.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';

/** SC-2026-059: what is missing, the goals and the monthly report saved by the server. */

let fx: Fixture;
let service: KnowledgeService;
// A Wednesday in May.
let clock = new Date(2027, 4, 12, 10, 0);
const reader = actor('ana', 'lector');
const reviewer = actor('rev1', 'revisor');

const search = (who: typeof reader, query: string, project?: string) => service.search(who, { query, limit: 20, ...(project ? { project } : {}) });

before(async () => {
  fx = await createFixture();
  service = await openService(fx, { now: () => clock });
  await fx.users.create({ user: 'jefa', name: 'Jefa', email: 'jefa@test.local', role: 'admin', projects: ['*'], validDays: 365 }, clock);
  await service.create(actor('dev1', 'contribuidor'), {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'Los cheques se concilian al día siguiente',
    secciones: { Descripción: 'Los cheques se concilian contra el extracto del día siguiente.' },
  });
});

after(async () => {
  await fx.cleanup();
});

test('una búsqueda sin resultado suma 1 a su día y proyecto; con resultados, de una cuenta de servicio o de la CLI, no; el archivo no guarda texto ni personas (SC-2026-059, criterio 1)', async () => {
  await search(reader, 'palabraqueninguna', 'ERP');
  await search(reader, 'otrapalabrarara');
  await search(reader, 'cheques', 'ERP');
  await search({ ...reader, service: true }, 'palabraqueninguna', 'ERP');
  await search({ ...reader, client: 'cli' }, 'palabraqueninguna', 'ERP');
  const text = await readFile(path.join(fx.config.configDir, USAGE_DIR, ZERO_RESULTS_FILE), 'utf8');
  const file = JSON.parse(text) as { dias: Array<{ dia: string; proyecto: string; cuantas: number }> };
  assert.deepEqual(
    file.dias.sort((a, b) => a.proyecto.localeCompare(b.proyecto)),
    [
      { dia: '2027-05-12', proyecto: 'ERP', cuantas: 1 },
      { dia: '2027-05-12', proyecto: 'sin-proyecto', cuantas: 1 },
    ],
  );
  for (const word of ['palabraqueninguna', 'otrapalabrarara', 'ana', 'cheques']) assert.equal(text.includes(word), false, `el archivo no guarda «${word}»`);
});

test('/indicators devuelve las búsquedas sin resultado por semana y por proyecto (SC-2026-059, criterio 2)', async () => {
  const measured = await service.indicators(ADMIN, {});
  assert.ok(measured.sin_resultado);
  assert.equal(measured.sin_resultado.semanas.at(-1)?.cuantas, 2, 'la semana de hoy');
  assert.deepEqual(
    measured.sin_resultado.por_proyecto.map((row) => [row.proyecto, row.cuantas]),
    [
      ['ERP', 1],
      ['sin-proyecto', 1],
    ],
  );
  // A reviewer of ERP alone sees ERP, never the searches without a project.
  const limited = await service.indicators(actor('rev-erp', 'revisor', ['ERP']), {});
  assert.deepEqual(
    limited.sin_resultado.por_proyecto.map((row) => row.proyecto),
    ['ERP'],
  );
});

test('con metas, cada una vuelve con su valor de hoy y si se cumple; sin metas, la respuesta no las trae; una clave desconocida se rechaza al guardar (SC-2026-059, criterio 3)', async () => {
  assert.equal('metas' in (await service.indicators(ADMIN, {})), false, 'sin metas, como antes');
  fx.config.metas = ['verificadas_pct >= 80', 'sin_resultado_semana <= 5', 'cola_dias_max <= 0'];
  try {
    const { metas } = await service.indicators(ADMIN, {});
    assert.deepEqual(
      metas?.map((goal) => [goal.clave, goal.comparacion, goal.valor, goal.actual, goal.cumple]),
      [
        ['verificadas_pct', '>=', 80, 0, false],
        ['sin_resultado_semana', '<=', 5, 2, true],
        ['cola_dias_max', '<=', 0, 0, true],
      ],
    );
  } finally {
    fx.config.metas = [];
  }
  const dir = fx.config.configDir;
  assert.throws(() => resolveConfig({ vaultDir: 'v', metas: ['otra_cosa >= 3'] }, dir), /meta/);
  assert.throws(() => resolveConfig({ vaultDir: 'v', metas: ['verificadas_pct > 3'] }, dir), /meta/);
  assert.throws(() => resolveConfig({ vaultDir: 'v', metas: Array(6).fill('verificadas_pct >= 80') }, dir));
  assert.deepEqual(resolveConfig({ vaultDir: 'v', metas: ['leyeron_semana >= 6'] }, dir).metas, ['leyeron_semana >= 6']);
  const keys = new Map(CONFIG_KEYS.map((key) => [key.key, key]));
  for (const key of ['metas', 'informeMensual.activo', 'informeMensual.hora']) assert.equal(keys.get(key)?.applies, 'caliente', key);
});

test('el día 1 a la hora configurada se guarda el informe del mes anterior una sola vez; reiniciar no lo repite y un servidor apagado ese día lo genera al arrancar; el aviso llega (SC-2026-059, criterio 4)', async () => {
  const file = (month: string) => path.join(fx.config.configDir, REPORTS_DIR, `${month}.json`);
  fx.config.informeMensual.activo = false;
  clock = new Date(2027, 5, 1, 9, 0);
  assert.equal(await service.tickMonthReport(), undefined, 'apagado, nada');
  fx.config.informeMensual.activo = true;
  clock = new Date(2027, 5, 1, 6, 59);
  assert.equal(await service.tickMonthReport(), undefined, 'antes de la hora, nada');
  clock = new Date(2027, 5, 1, 7, 0);
  assert.equal(await service.tickMonthReport(), '2027-05');
  const saved = JSON.parse(await readFile(file('2027-05'), 'utf8')) as { mes: string; desde: string; hasta: string };
  assert.deepEqual([saved.mes, saved.desde, saved.hasta], ['2027-05', '2027-05-01', '2027-05-31']);
  clock = new Date(2027, 5, 1, 7, 1);
  assert.equal(await service.tickMonthReport(), undefined, 'una sola vez');
  assert.equal(await (await openService(fx, { now: () => clock })).tickMonthReport(), undefined, 'reiniciar no lo repite');
  const inbox = await service.myNotices(actor('jefa', 'admin'));
  assert.ok(inbox.avisos.some((notice) => notice.tipo === 'informe_mensual' && notice.texto.includes('2027-05')));
  // Off on the first of July: on the 4th, it starts and makes June's.
  clock = new Date(2027, 6, 4, 8, 0);
  assert.equal(await (await openService(fx, { now: () => clock })).tickMonthReport(), '2027-06');
  assert.deepEqual(
    (await service.savedReports(ADMIN)).informes.map((report) => report.mes),
    ['2027-06', '2027-05'],
  );
  await assert.rejects(service.savedReports(reviewer), (error: KbError) => error.code === 'FORBIDDEN');
});

test('el informe guardado se abre con el contenido que tenía al generarse, aunque la base cambie (SC-2026-059, criterio 5)', async () => {
  const before = await service.savedReport(ADMIN, '2027-05');
  await service.create(actor('dev1', 'contribuidor'), {
    project: 'ERP',
    tipo: 'conocimiento',
    titulo: 'El cierre de mayo bloquea los asientos',
    secciones: { Descripción: 'Después del cierre de mayo, los asientos no se editan.' },
  });
  const after = await service.savedReport(ADMIN, '2027-05');
  assert.deepEqual(after, before, 'el mismo contenido');
  const now = await service.monthReport(ADMIN, '2027-05');
  assert.notEqual(
    now.actual.confianza.conocimiento,
    (after as { actual: { confianza: { conocimiento: number } } }).actual.confianza.conocimiento,
    'el de hoy ya cambió',
  );
  await assert.rejects(service.savedReport(ADMIN, '2027-01'), (error: KbError) => error.code === 'NOT_FOUND');
  await assert.rejects(service.savedReport(ADMIN, 'mayo'), (error: KbError) => error.code === 'INVALID_ARGUMENT');
});

test('los informes guardados y el contador de búsquedas sin resultado viajan en el respaldo (SC-2026-059)', async () => {
  const backup = await createBackup({
    config: fx.config,
    destination: path.join(fx.root, 'respaldos'),
    passphrase: 'clave larga de la prueba de informes',
    tmpdir: path.join(fx.root, 'tmp'),
  });
  const files = backup.manifest.archivos.map((file) => file.ruta);
  assert.ok(files.includes(`config/${REPORTS_DIR}/2027-05.json`), JSON.stringify(files));
  assert.ok(files.includes(`config/${USAGE_DIR}/${ZERO_RESULTS_FILE}`));
});
