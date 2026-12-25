import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import type { KbError } from '../src/service/errors.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';

/** SC-2026-058: «Preguntar a la base» and the requests of knowledge. */

let fx: Fixture;
let service: KnowledgeService;
let clock = new Date(2027, 3, 5, 10, 0);
const reader = actor('ana', 'lector');
const dev = actor('dev1', 'contribuidor');
const other = actor('dev2', 'contribuidor');
const reviewer = actor('rev1', 'revisor');
const ids: Record<string, string> = {};

async function knowledge(titulo: string, text: string): Promise<string> {
  return (await service.create(dev, { project: 'ERP', tipo: 'conocimiento', titulo, secciones: { Descripción: text } })).id;
}

async function verify(id: string) {
  const { version } = await service.get(reviewer, { id });
  await service.update(reviewer, {
    id,
    expected_version: version,
    operaciones: [{ op: 'set_verdict', veredicto: 'verificado', nota: 'Comprobado contra el sistema de cobros.' }],
  });
}

/** Every text file under a folder. */
async function filesUnder(dir: string): Promise<string[]> {
  const found: string[] = [];
  for (const item of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
    const full = path.join(dir, item.name);
    if (item.isDirectory()) {
      if (item.name !== '.git') found.push(...(await filesUnder(full)));
    } else found.push(full);
  }
  return found;
}

before(async () => {
  fx = await createFixture();
  service = await openService(fx, { now: () => clock });
  for (const [user, role] of [
    ['ana', 'lector'],
    ['dev1', 'contribuidor'],
    ['dev2', 'contribuidor'],
    ['rev1', 'revisor'],
  ] as const) {
    await fx.users.create({ user, name: user, email: `${user}@test.local`, role, projects: ['ERP'], validDays: 365 }, clock);
  }
  const texts = [
    ['Los cheques se concilian al día siguiente', 'Los cheques depositados se concilian contra el extracto del día siguiente.'],
    ['Un cheque rechazado vuelve a la cartera', 'El cheque rechazado por el banco vuelve a la cartera del cliente con su multa.'],
    ['Los cheques posfechados van a otra cuenta', 'Los cheques posfechados se registran en una cuenta de valores por cobrar.'],
    ['El cheque certificado no se protesta', 'Un cheque certificado no pasa por el protesto: el banco ya reservó los fondos.'],
  ];
  for (const [index, [titulo, text]] of texts.entries()) {
    ids[`v${index}`] = await knowledge(titulo!, text!);
    await verify(ids[`v${index}`]!);
  }
  ids['pending'] = await knowledge('Los cheques del exterior tardan quince días', 'Un cheque del exterior se acredita a los quince días hábiles.');
});

after(async () => {
  await fx.cleanup();
});

test('preguntar devuelve como máximo tres entradas verificadas, con fragmento y enlace, y nunca mezcla una sin verificar en esa lista (SC-2026-058, criterio 1)', async () => {
  const answer = await service.askKnowledge(reader, { q: 'cheques' });
  assert.equal(answer.verificadas.length, 3, 'tres, aunque haya cuatro verificadas');
  for (const one of answer.verificadas) {
    assert.equal(one.confianza, 'verificada');
    assert.ok(one.fragmento.length > 0, 'con su fragmento');
    assert.equal(one.enlace, `/consulta/${one.id}`);
    assert.ok(one.fecha_verificacion, 'con el día de su veredicto');
  }
  assert.equal(
    answer.verificadas.some((one) => one.id === ids['pending']),
    false,
  );
  assert.ok(
    answer.sin_verificar.some((one) => one.id === ids['pending']),
    'lo sin verificar va aparte',
  );
  assert.ok(answer.sin_verificar.every((one) => one.confianza !== 'verificada'));
  assert.equal(answer.puede_pedir, undefined, 'con respuesta verificada no ofrece pedir');
});

test('sin entradas verificadas, la respuesta lo dice y ofrece pedir el tema; la pregunta no queda en ningún archivo ni en la auditoría (SC-2026-058, criterio 2)', async () => {
  const question = 'zanahoria cuantica del exterior';
  const answer = await service.askKnowledge(reader, { q: question });
  assert.deepEqual(answer.verificadas, []);
  assert.equal(answer.puede_pedir, true);
  assert.match(answer.aviso ?? '', /No hay una entrada verificada/);
  const outside = await service.askKnowledge(reader, { q: 'exterior' });
  assert.deepEqual(outside.verificadas, [], 'solo hay una sin verificar sobre el exterior');
  assert.ok(outside.sin_verificar.some((one) => one.id === ids['pending']));
  assert.equal(outside.puede_pedir, true);
  await fx.audit.flush();
  for (const file of [...(await filesUnder(fx.config.configDir)), ...(await filesUnder(fx.config.vaultDir))]) {
    const text = await readFile(file, 'utf8').catch(() => '');
    assert.equal(text.includes('zanahoria'), false, `${file} no guarda la pregunta`);
  }
});

