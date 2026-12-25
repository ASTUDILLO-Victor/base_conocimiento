import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { profilePath } from '../src/service/context.ts';
import { KbError } from '../src/service/errors.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import type { Entry } from '../src/knowledge/types.ts';
import { sampleSize, waitingDays } from '../src/service/verification-queue.ts';
import { actor, createFixture, type Fixture, openService } from './helpers.ts';

/**
 * The verification queue by class (SC-2026-018): knowledge, the oldest first and without the catalog; the catalog
 * accepted by group, after the sample the server chose, in one commit.
 */

const ERP_REPO = 'https://gitlab.viamatica.com/murano1/murano-v2/erp/muranov2_erp.git';
const dev = actor('dev1', 'contribuidor');
const other = actor('dev2', 'contribuidor');
const reviewer = actor('rev1', 'revisor');
const boss = actor('jefa', 'admin');

let fx: Fixture;
let service: KnowledgeService;
let clock = new Date('2026-10-01T15:00:00Z');
let moduleId = '';

const at = (iso: string) => {
  clock = new Date(iso);
};

function rejectsWith(code: string) {
  return (error: unknown) => {
    assert.ok(error instanceof KbError, String(error));
    assert.equal(error.code, code, error.message);
    return true;
  };
}

function git(...args: string[]): string {
  return execFileSync('git', ['-C', fx.config.vaultDir, ...args], { encoding: 'utf8', windowsHide: true }).trim();
}

before(async () => {
  fx = await createFixture();
  service = await openService(fx, { now: () => clock });
  at('2026-10-01T15:00:00Z');
  moduleId = (
    await service.create(dev, {
      project: 'ERP',
      tipo: 'modulo',
      titulo: 'Cuentas por Cobrar',
      campos: { codigo_modulo: 'CXC' },
      secciones: { Descripción: 'Cartera de clientes, cobros y anticipos.' },
    })
  ).id;
});

after(async () => {
  await fx.cleanup();
});

