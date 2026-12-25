import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { promisify } from 'node:util';
import { reviewBody, revokeBody } from '../src/http/admin/schemas.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';

/**
 * SC-2026-055: the periodic review of the accesses, and revoking with a destination for what the person had in charge.
 */

const run = promisify(execFile);
const DAY_MS = 86_400_000;
let fx: Fixture;
let service: KnowledgeService;
let clock = new Date('2027-01-04T10:00:00.000Z');
const rita = actor('rita', 'revisor', ['ERP']);
const otro = actor('otro', 'revisor', ['ERP']);
const ids: Record<string, string> = {};
const tokens: Record<string, string> = {};

async function lastAudit(): Promise<Record<string, unknown>> {
  const month = clock.toISOString().slice(0, 7);
  const text = await readFile(path.join(fx.config.configDir, 'auditoria', `${month}.jsonl`), 'utf8');
  return JSON.parse(text.trimEnd().split('\n').at(-1)!) as Record<string, unknown>;
}

async function commitCount(): Promise<number> {
  return Number((await run('git', ['rev-list', '--count', 'HEAD'], { cwd: fx.config.vaultDir, windowsHide: true })).stdout.trim());
}

before(async () => {
  fx = await createFixture();
  service = await openService(fx, { now: () => clock });
  const person = (user: string, role: 'revisor' | 'contribuidor', datos?: Record<string, string>) =>
    service.createUser(ADMIN, {
      user,
      name: `Nombre de ${user}`,
      email: `${user}@test.local`,
      role,
      projects: ['ERP'],
      validDays: 365,
      ...(datos ? { datos } : {}),
    });
  await person('rita', 'revisor');
  await person('otro', 'revisor');
  await person('beto', 'contribuidor');
  await person('ana', 'contribuidor', { responsable: 'rita', vinculo: 'interno' });
  tokens['rita'] = (
    await service.createUser(ADMIN, { user: 'rita2', name: 'Rita Dos', email: 'rita2@test.local', role: 'revisor', projects: ['ERP'], validDays: 365 })
  ).token!;
  await service.createUser(ADMIN, { user: 'jefa', name: 'Jefa', email: 'jefa@test.local', role: 'admin', projects: ['*'], validDays: 365 });
  // What ana has in charge: an open fix and a module.
  const module = await service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Caja', campos: { codigo_modulo: 'CAJ' } });
  ids['module'] = module.id;
  const fix = await service.create(ADMIN, {
    project: 'ERP',
    tipo: 'fix',
    titulo: 'La caja no cierra el turno',
    estado: 'en-analisis',
    afecta: [module.id],
    secciones: { Problema: 'La caja no cierra el turno de la noche.' },
  });
  ids['fix'] = fix.id;
  for (const [id, operation] of [
    [fix.id, { op: 'set_field', campo: 'responsable', valor: '[[USR-ana]]' }],
    [module.id, { op: 'set_field', campo: 'responsables', valor: ['[[USR-ana]]', '[[USR-rita]]'] }],
  ] as const) {
    const { version } = await service.get(ADMIN, { id });
    await service.update(ADMIN, { id, expected_version: version, operaciones: [operation as never] });
  }
});

after(async () => {
  await fx.cleanup();
});

test('una cuenta sin revisar en access.reviewDays días está por revisar; «sigue igual» la saca de la lista y la auditoría guarda quién y cuándo (criterio 1)', async () => {
  assert.deepEqual(await service.accessReviewsDue(rita), [], 'recién creada no vence');
  clock = new Date(clock.getTime() + 91 * DAY_MS);
  const due = await service.accessReviewsDue(rita);
  assert.deepEqual(
    due.map((one) => one.user),
    ['ana'],
    'rita revisa a quien responde por ella',
  );
  assert.equal(due[0]!.dias_vencida, 1);
  const admin = (await service.accessReviewsDue(ADMIN)).map((one) => one.user);
  assert.ok(
    ['ana', 'beto', 'otro', 'rita'].every((user) => admin.includes(user)),
    'el administrador, todas las de sus proyectos',
  );

  // Who has accesses to review hears it once a day.
  assert.equal(await service.noticeAccessReviews(), 2, 'rita, por ana, y la administradora de todos los proyectos');
  assert.equal(await service.noticeAccessReviews(), 0, 'una vez por día');
  const notices = (await service.myNotices(rita)) as { avisos: Array<{ tipo: string; texto: string }> };
  assert.ok(notices.avisos.some((notice) => notice.tipo === 'accesos_por_revisar' && /1 acceso por revisar: ana/.test(notice.texto)));

  const decided = await service.reviewAccess(rita, 'ana', { decision: 'sigue' });
  assert.deepEqual([decided.decision, decided.revisado_por, decided.revisado_en], ['sigue', 'rita', clock.toISOString()]);
  assert.deepEqual(await service.accessReviewsDue(rita), [], 'sale de la lista');
  const line = await lastAudit();
  assert.deepEqual([line['tool'], line['user'], line['ids'], line['result']], ['revisar_acceso', 'rita', ['USR-ana'], 'ok']);
  assert.ok(typeof line['ts'] === 'string');
  const shown = (await service.getUser(ADMIN, 'ana')) as { revision?: { revisado_por?: string; vencida: boolean } };
  assert.deepEqual([shown.revision?.revisado_por, shown.revision?.vencida], ['rita', false], 'la ficha lo dice');
});