test('una solicitud pasa de abierta a tomada y a resuelta con la entrada que responde; resolver sin una entrada que exista se rechaza (SC-2026-058, criterio 3)', async () => {
  const made = await service.requestKnowledge(reader, {
    proyecto: 'ERP',
    titulo: 'Cómo se calculan los intereses de mora',
    detalle: 'Para responder a un cliente.',
  });
  assert.match(made.id, /^SOL-ERP-\d{8}-[A-Z0-9]{4}$/);
  ids['request'] = made.id;
  const created = await service.get(ADMIN, { id: made.id });
  assert.equal(created.frontmatter['estado_solicitud'], 'abierta');
  assert.equal(created.frontmatter['solicitante'], '[[USR-ana]]');
  assert.equal(created.frontmatter['verificacion'], 'no-verificable', 'una solicitud no se verifica');
  assert.match(created.ruta, /^_Solicitudes\//);
  await assert.rejects(service.takeRequest(reader, made.id), (error: KbError) => error.code === 'FORBIDDEN', 'un lector pide, no toma');
  await assert.rejects(
    service.takeRequest(dev, ids['v0']!),
    (error: KbError) => error.code === 'INVALID_ARGUMENT' && /no es una solicitud/.test(error.message),
    'una entrada de conocimiento no se toma como solicitud',
  );
  await service.takeRequest(dev, made.id);
  assert.equal((await service.get(ADMIN, { id: made.id })).frontmatter['tomada_por'], '[[USR-dev1]]');
  await assert.rejects(service.takeRequest(other, made.id), (error: KbError) => error.code === 'INVALID_ARGUMENT', 'ya está tomada');
  await assert.rejects(service.resolveRequest(other, made.id, ids['v0']!), (error: KbError) => error.code === 'FORBIDDEN', 'la resuelve quien la tomó');
  await assert.rejects(service.resolveRequest(dev, made.id, 'CON-ERP-20270405-ZZZZ'), (error: KbError) => error.code === 'NOT_FOUND');
  await assert.rejects(service.resolveRequest(dev, made.id, made.id), (error: KbError) => error.code === 'INVALID_ARGUMENT', 'otra solicitud no responde');
  const answer = await knowledge('Los intereses de mora se cobran por día', 'La mora se calcula por día de atraso sobre el saldo vencido.');
  await service.resolveRequest(dev, made.id, answer);
  const resolved = await service.get(ADMIN, { id: made.id });
  assert.equal(resolved.frontmatter['estado_solicitud'], 'resuelta');
  assert.equal(resolved.frontmatter['respondida_por'], `[[${answer}]]`);
  const inbox = await service.myNotices(reader);
  assert.deepEqual(inbox.avisos.map((notice) => notice.tipo).sort(), ['solicitud_resuelta', 'solicitud_tomada'], 'quien la pidió se entera de cada paso');
  // The list: by project and state, with the days open and who has it.
  const listed = await service.listRequests(reader, { limit: 50, estado: 'resuelta' });
  assert.deepEqual(
    listed.solicitudes.map((row) => [row.id, row.solicitante, row.tomada_por, row.respondida_por]),
    [[made.id, 'ana', 'dev1', answer]],
  );
});

test('descartar pide un motivo y un rol de revisor o más (SC-2026-058, criterio 4)', async () => {
  const made = await service.requestKnowledge(reader, { proyecto: 'ERP', titulo: 'Qué hace el botón azul de la caja' });
  await assert.rejects(service.discardRequest(dev, made.id, 'No corresponde a este proyecto.'), (error: KbError) => error.code === 'FORBIDDEN');
  await assert.rejects(service.discardRequest(reviewer, made.id, 'corto'), (error: KbError) => error.code === 'INVALID_ARGUMENT');
  await service.discardRequest(reviewer, made.id, 'La caja no tiene un botón azul: es de otro sistema.');
  const discarded = await service.get(ADMIN, { id: made.id });
  assert.deepEqual(
    [discarded.frontmatter['estado_solicitud'], discarded.frontmatter['motivo_descarte']],
    ['descartada', 'La caja no tiene un botón azul: es de otro sistema.'],
  );
  await assert.rejects(service.takeRequest(dev, made.id), (error: KbError) => error.code === 'INVALID_ARGUMENT', 'descartada no se toma');
  assert.ok((await service.myNotices(reader)).avisos.some((notice) => notice.tipo === 'solicitud_descartada'));
});

test('Inicio cuenta las solicitudes abiertas de más de 14 días; las tomadas o resueltas no (SC-2026-058)', async () => {
  const made = await service.requestKnowledge(reader, { proyecto: 'ERP', titulo: 'Cómo se anula una factura del mes pasado' });
  assert.equal((await service.vaultStatus(ADMIN)).solicitudes_viejas, 0);
  clock = new Date(2027, 3, 21, 10, 0);
  try {
    assert.equal((await service.vaultStatus(ADMIN)).solicitudes_viejas, 1, 'a los 16 días, la abierta cuenta');
    await service.takeRequest(dev, made.id);
    assert.equal((await service.vaultStatus(ADMIN)).solicitudes_viejas, 0, 'tomada, ya tiene quién');
  } finally {
    clock = new Date(2027, 3, 5, 10, 0);
  }
});
