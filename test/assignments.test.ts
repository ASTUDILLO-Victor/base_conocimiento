import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import type { AddressInfo } from 'node:net';
import { createHttpApp, listenPanel } from '../src/http/app.ts';
import { addWorkingDays } from '../src/service/assignments.ts';
import type { KbError } from '../src/service/errors.ts';
import { actor, ADMIN, createFixture, type Fixture, openService } from './helpers.ts';

/**
 * SC-2026-052: who answers for each element of the queues and until when. A project names its reviewer in charge and a
 * substitute; what is new goes to one of them with a deadline by the project's criticality; a reviewer reassigns with a
 * reason; «Mi día» brings each person's own; Salud keeps how each week closed.
 */

let fx: Fixture;
const ana = actor('ana', 'contribuidor', ['ERP']);
const rita = actor('rita', 'revisor', ['ERP']);
const raul = actor('raul', 'revisor', ['ERP']);
let knowledge: string;

/** A fixed instant on the server's clock: noon of a local day. */
const noon = (day: string) => new Date(`${day}T12:00:00`);

async function setCard(field: string, value: unknown, project = 'PRY-ERP') {
  const card = await fx.service.get(ADMIN, { id: project });
  await fx.service.update(ADMIN, { id: project, expected_version: card.version, operaciones: [{ op: 'set_field', campo: field, valor: value } as never] });
}

async function rename(service = fx.service, who = ana, title = 'Otro título para la conciliación') {
  const entry = await service.get(who, { id: knowledge });
  return service.propose(who, {
    id: knowledge,
    tipo_cambio: 'renombrar',
    nuevo_titulo: title,
    expected_version: entry.version,
    motivo: 'El título cambió en la operación.',
  });
}

async function rowOf(id: string, service = fx.service) {
  const list = await service.listProposals(rita, { estado: 'pendiente', limit: 200 });
  return list.propuestas.find((proposal) => proposal.id === id) as { asignado?: string; vence_el?: string; vencido?: boolean } | undefined;
}

before(async () => {
  fx = await createFixture();
  await fx.service.createProject(ADMIN, {
    codigo: 'CAS',
    nombre: 'Casa de valores',
    descripcion: 'El sistema de la casa de valores',
    tecnologias: [],
    repositorios: [],
  });
  for (const [user, role, projects] of [
    ['ana', 'contribuidor', ['ERP']],
    ['rita', 'revisor', ['ERP']],
    ['raul', 'revisor', ['ERP']],
    ['carla', 'revisor', ['CAS']],
  ] as const) {
    await fx.service.createUser(ADMIN, { user, name: `Nombre de ${user}`, email: `${user}@test.local`, role, projects: [...projects], validDays: 30 });
  }
  knowledge = (await fx.service.create(ana, { project: 'ERP', tipo: 'conocimiento', titulo: 'La conciliación bancaria corre de noche' })).id;
});

after(async () => {
  await fx.cleanup();
});

test('la ficha del proyecto nombra a su titular y su suplente, revisores del proyecto', async () => {
  await setCard('revisor_titular', 'rita');
  await setCard('revisor_suplente', 'raul');
  const card = await fx.service.get(ADMIN, { id: 'PRY-ERP' });
  assert.deepEqual([card.frontmatter['revisor_titular'], card.frontmatter['revisor_suplente']], ['[[USR-rita]]', '[[USR-raul]]']);
  await assert.rejects(setCard('revisor_titular', 'ana'), /no revisa el proyecto ERP/, 'una contribuidora no revisa');
  await assert.rejects(setCard('revisor_titular', 'carla'), /no revisa el proyecto ERP/, 'la revisora de otro proyecto tampoco');
});