test('la revisan quien responde por el acceso o un administrador de sus proyectos; otro revisor recibe 403 (criterio 2)', async () => {
  await assert.rejects(service.reviewAccess(otro, 'beto', { decision: 'sigue' }), { code: 'FORBIDDEN' }, 'otro revisor, no');
  await assert.rejects(service.reviewAccess(rita, 'beto', { decision: 'sigue' }), { code: 'FORBIDDEN' }, 'rita no responde por beto');
  const limited = actor('jefa-cas', 'admin', ['CAS']);
  await assert.rejects(service.reviewAccess(limited, 'beto', { decision: 'sigue' }), { code: 'FORBIDDEN' }, 'un administrador de otro proyecto, no');
  await assert.rejects(service.reviewAccess(rita, 'rita', { decision: 'sigue' }), { code: 'FORBIDDEN' }, 'nadie revisa su propio acceso');
  await assert.rejects(service.reviewAccess(actor('jefa', 'admin'), 'jefa', { decision: 'sigue' }), { code: 'FORBIDDEN' }, 'ni un administrador el suyo');
  const erpAdmin = actor('jefa-erp', 'admin', ['ERP']);
  assert.equal((await service.reviewAccess(erpAdmin, 'beto', { decision: 'sigue' })).revisado_por, 'jefa-erp', 'un administrador de sus proyectos, sí');
  // A non-administrator who answers for the access confirms it, but changing it is an administrator's edit.
  await assert.rejects(service.reviewAccess(rita, 'ana', { decision: 'cambiar', role: 'revisor' }), { code: 'FORBIDDEN' });
  const changed = await service.reviewAccess(ADMIN, 'otro', { decision: 'cambiar', role: 'lector' });
  assert.equal(changed.decision, 'cambiar');
  assert.equal(((await service.getUser(ADMIN, 'otro')) as { role: string }).role, 'lector', 'con la edición de siempre');
  assert.equal(reviewBody.safeParse({ decision: 'otra' }).success, false);
  assert.equal(revokeBody.safeParse({ destinos: { cambios: '../x' } }).success, false, 'un destino es un usuario o null');
});

test('revocar sin un destino por cada grupo con algo a cargo se rechaza y no cambia nada (criterio 3)', async () => {
  const charge = await service.chargeOf(ADMIN, 'ana');
  assert.deepEqual(
    charge.cambios.map((item) => item.id),
    [ids['fix']],
  );
  assert.deepEqual(
    charge.proyectos_y_modulos.map((item) => item.id),
    [ids['module']],
  );
  const commits = await commitCount();
  await assert.rejects(service.revokeUser(ADMIN, 'ana', {}), (error: { code?: string; details?: { problemas?: Array<{ campo: string }> } }) => {
    assert.equal(error.code, 'INVALID_ARGUMENT');
    assert.deepEqual(
      error.details?.problemas?.map((one) => one.campo),
      ['destinos.cambios', 'destinos.proyectos_y_modulos'],
    );
    return true;
  });
  await assert.rejects(service.revokeUser(ADMIN, 'ana', { cambios: 'beto' }), { code: 'INVALID_ARGUMENT' }, 'falta un grupo');
  await assert.rejects(
    service.revokeUser(ADMIN, 'ana', { cambios: 'nadie', proyectos_y_modulos: null }),
    { code: 'INVALID_ARGUMENT' },
    'una persona que no existe',
  );
  await assert.rejects(service.revokeUser(ADMIN, 'ana', { cambios: 'ana', proyectos_y_modulos: null }), { code: 'INVALID_ARGUMENT' }, 'ni ella misma');
  assert.equal(await commitCount(), commits, 'ningún commit');
  assert.equal(((await service.getUser(ADMIN, 'ana')) as { active: boolean }).active, true, 'sigue activa');
  assert.equal((await service.get(ADMIN, { id: ids['fix']! })).frontmatter['responsable'], '[[USR-ana]]');
});

