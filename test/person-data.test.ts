import assert from 'node:assert/strict';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { PasswordHasher } from '../src/access/passwords.ts';
import { accessEnded, cappedExpiry, readRecords } from '../src/access/users.ts';
import { createHttpApp, listenPanel } from '../src/http/app.ts';
import { KbError } from '../src/service/errors.ts';
import { actor, ADMIN, createFixture, type Fixture, openService } from './helpers.ts';
import { MemoryAccounts } from './memory-accounts.ts';

/**
 * SC-2026-049: the data the redesign of the panel adds. About a person (position, area, phone, who answers for its
 * access, the tie with the company and its last day), a project (who is responsible, area, criticality, stage, since
 * when it is in use) and a document (class, who keeps it up to date, when it is reviewed again), and the areas.
 */

let fx: Fixture;
let panel: string;
let server: Server;
const tokens: Record<string, string> = {};
const DAY = 86_400_000;
const PDF = (text: string) => Buffer.from(`%PDF-1.7\n${text}\n%%EOF\n`);

/** A calendar day `days` from now on the server's clock (`AAAA-MM-DD`). */
function dayFromNow(days: number): string {
  const date = new Date(Date.now() + days * DAY);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

async function call(method: string, url: string, options: { token?: string; json?: unknown } = {}) {
  const headers: Record<string, string> = { authorization: `Bearer ${options.token ?? tokens['jefa']}` };
  if (options.json !== undefined) headers['content-type'] = 'application/json';
  const response = await fetch(`${panel}/api/admin${url}`, { method, headers, body: options.json === undefined ? undefined : JSON.stringify(options.json) });
  // biome-ignore lint/suspicious/noExplicitAny: each test reads the answer of a different route.
  return { status: response.status, body: (await response.json()) as any };
}

async function auditLines(): Promise<Array<Record<string, unknown>>> {
  const dir = path.join(fx.config.configDir, 'auditoria');
  const files = (await readdir(dir)).filter((name) => name.endsWith('.jsonl')).sort();
  return (await Promise.all(files.map((file) => readFile(path.join(dir, file), 'utf8'))))
    .join('')
    .trimEnd()
    .split('\n')
    .map((line) => JSON.parse(line) as Record<string, unknown>);
}

before(async () => {
  fx = await createFixture();
  tokens['jefa'] = await fx.users.create({ user: 'jefa', name: 'Jefa de Sistemas', email: 'jefa@test.local', role: 'admin', projects: ['*'], validDays: 30 });
  // The routers and the service hold the same configuration, as in the server: a change in hot shows in both.
  Object.assign(fx.config, { port: 8787, admin: { enabled: true, host: '127.0.0.1', port: 0 } });
  const app = createHttpApp(fx.service, fx.users, fx.config, {});
  const listening = listenPanel(app, fx.config);
  assert.ok(listening);
  server = listening;
  if (!server.listening) await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  panel = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  await fx.cleanup();
});

test('la API guarda y devuelve los datos de la persona; la solicitud va a la auditoría del alta y un revisor no recibe teléfono, cargo ni área (criterio 1)', async () => {
  const created = await call('POST', '/users', {
    json: {
      usuario: 'rvera',
      nombre: 'Rosa Vera',
      email: 'rvera@test.local',
      rol: 'revisor',
      proyectos: ['ERP'],
      dias: 30,
      datos: { cargo: 'Analista de calidad', area: 'calidad', telefono: '099 555 0123', responsable: 'jefa', vinculo: 'interno' },
      solicitud: 'SOL-1042',
    },
  });
  assert.equal(created.status, 201, JSON.stringify(created.body));
  tokens['rvera'] = created.body.data.token;
  assert.deepEqual(
    created.body.data.usuario.datos,
    { cargo: 'Analista de calidad', area: 'Calidad', telefono: '099 555 0123', responsable: 'jefa' },
    'el área como la escribe la configuración; «interno» es el vínculo por omisión y no se guarda',
  );
  const line = (await auditLines()).findLast((record) => record['tool'] === 'crear_usuario');
  assert.deepEqual(line?.['cambios'], [{ clave: 'solicitud', antes: null, despues: 'SOL-1042' }], 'la solicitud queda en la auditoría del alta');
  assert.ok(!JSON.stringify(line).includes('099 555 0123'), 'el teléfono nunca va a la auditoría');

  const read = await call('GET', '/users/rvera');
  assert.equal(read.body.data.datos.telefono, '099 555 0123', 'el administrador ve el teléfono');
  const listed = (await call('GET', '/users')).body.data.find((user: { user: string }) => user.user === 'rvera');
  assert.equal(listed.datos.area, 'Calidad', 'y la lista lo trae, para filtrar por área');

  const own = await call('GET', '/users/rvera', { token: tokens['rvera'] });
  assert.equal(own.status, 200, JSON.stringify(own.body));
  assert.deepEqual(own.body.data.datos, { responsable: 'jefa' }, 'un revisor, aun de sí mismo, no recibe teléfono, cargo ni área');

  const changed = await call('PATCH', '/users/rvera', { json: { datos: { cargo: 'Líder de calidad', telefono: null } } });
  assert.equal(changed.status, 200, JSON.stringify(changed.body));
  assert.deepEqual(
    changed.body.data.datos,
    { cargo: 'Líder de calidad', area: 'Calidad', responsable: 'jefa' },
    'un cambio toca solo lo que nombra; null lo quita',
  );

  const wrong = await call('PATCH', '/users/rvera', { json: { datos: { area: 'Ventas', telefono: 'llamar' } } });
  assert.equal(wrong.status, 400);
  assert.equal(wrong.body.error.details.problemas[0].campo, 'area');
  assert.match(wrong.body.error.details.problemas[0].mensaje, /Elija un área de la lista: Desarrollo, Soporte, Calidad/);
  const self = await call('PATCH', '/users/rvera', { json: { datos: { responsable: 'rvera' } } });
  assert.deepEqual([self.status, self.body.error.details.problemas[0].campo], [400, 'responsable'], 'nadie responde por su propio acceso');
});

test('con «trabaja hasta», crear o renovar no deja la cuenta vencer después de ese día, y cambiar el vencimiento más allá se rechaza (criterio 2)', async () => {
  const last = dayFromNow(10);
  const { usuario } = await fx.service.createUser(ADMIN, {
    user: 'pasante',
    name: 'Pedro Pasante',
    email: 'pasante@test.local',
    role: 'lector',
    projects: ['ERP'],
    validDays: 180,
    datos: { vinculo: 'temporal', fin_acceso: last },
  });
  assert.equal(usuario.expires, new Date(`${last}T23:59:59.000`).toISOString(), 'vence al terminar su último día, no a los 180 días');
  assert.ok(
    fx.users.expiringSoon(14).some((user) => user.user === 'pasante'),
    'y el aviso de vencimiento lo incluye 14 días antes',
  );

  const { usuario: renewed } = await fx.service.renewToken(ADMIN, 'pasante', 365);
  assert.equal(renewed.expires, new Date(`${last}T23:59:59.000`).toISOString(), 'renovar tampoco lo pasa');

  await assert.rejects(fx.service.updateUser(ADMIN, 'pasante', { expires: new Date(Date.now() + 60 * DAY).toISOString() }), (error: KbError) => {
    assert.equal(error.code, 'INVALID_ARGUMENT');
    assert.match(error.message, new RegExp(`no puede vencer después del ${last}`));
    return true;
  });
  const earlier = await fx.service.updateUser(ADMIN, 'pasante', { datos: { fin_acceso: dayFromNow(5) } });
  assert.equal(earlier.expires, new Date(`${dayFromNow(5)}T23:59:59.000`).toISOString(), 'adelantar el último día adelanta el vencimiento');

  await assert.rejects(
    fx.service.createUser(ADMIN, {
      user: 'otro',
      name: 'Otro Proveedor',
      email: 'otro@test.local',
      role: 'lector',
      projects: ['ERP'],
      validDays: 30,
      datos: { vinculo: 'proveedor' },
    }),
    /lleva el último día que trabaja/,
  );
  await assert.rejects(
    fx.service.createUser(ADMIN, {
      user: 'otro',
      name: 'Otro Proveedor',
      email: 'otro@test.local',
      role: 'lector',
      projects: ['ERP'],
      validDays: 30,
      datos: { vinculo: 'proveedor', fin_acceso: dayFromNow(-1) },
    }),
    /ya pasó/,
  );
  const staff = await fx.service.updateUser(ADMIN, 'pasante', { datos: { vinculo: 'interno' } });
  assert.equal(staff.datos, undefined, 'personal de la empresa: sin último día');

  // A last day that already passed, written by hand: renewing would give a token born expired.
  await fx.service.updateUser(ADMIN, 'pasante', { datos: { vinculo: 'proveedor', fin_acceso: dayFromNow(3) } });
  const later = await openService(fx, { now: () => new Date(Date.now() + 10 * DAY) });
  await assert.rejects(later.renewToken(ADMIN, 'pasante', 30), /terminó el .*cámbielo antes de renovar/);
});

test('revocar una cuenta borra su teléfono: estaba para entregarle el acceso (SC-2026-049, decisión al implementar)', async () => {
  await fx.service.createUser(ADMIN, {
    user: 'tvaca',
    name: 'Tomás Vaca',
    email: 'tvaca@test.local',
    role: 'lector',
    projects: ['ERP'],
    validDays: 30,
    datos: { telefono: '0991234567', cargo: 'Soporte N1' },
  });
  const revoked = await fx.service.revokeUser(ADMIN, 'tvaca');
  assert.deepEqual(revoked.datos, { cargo: 'Soporte N1' });
});

test('la ficha de un proyecto y la de un documento validan sus campos nuevos: un valor fuera de la lista se rechaza con las opciones (criterio 3)', async () => {
  const created = await call('POST', '/projects', {
    json: {
      codigo: 'CAS',
      nombre: 'Casa de valores',
      descripcion: 'El sistema de la casa de valores',
      responsable: 'jefa',
      area: 'soporte',
      criticidad: 'alta',
      etapa: 'mantenimiento',
      en_uso_desde: '2019-04-01',
    },
  });
  assert.equal(created.status, 201, JSON.stringify(created.body));
  const card = await fx.service.get(ADMIN, { id: 'PRY-CAS' });
  assert.deepEqual(
    [
      card.frontmatter['responsables'],
      card.frontmatter['area'],
      card.frontmatter['criticidad'],
      card.frontmatter['estado_proyecto'],
      card.frontmatter['en_uso_desde'],
    ],
    [['[[USR-jefa]]'], 'Soporte', 'alta', 'mantenimiento', '2019-04-01'],
  );

  const urgent = await call('POST', '/projects', { json: { codigo: 'URG', nombre: 'Urgente', descripcion: 'Un proyecto de prueba', criticidad: 'urgente' } });
  assert.equal(urgent.status, 422, 'no cumple el esquema del vault');
  assert.deepEqual(urgent.body.error.details.problemas, [{ field: 'criticidad', message: 'valor no permitido; opciones: alta, media, baja' }]);
  const sales = await call('POST', '/projects', { json: { codigo: 'URG', nombre: 'Urgente', descripcion: 'Un proyecto de prueba', area: 'Ventas' } });
  assert.deepEqual([sales.status, sales.body.error.details.problemas[0].campo], [400, 'area']);

  const edit = async (id: string, campo: string, valor: unknown) => {
    const entry = await fx.service.get(ADMIN, { id });
    return call('PATCH', `/entries/${id}`, { json: { expected_version: entry.version, operaciones: [{ op: 'set_field', campo, valor }] } });
  };
  assert.equal((await edit('PRY-CAS', 'criticidad', 'media')).status, 200, 'se cambia como cualquier campo de la ficha');
  const stage = await edit('PRY-CAS', 'estado_proyecto', 'cerrado');
  assert.deepEqual([stage.status, stage.body.error.details.problemas[0].message], [422, 'valor no permitido; opciones: activo, mantenimiento, retirado']);
  assert.equal((await edit('PRY-CAS', 'area', 'Ventas')).status, 400, 'el área, una de la configuración');

  const doc = await fx.service.registerDocument(ADMIN, {
    project: 'ERP',
    fileName: 'manual-de-uso.pdf',
    bytes: PDF('manual'),
    clase: 'manual',
    responsable: 'jefa',
    revisar_el: '2099-01-31',
  });
  const document = await fx.service.get(ADMIN, { id: doc.id });
  assert.deepEqual(
    [document.frontmatter['clase'], document.frontmatter['responsable'], document.frontmatter['revisar_el']],
    ['manual', '[[USR-jefa]]', '2099-01-31'],
  );
  const kind = await edit(doc.id, 'clase', 'folleto');
  assert.deepEqual(
    [kind.status, kind.body.error.details.problemas[0].message],
    [422, 'valor no permitido; opciones: manual, contrato, tecnico, acta, pruebas'],
  );
  assert.equal((await edit(doc.id, 'responsable', 'nadie')).status, 400, 'lo mantiene al día una persona de la base');
  assert.equal((await edit(doc.id, 'revisar_el', '31/01/2099')).status, 422);
  await assert.rejects(
    fx.service.registerDocument(ADMIN, { project: 'ERP', fileName: 'acta.pdf', bytes: PDF('acta'), clase: 'minuta' }),
    /no cumple el esquema/,
  );
});

test('un documento con «revisar el» vencido aparece en Inicio y en Salud; uno futuro o sin fecha, no (criterio 4)', async () => {
  const due = await fx.service.registerDocument(ADMIN, {
    project: 'ERP',
    fileName: 'contrato.pdf',
    bytes: PDF('contrato'),
    clase: 'contrato',
    revisar_el: dayFromNow(-1),
  });
  await fx.service.registerDocument(ADMIN, { project: 'ERP', fileName: 'pruebas.pdf', bytes: PDF('pruebas'), revisar_el: dayFromNow(30) });
  await fx.service.registerDocument(ADMIN, { project: 'ERP', fileName: 'sin-fecha.pdf', bytes: PDF('sin fecha') });
  const health = await fx.service.healthReport(ADMIN, { force: true });
  assert.deepEqual(health.documentos_para_revisar, [due.id]);
  const status = await fx.service.vaultStatus(ADMIN);
  assert.equal(status.documentos_para_revisar, 1, 'Inicio lo cuenta');
  const limited = await fx.service.vaultStatus(actor('otra-jefa', 'admin', ['CAS']));
  assert.equal(limited.documentos_para_revisar, 0, 'de los proyectos de quien mira');
});

test('«Quién puede verlo» es la confidencialidad: cambiarla desde el panel pide la propuesta aprobada (criterio 5)', async () => {
  const doc = await fx.service.registerDocument(ADMIN, { project: 'ERP', fileName: 'confidencial.pdf', bytes: PDF('confidencial') });
  const entry = await fx.service.get(ADMIN, { id: doc.id });
  assert.equal(entry.frontmatter['confidencialidad'], 'interna', 'todo documento nace interno');
  const changed = await call('PATCH', `/entries/${doc.id}`, {
    json: { expected_version: entry.version, operaciones: [{ op: 'set_field', campo: 'confidencialidad', valor: 'restringida' }] },
  });
  assert.deepEqual([changed.status, changed.body.error.code, changed.body.error.sugerencia], [422, 'SENSITIVE_CHANGE', 'proponer_restringir']);
});

test('las áreas salen de la configuración y se cambian desde el panel, en caliente (criterio 6)', async () => {
  await writeFile(path.join(fx.config.configDir, 'kb.config.json'), JSON.stringify({ vaultDir: fx.config.vaultDir }));
  assert.deepEqual((await call('GET', '/config')).body.data.areas, ['Desarrollo', 'Soporte', 'Calidad', 'Infraestructura', 'Producto', 'Proyectos']);
  const changed = await fx.service.changeServerConfig(ADMIN, { areas: ['Desarrollo', 'Operaciones'] }, {});
  assert.deepEqual(changed.aplicadas, ['areas']);
  assert.deepEqual((await call('GET', '/config')).body.data.areas, ['Desarrollo', 'Operaciones'], 'el panel ve las nuevas sin reiniciar');
  await fx.service.createUser(ADMIN, { user: 'oscar', name: 'Óscar Operador', email: 'oscar@test.local', role: 'lector', projects: ['ERP'], validDays: 30 });
  const ops = await call('PATCH', '/users/oscar', { json: { datos: { area: 'operaciones' } } });
  assert.equal(ops.body.data.datos.area, 'Operaciones', JSON.stringify(ops.body));
  const repeated = await fx.service.changeServerConfig(ADMIN, { areas: ['Soporte', 'soporte'] }, {}).catch((error: KbError) => error);
  assert.ok(repeated instanceof KbError && repeated.code === 'INVALID_ARGUMENT', 'sin áreas repetidas');
  await fx.service.changeServerConfig(ADMIN, { areas: null }, {});
  assert.equal(fx.config.areas.length, 6, 'null vuelve a las seis de siempre');
});

test('«Trabaja hasta» corta también la contraseña, la sesión del panel y los tokens ya emitidos; la sesión no trae teléfono, cargo ni área (revisión de seguridad)', async () => {
  const today = dayFromNow(0);
  const lastInstant = new Date(`${today}T23:59:59.000`);
  let clock = new Date(lastInstant.getTime() - 60_000);
  const accounts = new MemoryAccounts((user) => fx.users.list().some((record) => record.user === user && record.active));
  const service = await openService(fx, { accounts, passwords: new PasswordHasher(4, { N: 2 ** 10, r: 8, p: 1, keylen: 64 }), now: () => clock });
  const { token } = await fx.service.createUser(ADMIN, {
    user: 'lproveedor',
    name: 'Luis Proveedor',
    email: 'lproveedor@test.local',
    role: 'revisor',
    projects: ['ERP'],
    validDays: 30,
    datos: { telefono: '0991112233', cargo: 'Consultor', area: 'Soporte', vinculo: 'proveedor', fin_acceso: today },
  });
  const { contrasena } = await service.setTemporaryPassword(ADMIN, 'lproveedor', '127.0.0.1');
  const session = await service.signIn({ user: 'lproveedor', password: contrasena, address: '127.0.0.1' });
  assert.deepEqual(session.usuario.datos, { vinculo: 'proveedor', fin_acceso: today }, 'la sesión no trae teléfono, cargo ni área');
  assert.ok(await service.panelSession(session.token), 'su último día todavía no terminó');
  assert.equal(fx.users.verify(token ?? '', clock)?.user, 'lproveedor');

  clock = new Date(lastInstant.getTime() + 1000);
  assert.equal(await service.panelSession(session.token), undefined, 'terminado su último día, la sesión abierta deja de servir');
  await assert.rejects(
    service.signIn({ user: 'lproveedor', password: contrasena, address: '127.0.0.1' }),
    (error: KbError) => error.code === 'INVALID_CREDENTIALS',
  );
  assert.equal(fx.users.verify(token ?? '', clock), undefined, 'y el token');
});

test('un último día escrito a mano que no es una fecha corta el acceso en vez de levantar el límite; uno para el personal de la empresa se rechaza; teléfono y textos con caracteres invisibles, también (revisión de seguridad)', async () => {
  const record = {
    user: 'mano',
    name: 'Escrito a mano',
    email: 'mano@test.local',
    role: 'lector',
    projects: ['ERP'],
    tokenSha256: 'b'.repeat(64),
    created: '2026-12-01T15:00:00.000Z',
    expires: '2099-01-01T00:00:00.000Z',
    active: true,
  };
  const { users, unreadable } = readRecords([
    { ...record, datos: { vinculo: 'proveedor', fin_acceso: '2099-13-45' } },
    { ...record, user: 'mano2', datos: { vinculo: 'proveedor', fin_acceso: '2099-02-30' } },
    { ...record, user: 'mano3', datos: { vinculo: 'externo' } },
  ]);
  assert.deepEqual([users.length, unreadable.length], [0, 3], 'quedan aparte y nunca autentican');
  assert.equal(accessEnded({ fin_acceso: '2099-13-45' }, new Date()), true);
  assert.equal(cappedExpiry(new Date('2099-01-01T00:00:00Z'), { fin_acceso: 'nunca' }).getTime(), 0);

  const staff = await call('PATCH', '/users/oscar', { json: { datos: { fin_acceso: dayFromNow(20) } } });
  assert.deepEqual(
    [staff.status, staff.body.error?.details.problemas[0].campo],
    [400, 'fin_acceso'],
    'sin vínculo de proveedor o temporal no lleva último día',
  );
  const phone = await call('PATCH', '/users/oscar', { json: { datos: { telefono: '0991\n234567' } } });
  assert.equal(phone.status, 400, 'un salto de línea no es un teléfono');
  const hidden = await call('PATCH', '/users/oscar', { json: { datos: { cargo: 'Jefe‮ de area' } } });
  assert.equal(hidden.status, 400, 'ni un cargo con una marca que da vuelta el texto');
});