test('lo nuevo queda asignado al titular; con el titular ausente, o si lo pidió él, al suplente; sin titular, sin asignar (criterio 1)', async () => {
  const first = await rename();
  assert.equal((await rowOf(first.id))?.asignado, 'rita');
  assert.match((await fx.service.myNotices(rita)).avisos[0]?.texto ?? '', /se la asignaron a usted/, 'el aviso le llega a la asignada');
  assert.equal(
    (await fx.service.myNotices(raul)).avisos.some((aviso) => aviso.propuesta === first.id),
    false,
    'y no a todos los revisores',
  );

  const own = await rename(fx.service, rita, 'Título que propone la titular');
  assert.equal((await rowOf(own.id))?.asignado, 'raul', 'nadie aprueba lo suyo');

  const tomorrow = addWorkingDays(new Date().toISOString().slice(0, 10), 30);
  await fx.service.setAbsence(rita, 'rita', tomorrow);
  const away = await rename(fx.service, ana, 'Título mientras la titular no está');
  assert.equal((await rowOf(away.id))?.asignado, 'raul', 'ausente, lo recibe el suplente');
  await assert.rejects(
    fx.service.setAbsence(raul, 'rita', undefined),
    (error: KbError) => error.code === 'FORBIDDEN',
    'la ausencia de otro la marca el administrador',
  );
  await fx.service.setAbsence(ADMIN, 'rita', undefined);

  const cas = await fx.service.create(actor('carla', 'revisor', ['CAS']), {
    project: 'CAS',
    tipo: 'conocimiento',
    titulo: 'La custodia se concilia a fin de mes',
  });
  const casEntry = await fx.service.get(ADMIN, { id: cas.id });
  const casProposal = await fx.service.propose(ADMIN, {
    id: cas.id,
    tipo_cambio: 'renombrar',
    nuevo_titulo: 'Custodia conciliada a fin de mes',
    expected_version: casEntry.version,
    motivo: 'Título más corto.',
  });
  const casRow = (await fx.service.listProposals(ADMIN, { estado: 'pendiente', limit: 200 })).propuestas.find((proposal) => proposal.id === casProposal.id);
  assert.equal((casRow as { asignado?: string } | undefined)?.asignado, undefined, 'sin titular, como antes');
});

test('vence_el sale de la criticidad del proyecto y de los días hábiles (criterio 2)', async () => {
  assert.equal(addWorkingDays('2027-01-08', 2), '2027-01-12', 'de viernes, dos días hábiles es martes');
  assert.equal(addWorkingDays('2027-01-08', 5), '2027-01-15');
  // Each service reads the vault when it starts: one per criticality, opened after the card changed.
  const friday = () => openService(fx, { now: () => noon('2027-01-08') });
  const medium = await friday();
  const one = await rename(medium, ana, 'Título con criticidad por omisión');
  assert.equal((await rowOf(one.id, medium))?.vence_el, '2027-01-15', 'sin criticidad, la media: 5 días');
  await setCard('criticidad', 'alta');
  const high = await friday();
  const two = await rename(high, ana, 'Título con criticidad alta');
  assert.equal((await rowOf(two.id, high))?.vence_el, '2027-01-12', 'alta: 2 días');
  await setCard('criticidad', 'baja');
  const low = await friday();
  const three = await rename(low, ana, 'Título con criticidad baja');
  assert.equal((await rowOf(three.id, low))?.vence_el, '2027-01-22', 'baja: 10 días');
  await setCard('criticidad', null);
});