test('revocar con destinos cambia responsable y responsables en un solo commit, con quién lo pidió, y la cuenta queda revocada (criterio 4)', async () => {
  const commits = await commitCount();
  const revoked = await service.revokeUser(ADMIN, 'ana', { cambios: 'beto', proyectos_y_modulos: null });
  assert.equal(revoked.active, false);
  assert.equal(await commitCount(), commits + 1, 'un solo commit');
  assert.equal((await service.get(ADMIN, { id: ids['fix']! })).frontmatter['responsable'], '[[USR-beto]]', 'el fix pasa a beto');
  assert.deepEqual((await service.get(ADMIN, { id: ids['module']! })).frontmatter['responsables'], ['[[USR-rita]]'], 'el módulo queda sin ella');
  const { stdout } = await run('git', ['log', '-1', '--name-only', '--format=%(trailers:key=KB-Pedido-por,valueonly)'], {
    cwd: fx.config.vaultDir,
    windowsHide: true,
  });
  assert.match(stdout, /^admin\s*$/m, 'con quién lo pidió');
  for (const file of ['USR-ana', ids['fix']!, ids['module']!]) assert.ok(stdout.includes(file), `el commit toca ${file}`);
  const line = await lastAudit();
  assert.equal(line['tool'], 'revocar_usuario');
  assert.deepEqual(line['cambios'], [
    { clave: 'destino.cambios', antes: 'ana', despues: 'beto' },
    { clave: 'destino.proyectos_y_modulos', antes: 'ana', despues: null },
  ]);
  assert.deepEqual(await service.chargeOf(ADMIN, 'ana'), { cambios: [], proyectos_y_modulos: [], asignaciones: [] }, 'ya no tiene nada a cargo');
});

test('una revisión vencida hace más de 14 días aparece en Salud (criterio 5)', async () => {
  assert.ok(!(await service.auditVault(ADMIN)).accesos_sin_revisar.includes('rita'), 'vencida hace un día: todavía no');
  clock = new Date(clock.getTime() + 15 * DAY_MS);
  const late = (await service.auditVault(ADMIN)).accesos_sin_revisar;
  assert.ok(late.includes('rita'), 'rita nunca se revisó: vencida hace 16 días');
  assert.ok(!late.includes('ana'), 'una cuenta revocada no se revisa');
  assert.ok(!late.includes('beto'), 'beto se revisó hace 15 días');
  assert.equal((await service.vaultStatus(ADMIN)).accesos_por_revisar >= 1, true, 'Inicio la cuenta');
});