test('la cola de conocimiento no trae catálogo, va de la más antigua a la más nueva, filtra por autor, módulo y espera, y deja fuera lo archivado (SC-2026-018)', async () => {
  at('2026-10-01T15:00:00Z');
  // The fix affects another module, so the filter by module tells them apart.
  const billing = (
    await service.create(other, {
      project: 'ERP',
      tipo: 'modulo',
      titulo: 'Facturación',
      campos: { codigo_modulo: 'FAC' },
      secciones: { Descripción: 'Facturas y notas de crédito.' },
    })
  ).id;
  const fix = (
    await service.create(other, {
      project: 'ERP',
      repositorio: ERP_REPO,
      tipo: 'fix',
      titulo: 'Cobro aplicado dos veces al anular',
      afecta: [billing],
      estado: 'resuelto',
      campos: { rama: 'master', commits: ['abc1234'] },
      secciones: { Problema: 'Al anular un cobro se aplicaba dos veces.' },
    })
  ).id;
  at('2026-10-21T15:00:00Z');
  const learned = (
    await service.create(dev, {
      project: 'ERP',
      repositorio: ERP_REPO,
      tipo: 'conocimiento',
      titulo: 'Cómo se calcula la mora de un cliente',
      modulo: moduleId,
      secciones: { Descripción: 'La mora corre desde el día siguiente al vencimiento.' },
    })
  ).id;
  at('2026-11-25T15:00:00Z');
  const retired = await service.create(dev, {
    project: 'ERP',
    repositorio: ERP_REPO,
    tipo: 'conocimiento',
    titulo: 'Una nota que se archiva',
    secciones: { Descripción: 'Ya no aplica.' },
  });
  const proposal = await service.propose(dev, { id: retired.id, tipo_cambio: 'archivar', expected_version: retired.version, motivo: 'Ya no aplica.' });
  await service.review(reviewer, { id: proposal.id, decision: 'aprobar', comentario: 'Retirada.' });
  at('2026-11-30T15:00:00Z');
  await service.create(dev, {
    project: 'ERP',
    tipo: 'opcion',
    titulo: 'Consulta de cartera',
    modulo: moduleId,
    secciones: { 'Descripción funcional': 'Lista la cartera del cliente.' },
  });
  at('2026-12-01T15:00:00Z');

  const queue = await service.verificationQueue(reviewer, { clase: 'conocimiento', limit: 50 });
  assert.deepEqual(
    queue.results.map((row) => [row.id, row.autor, row.dias_en_espera]),
    [
      [fix, 'dev2', 61],
      [learned, 'dev1', 41],
    ],
    'de la más antigua a la más nueva, sin la opción ni la archivada',
  );
  assert.equal(queue.total, 2);
  assert.deepEqual([queue.results[0]?.tipo, queue.results[0]?.estado, queue.results[0]?.creado], ['fix', 'resuelto', '2026-10-01']);
  const ids = async (input: Partial<Parameters<KnowledgeService['verificationQueue']>[1]>) =>
    (await service.verificationQueue(reviewer, { clase: 'conocimiento', limit: 50, ...input })).results.map((row) => row.id);
  assert.deepEqual(await ids({ autor: 'dev2' }), [fix], 'por autor');
  assert.deepEqual(await ids({ modulo: moduleId }), [learned], 'por módulo');
  assert.deepEqual(await ids({ espera_min: 45 }), [fix], 'más de 45 días en espera');
  assert.deepEqual(await ids({ tipo: ['fix'] }), [fix], 'por tipo, dentro de la clase');

  const catalog = await service.verificationQueue(reviewer, { clase: 'catalogo', limit: 50 });
  assert.ok(catalog.total >= 2, 'el módulo y la opción, al menos');
  assert.ok(catalog.results.every((row) => ['proyecto', 'modulo', 'opcion', 'documento'].includes(row.tipo)));
  await assert.rejects(service.verificationQueue(reviewer, { clase: 'conocimiento', tipo: ['opcion'], limit: 50 }), rejectsWith('INVALID_ARGUMENT'));
  await assert.rejects(service.verificationQueue(dev, { clase: 'conocimiento', limit: 50 }), rejectsWith('FORBIDDEN'));
});

test('la espera se cuenta desde la creación o desde la resolución; sin fecha de resolución, desde la última actualización, como Salud (SC-2026-050)', () => {
  const at = new Date('2026-11-25T15:00:00Z');
  const entry = (frontmatter: Record<string, unknown>) => ({ frontmatter, updated: '2026-11-24T10:00:00Z' }) as unknown as Entry;
  const resolved = entry({ creado: '2026-11-01', fecha_resolucion: '2026-11-20', actualizado: '2026-11-22' });
  assert.equal(waitingDays(resolved, at), 24, 'desde la creación, por omisión');
  assert.equal(waitingDays(resolved, at, 'resolucion'), 5);
  assert.equal(
    waitingDays(entry({ creado: '2026-11-01', actualizado: '2026-11-22' }), at, 'resolucion'),
    3,
    'sin fecha de resolución, la última actualización',
  );
  assert.equal(waitingDays(entry({ creado: '2026-12-01' }), at), 0, 'nunca negativa');
});

test('el tamaño de la muestra: 5, o todo un grupo más chico; el 5 % pasando de 100; nunca más de 20', () => {
  assert.deepEqual([1, 3, 5, 6, 100, 101, 120, 400, 401, 1000].map(sampleSize), [1, 3, 5, 5, 5, 6, 6, 20, 20, 20]);
});