test('reasignar cambia el asignado, guarda quién y por qué, y avisa al nuevo asignado (criterio 3)', async () => {
  // Made on a Monday of the past: reassigned today, its deadline stays the one it had.
  const past = await openService(fx, { now: () => noon('2026-11-02') });
  const proposal = await rename(past, ana, 'Título para reasignar');
  assert.equal((await rowOf(proposal.id, past))?.vence_el, '2026-11-09');
  const fresh = await openService(fx);
  const result = await fresh.reassign(rita, { ids: [proposal.id], a: 'raul', motivo: 'Raúl conoce mejor la conciliación.' });
  assert.deepEqual(result, { ids: [proposal.id], a: 'raul' });
  const row = await rowOf(proposal.id, fresh);
  assert.deepEqual([row?.asignado, row?.vence_el], ['raul', '2026-11-09'], 'el plazo no se alarga al reasignar');
  const notice = (await fx.service.myNotices(raul)).avisos.find((aviso) => aviso.tipo === 'asignada' && aviso.propuesta === proposal.id);
  assert.match(notice?.texto ?? '', /rita le asignó .*Raúl conoce mejor/);
  const dir = path.join(fx.config.configDir, 'auditoria');
  const lines = (await Promise.all((await readdir(dir)).filter((name) => name.endsWith('.jsonl')).map((name) => readFile(path.join(dir, name), 'utf8')))).join(
    '',
  );
  const line = lines
    .trimEnd()
    .split('\n')
    .map((text) => JSON.parse(text) as Record<string, unknown>)
    .findLast((record) => record['tool'] === 'reasignar');
  assert.deepEqual([line?.['user'], line?.['cambios']], ['rita', [{ clave: `asignado:${proposal.id}`, antes: 'rita', despues: 'raul' }]]);

  await assert.rejects(fresh.reassign(rita, { ids: [proposal.id], a: 'ana', motivo: 'Que la vea quien la pidió.' }), /no puede atender/, 'ni a quien la pidió');
  await assert.rejects(fresh.reassign(rita, { ids: [proposal.id], a: 'carla', motivo: 'Una revisora de otro proyecto.' }), /no puede atender/);
  // A reviewer who asked for a proposal does not get it: nobody approves their own.
  const asked = await rename(fresh, raul, 'Título que pide un revisor');
  await assert.rejects(
    fresh.reassign(rita, { ids: [asked.id], a: 'raul', motivo: 'Que la vea quien la pidió.' }),
    /no puede atender/,
    'ni a un revisor que la pidió',
  );
  await assert.rejects(fresh.reassign(rita, { ids: [proposal.id], a: 'raul', motivo: 'no' }), /motivo/);
  await assert.rejects(
    fresh.reassign(ana, { ids: [proposal.id], a: 'raul', motivo: 'Una contribuidora no reasigna.' }),
    (error: KbError) => error.code === 'FORBIDDEN',
  );
});

test('«Mi día» trae solo lo de la persona, con lo vencido primero; lo vencido avisa una sola vez al asignado y al titular (criterio 4)', async () => {
  const early = await openService(fx, { now: () => noon('2026-12-28') });
  const old = await rename(early, ana, 'Título que va a vencer primero');
  const later = await openService(fx, { now: () => noon('2027-01-04') });
  const recent = await rename(later, ana, 'Título que vence después');
  const reading = await openService(fx, { now: () => noon('2027-01-05') });
  const day = await reading.myDay(rita);
  const mine = day.asignado.filter((item) => item.id === old.id || item.id === recent.id);
  assert.deepEqual(
    mine.map((item) => [item.id, item.vencido]),
    [
      [old.id, true],
      [recent.id, false],
    ],
    'lo vencido primero',
  );
  assert.ok(day.asignado.every((item) => item.tipo === 'propuesta' || item.tipo === 'verificacion'));
  const others = await reading.myDay(raul);
  assert.ok(
    others.asignado.every((item) => item.id !== old.id),
    'lo de otra persona, nunca',
  );
  const author = await reading.myDay(ana);
  assert.ok(
    author.propuestas.some((proposal) => proposal.id === old.id),
    'sus propuestas pendientes',
  );
  assert.equal(author.asignado.length, 0);

  assert.ok((await reading.noticeOverdue()) >= 1);
  assert.equal(await reading.noticeOverdue(), 0, 'una sola vez');
  const told = (await reading.myNotices(rita)).avisos.find((aviso) => aviso.tipo === 'vencida' && aviso.propuesta === old.id);
  assert.match(told?.texto ?? '', /venció el .* y sigue esperando a rita/);
});