test('por HTTP: un revisor ve solo los accesos que le tocan y no revoca ni lista a todos; la decisión pasa por la puerta del panel (SC-2026-055)', async () => {
  const { createHttpApp, listenPanel } = await import('../src/http/app.ts');
  const config = { ...fx.config, port: 8787, admin: { enabled: true, host: '127.0.0.1', port: 0 } };
  const server = listenPanel(createHttpApp(service, fx.users, config), config);
  assert.ok(server);
  if (!server.listening) await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  const base = `http://127.0.0.1:${(server.address() as import('node:net').AddressInfo).port}/api/admin`;
  const call = async (method: string, url: string, json?: unknown) => {
    const response = await fetch(`${base}${url}`, {
      method,
      headers: { authorization: `Bearer ${tokens['rita']}`, ...(json === undefined ? {} : { 'content-type': 'application/json' }) },
      body: json === undefined ? undefined : JSON.stringify(json),
    });
    // biome-ignore lint/suspicious/noExplicitAny: each route answers its own shape.
    return { status: response.status, body: (await response.json()) as any };
  };
  try {
    const due = await call('GET', '/users?por_revisar=true');
    assert.equal(due.status, 200, JSON.stringify(due.body));
    assert.deepEqual(due.body.data, [], 'rita2 no responde por nadie');
    assert.equal((await call('GET', '/users')).status, 403, 'la lista de todos, no');
    assert.equal((await call('POST', '/users/beto/revision', { decision: 'sigue' })).status, 403);
    assert.equal((await call('POST', '/users/beto/revoke', { destinos: {} })).status, 403);
    assert.equal((await call('GET', '/users/beto/a-cargo')).status, 403);
    assert.equal((await call('POST', '/users/beto/revision', { decision: 'quizas' })).status, 400);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test('seguridad: el destino tiene que poder recibir cada cosa, un administrador limitado no toca lo de otros proyectos, una nota rota no frena la revocación, «sigue igual» confirma lo que se vio (SC-2026-055, revisión de seguridad)', async () => {
  const { writeFile } = await import('node:fs/promises');
  await service.createProject(ADMIN, { codigo: 'CAS', nombre: 'Casa de valores', descripcion: 'La casa de valores', tecnologias: [], repositorios: [] });
  await service.createUser(ADMIN, { user: 'carla', name: 'Carla', email: 'carla@test.local', role: 'contribuidor', projects: ['ERP'], validDays: 365 });
  await service.createUser(ADMIN, { user: 'lucas', name: 'Lucas', email: 'lucas@test.local', role: 'contribuidor', projects: ['CAS'], validDays: 365 });
  const casModule = await service.create(ADMIN, { project: 'CAS', tipo: 'modulo', titulo: 'Custodia', campos: { codigo_modulo: 'CUS' } });
  const casFix = await service.create(ADMIN, {
    project: 'CAS',
    tipo: 'fix',
    titulo: 'La custodia no cuadra',
    estado: 'en-analisis',
    afecta: [casModule.id],
    secciones: { Problema: 'La custodia no cuadra al cierre.' },
  });
  const erpModule = await service.create(ADMIN, { project: 'ERP', tipo: 'modulo', titulo: 'Bancos', campos: { codigo_modulo: 'BAN' } });
  for (const [id, operation] of [
    [casFix.id, { op: 'set_field', campo: 'responsable', valor: '[[USR-carla]]' }],
    [erpModule.id, { op: 'set_field', campo: 'responsables', valor: ['[[USR-carla]]'] }],
  ] as const) {
    const { version } = await service.get(ADMIN, { id });
    await service.update(ADMIN, { id, expected_version: version, operaciones: [operation as never] });
  }

  // A limited administrator: what is of other projects, neither listed nor handed over.
  const erpAdmin = actor('jefa-erp', 'admin', ['ERP']);
  const seen = await service.chargeOf(erpAdmin, 'carla');
  assert.deepEqual([seen.cambios, seen.fuera_de_su_alcance], [[], 1], 'el fix de CAS no se le muestra');
  await assert.rejects(service.revokeUser(erpAdmin, 'carla', { proyectos_y_modulos: null }), { code: 'FORBIDDEN' });
  await assert.rejects(service.chargeOf(erpAdmin, 'no-existe'), { code: 'FORBIDDEN' }, 'no sabe si existe');

  // Each element, to someone who may take it: lucas is not of ERP.
  await assert.rejects(service.revokeUser(ADMIN, 'carla', { cambios: 'beto', proyectos_y_modulos: 'lucas' }), (error: { code?: string; message: string }) => {
    assert.equal(error.code, 'INVALID_ARGUMENT');
    assert.match(error.message, /beto no es una persona activa del proyecto de .*lucas no es una persona activa del proyecto de/);
    return true;
  });

  // A note broken for a reason of its own stays as it is, and the account is cut anyway.
  const modulePath = (await service.get(ADMIN, { id: erpModule.id })).ruta;
  const file = path.join(fx.config.vaultDir, ...modulePath.split('/'));
  await writeFile(file, (await readFile(file, 'utf8')).replace(/^estado: .*$/m, 'estado: inventado'));
  await service.sync(ADMIN);
  const revoked = (await service.revokeUser(ADMIN, 'carla', { cambios: null, proyectos_y_modulos: null })) as {
    active: boolean;
    sin_reasignar?: Array<{ id: string }>;
  };
  assert.equal(revoked.active, false, 'revocada igual');
  assert.deepEqual(
    revoked.sin_reasignar?.map((one) => one.id),
    [erpModule.id],
    'dice qué no pudo reasignar',
  );
  assert.equal((await service.get(ADMIN, { id: casFix.id })).frontmatter['responsable'], 'desconocido', 'el fix queda sin responsable, como se eligió');

  // «Sigue igual» confirms what the reviewer saw; a review answers the same for «not yours» and «not there».
  await assert.rejects(service.reviewAccess(ADMIN, 'beto', { decision: 'sigue', role: 'revisor' }), { code: 'VERSION_CONFLICT' });
  await assert.rejects(service.reviewAccess(ADMIN, 'beto', { decision: 'sigue', projects: ['ERP', 'CAS'] }), { code: 'VERSION_CONFLICT' });
  assert.equal((await service.reviewAccess(ADMIN, 'beto', { decision: 'sigue', role: 'contribuidor', projects: ['ERP'] })).decision, 'sigue');
  await assert.rejects(service.reviewAccess(rita, 'no-existe', { decision: 'sigue' }), { code: 'FORBIDDEN' });
  await assert.rejects(service.reviewAccess(ADMIN, 'carla', { decision: 'sigue' }), { code: 'FORBIDDEN' }, 'una cuenta revocada no se revisa');
  // Long after, a revoked account is never due nor late.
  clock = new Date(clock.getTime() + 200 * DAY_MS);
  assert.ok(!(await service.accessReviewsDue(ADMIN)).some((one) => one.user === 'carla'), 'no está por revisar');
  assert.ok(!(await service.auditVault(ADMIN)).accesos_sin_revisar.includes('carla'), 'ni en Salud');
  assert.ok((await service.auditVault(ADMIN)).accesos_sin_revisar.includes('beto'), 'una activa, sí');
});