test('aceptar un grupo de 120 opciones hace un commit y las deja con verificacion_grupo; sin toda la muestra responde INCOMPLETE_SAMPLE, y si una cambió, 409 (SC-2026-018)', async () => {
  at('2026-11-12T15:00:00Z');
  // A batch of the catalog, as it is loaded: the first by the service, the other 119 copied from it in one commit.
  const firstOption = await service.create(dev, {
    project: 'ERP',
    tipo: 'opcion',
    titulo: 'Pantalla de cartera número 1',
    modulo: moduleId,
    secciones: { 'Descripción funcional': 'La pantalla 1 de la cartera.' },
  });
  const created = [firstOption.id];
  const baseRaw = await readFile(path.join(fx.config.vaultDir, firstOption.ruta), 'utf8');
  for (let i = 2; i <= 120; i++) {
    const copy = (text: string) => text.replaceAll('NUMERO-1', `NUMERO-${i}`).replaceAll('número 1', `número ${i}`).replaceAll('pantalla 1', `pantalla ${i}`);
    await writeFile(path.join(fx.config.vaultDir, copy(firstOption.ruta)), copy(baseRaw));
    created.push(copy(firstOption.id));
  }
  git('add', '-A');
  git('-c', 'user.name=Carga', '-c', 'user.email=carga@test.local', 'commit', '-q', '-m', 'carga de opciones');
  service = await openService(fx, { now: () => clock });
  at('2026-12-01T15:00:00Z');
  const groupOf = async () => (await service.verificationGroups(reviewer, { project: 'ERP' })).grupos.find((one) => one.dia === '2026-11-12');
  const first = await groupOf();
  assert.ok(first);
  assert.deepEqual([first.proyecto, first.modulo, first.autor, first.total, first.muestra.length], ['ERP', moduleId, 'dev1', 120, 6]);
  assert.deepEqual((await groupOf())?.muestra, first.muestra, 'la misma muestra mientras el grupo no cambia');
  const sample = first.muestra.map((one) => one.id);

  await assert.rejects(service.acceptVerificationGroup(reviewer, { grupo: first.grupo, vistas: sample.slice(1) }), rejectsWith('INCOMPLETE_SAMPLE'));
  await assert.rejects(service.acceptVerificationGroup(dev, { grupo: first.grupo, vistas: sample }), rejectsWith('FORBIDDEN'));
  // Someone edits one of the group after it was read.
  const edited = created[7]!;
  const current = await service.get(dev, { id: edited });
  await service.update(dev, {
    id: edited,
    expected_version: current.version,
    operaciones: [{ op: 'replace_section', seccion: 'Descripción funcional', contenido: 'La pantalla 8, corregida.' }],
  });
  await assert.rejects(service.acceptVerificationGroup(reviewer, { grupo: first.grupo, vistas: sample }), rejectsWith('VERSION_CONFLICT'));

  const fresh = await groupOf();
  assert.ok(fresh && fresh.grupo !== first.grupo, 'el grupo leído de nuevo es otro');
  const counted = await service.vaultStatus(boss);
  const before = git('rev-parse', 'HEAD');
  const result = await service.acceptVerificationGroup(reviewer, { grupo: fresh.grupo, vistas: fresh.muestra.map((one) => one.id) });
  assert.deepEqual([result.verificadas, result.omitidas], [120, []]);
  assert.equal(git('rev-list', '--count', `${before}..HEAD`), '1', 'un solo commit');
  // The 120 options; the reviewer's profile goes in the same commit the first time it writes.
  assert.equal(
    git('show', '--name-only', '--format=', 'HEAD')
      .split('\n')
      .filter((file) => file.includes('OPC-')).length,
    120,
  );
  assert.match(git('log', '-1', '--format=%B'), /KB-Grupo: ERP\|/);
  for (const id of [created[0]!, edited, created[119]!]) {
    const { frontmatter } = await service.get(dev, { id });
    assert.deepEqual([frontmatter['verificacion'], frontmatter['verificado_por'], frontmatter['verificacion_grupo']], ['verificado', '[[USR-rev1]]', true], id);
  }
  assert.equal(await groupOf(), undefined, 'el grupo ya no espera');
  const after = await service.vaultStatus(boss);
  assert.deepEqual(
    [counted.catalogo_por_aceptar - after.catalogo_por_aceptar, after.conocimiento_por_verificar, after.pendientes_de_verificacion],
    [120, counted.conocimiento_por_verificar, after.conocimiento_por_verificar + after.catalogo_por_aceptar],
    'Inicio: el catálogo baja en 120 y el conocimiento no cambia',
  );

  const audit = (await readFile(path.join(fx.config.configDir, 'auditoria', '2026-12.jsonl'), 'utf8'))
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line) as Record<string, unknown>);
  const line = audit.find((one) => one['tool'] === 'aceptar_grupo' && one['result'] === 'ok');
  assert.ok(line);
  assert.deepEqual([line['ids'], line['counts']], [fresh.muestra.map((one) => one.id), { total: 120, verificadas: 120, omitidas: 0 }]);

  // A verdict on one of them later replaces the acceptance of its group.
  const one = await service.get(dev, { id: created[0]! });
  await service.update(reviewer, {
    id: created[0]!,
    expected_version: one.version,
    operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Revisé el contenido contra el código y coincide.' }],
  });
  assert.equal((await service.get(dev, { id: created[0]! })).frontmatter['verificacion_grupo'], undefined);
  // And editing one makes it wait again, without the mark of its group.
  const last = await service.get(dev, { id: created[119]! });
  await service.update(dev, {
    id: created[119]!,
    expected_version: last.version,
    operaciones: [{ op: 'replace_section', seccion: 'Descripción funcional', contenido: 'La pantalla 120, rehecha.' }],
  });
  const reopened = (await service.get(dev, { id: created[119]! })).frontmatter;
  assert.deepEqual([reopened['verificacion'], reopened['verificacion_grupo']], ['pendiente', undefined]);
});