test('la evolución semanal de Salud cuenta lo mismo que Salud mostraba al cierre de cada semana (criterio 5)', async () => {
  const lastWeek = await openService(fx, { now: () => noon('2027-01-08') });
  const closed = await lastWeek.healthReport(ADMIN, { force: true });
  const thisWeek = await openService(fx, { now: () => noon('2027-01-13') });
  await thisWeek.healthReport(ADMIN, { force: true });
  const { semanas } = await thisWeek.healthEvolution(ADMIN, 8);
  assert.equal(semanas.length, 8);
  const week = semanas.find((one) => one.semana === '2027-W01');
  assert.deepEqual(
    [week?.estancados, week?.sin_evidencia, week?.vencidos],
    [closed.cambios_estancados.length, closed.resueltos_sin_evidencia.length, closed.vencidos.length],
  );
  assert.equal(semanas.at(-1)?.semana, '2027-W02');
  assert.equal(semanas[0]?.estancados, null, 'una semana sin informe no tiene número');
  await assert.rejects(thisWeek.healthEvolution(rita, 8), (error: KbError) => error.code === 'FORBIDDEN');
});

test('las rutas: «Mi día» para cualquier rol, los asignables y reasignar para un revisor, la ausencia propia o del administrador, la evolución del administrador', async () => {
  const token = async (user: string, role: 'lector' | 'revisor', projects: string[]) =>
    fx.users.create({ user, name: `Persona ${user}`, email: `${user}@test.local`, role, projects, validDays: 30 });
  const lia = await token('lia', 'lector', ['ERP']);
  const ruth = await token('ruth', 'revisor', ['ERP']);
  const boss = await token('jefa', 'revisor', ['*']);
  Object.assign(fx.config, { port: 8787, admin: { enabled: true, host: '127.0.0.1', port: 0 } });
  const server = listenPanel(createHttpApp(fx.service, fx.users, fx.config, {}), fx.config);
  assert.ok(server);
  if (!server.listening) await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/admin`;
  const call = async (method: string, url: string, who: string, json?: unknown) => {
    const response = await fetch(`${base}${url}`, {
      method,
      headers: { authorization: `Bearer ${who}`, ...(json === undefined ? {} : { 'content-type': 'application/json' }) },
      body: json === undefined ? undefined : JSON.stringify(json),
    });
    // biome-ignore lint/suspicious/noExplicitAny: each route answers its own shape.
    return { status: response.status, body: (await response.json()) as any };
  };
  try {
    assert.equal((await call('GET', '/me/dia', lia)).status, 200, 'un lector ve su día');
    assert.equal((await call('GET', '/queue/assignees?project=ERP', lia)).status, 403);
    const people = await call('GET', '/queue/assignees?project=ERP', ruth);
    assert.ok((people.body.data as Array<{ user: string }>).some((person) => person.user === 'rita'));
    assert.ok(
      (people.body.data as Array<{ user: string; email?: string }>).every((person) => !('email' in person)),
      'nunca el correo',
    );
    assert.equal((await call('PUT', '/users/ruth/ausencia', ruth, { hasta: addWorkingDays(new Date().toISOString().slice(0, 10), 3) })).status, 200);
    assert.equal((await call('PUT', '/users/rita/ausencia', ruth, {})).status, 403, 'la de otro, no');
    assert.equal((await call('PUT', '/users/ruth/ausencia', ruth, {})).status, 200, 'y volver');
    assert.equal((await call('GET', '/health/evolucion?semanas=4', boss)).status, 403, 'la evolución es de Salud: del administrador');
    assert.equal((await call('POST', '/queue/assign', lia, { ids: [knowledge], a: 'rita', motivo: 'Un lector no reasigna.' })).status, 403);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});