test('al arrancar, lo que nadie verifica deja de esperar: un usuario pendiente de antes pasa a no-verificable en un solo commit, una vez (SC-2026-018)', async () => {
  const file = path.join(fx.config.vaultDir, profilePath('dev1'));
  const raw = await readFile(file, 'utf8');
  assert.match(raw, /verificacion: no-verificable/, 'un perfil nuevo ya nace así');
  // As written before SC-2026-018.
  await writeFile(file, raw.replace('verificacion: no-verificable', 'verificacion: pendiente'));
  git('add', '-A');
  git('-c', 'user.name=Prueba', '-c', 'user.email=prueba@test.local', 'commit', '-q', '-m', 'perfil de antes');
  const before = git('rev-parse', 'HEAD');

  const again = await openService(fx, { now: () => clock });
  assert.match(await readFile(file, 'utf8'), /verificacion: no-verificable/);
  assert.equal(git('rev-list', '--count', `${before}..HEAD`), '1');
  assert.match(git('log', '-1', '--format=%B'), /KB-Operation: migracion/);
  assert.equal((await again.get(dev, { id: 'USR-dev1' })).frontmatter['verificacion'], 'no-verificable');
  const head = git('rev-parse', 'HEAD');
  await openService(fx, { now: () => clock });
  assert.equal(git('rev-parse', 'HEAD'), head, 'la segunda vez no hay nada que hacer');
});

test('al aceptar un grupo, lo que el revisor cargó queda afuera con su motivo: nadie verifica lo propio (SC-2026-019)', async () => {
  at('2026-11-20T15:00:00Z');
  const mine = await service.create(reviewer, {
    project: 'ERP',
    tipo: 'modulo',
    titulo: 'Caja chica',
    campos: { codigo_modulo: 'CCH' },
    secciones: { Descripción: 'Fondos menores de cada sucursal.' },
  });
  at('2026-12-01T15:00:00Z');
  const group = (await service.verificationGroups(reviewer, { project: 'ERP' })).grupos.find((one) => one.autor === 'rev1');
  assert.ok(group);
  const result = await service.acceptVerificationGroup(reviewer, { grupo: group.grupo, vistas: group.muestra.map((one) => one.id) });
  assert.deepEqual([result.verificadas, result.omitidas.map((one) => one.id), result.commit], [0, [mine.id], undefined]);
  assert.match(result.omitidas[0]!.motivo, /la cargó o la editó usted/);
  assert.equal((await service.get(reviewer, { id: mine.id })).frontmatter['verificacion'], 'pendiente');
});
