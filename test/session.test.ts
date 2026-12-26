import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import type { Response } from 'express';
import { DatabaseError } from '../src/access/db.ts';
import { PasswordHasher } from '../src/access/passwords.ts';
import { base32Decode, totpAt } from '../src/access/totp.ts';
import type { KbConfig } from '../src/config.ts';
import { createHttpApp, listenPanel } from '../src/http/app.ts';
import { sendDatabaseFailure } from '../src/http/errors.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import type { SupervisorLink } from '../src/supervisor/protocol.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';
import { MemoryAccounts } from './memory-accounts.ts';

/** Signing in to the panel with a password (ADR-023): sessions, their channel and what a temporary password allows. */

const FAST = { N: 2 ** 10, r: 8, p: 1, keylen: 64 };
const PUBLIC_URL = 'https://kb.test:8787';
/** The administrator of the fixture as an actor: a link records who issued it, a user that exists. */
const ADMIN_JEFA = actor('jefa', 'admin');

let fx: Fixture;
let accounts: MemoryAccounts;
let service: KnowledgeService;
let panel: string;
let mcp: string;
let filePanel: string;
let adminToken: string;
const servers: Server[] = [];
let changes = 0;

interface Answer {
  status: number;
  headers: Headers;
  // biome-ignore lint/suspicious/noExplicitAny: each test reads the answer of a different route.
  body: any;
}

async function open(server: Server | undefined): Promise<string> {
  assert.ok(server);
  servers.push(server);
  if (!server.listening) await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

async function call(method: string, url: string, options: { token?: string; json?: unknown; base?: string } = {}): Promise<Answer> {
  const headers: Record<string, string> = { accept: 'application/json, text/event-stream' };
  if (options.token) headers['authorization'] = `Bearer ${options.token}`;
  if (options.json !== undefined) headers['content-type'] = 'application/json';
  const response = await fetch(`${options.base ?? panel}${url}`, {
    method,
    headers,
    body: options.json === undefined ? undefined : JSON.stringify(options.json),
  });
  const text = await response.text();
  return {
    status: response.status,
    headers: response.headers,
    body: response.headers.get('content-type')?.includes('application/json') ? JSON.parse(text) : text,
  };
}

const signIn = (usuario: string, contrasena: string) => call('POST', '/api/admin/session', { json: { usuario, contrasena } });

/** Sets up the second factor of the session's owner, as the panel does; returns the new full session and the backup codes. */
async function setUpSecondFactor(token: string): Promise<{ token: string; codes: string[] }> {
  const setup = await call('POST', '/api/admin/me/segundo-factor', { token });
  assert.equal(setup.status, 200, JSON.stringify(setup.body));
  const codigo = totpAt(base32Decode(setup.body.data.clave), new Date());
  const confirmed = await call('POST', '/api/admin/me/segundo-factor/confirmar', { token, json: { codigo } });
  assert.equal(confirmed.status, 200, JSON.stringify(confirmed.body));
  return { token: confirmed.body.data.token, codes: confirmed.body.data.codigos_respaldo };
}

/**
 * A full session of `user`: a temporary password, the first sign-in, the change it asks for and, for a
 * reviewer or an administrator, the second factor its role requires (a previous one is removed first).
 */
async function fullSession(user: string, nueva = `una frase propia y larga, la ${++changes}`): Promise<string> {
  await service.removeSecondFactor(ADMIN, user, { address: 'prueba' }).catch(() => undefined);
  const { contrasena } = await service.setTemporaryPassword(ADMIN, user, 'prueba');
  const first = await signIn(user, contrasena);
  assert.equal(first.status, 201, JSON.stringify(first.body));
  const changed = await call('PUT', '/api/admin/me/contrasena', { token: first.body.data.token, json: { actual: contrasena, nueva } });
  assert.equal(changed.status, 200, JSON.stringify(changed.body));
  if (!changed.body.data.configurar_segundo_factor) return changed.body.data.token;
  const { token, codes } = await setUpSecondFactor(changed.body.data.token);
  backupCodes.set(user, codes);
  return token;
}

/** The backup codes of each one's second factor: a session confirms with one (a code of the app is used once per 30 s). */
const backupCodes = new Map<string, string[]>();

/** Confirms the session of `user` with the second factor, as an operation of high risk asks (SC-2026-016). */
async function confirm(token: string, user: string): Promise<void> {
  const codigo = backupCodes.get(user)?.pop();
  assert.ok(codigo, `${user} no tiene códigos de respaldo`);
  const confirmed = await call('POST', '/api/admin/me/confirmar', { token, json: { codigo } });
  assert.equal(confirmed.status, 200, JSON.stringify(confirmed.body));
}

before(async () => {
  fx = await createFixture();
  adminToken = await fx.users.create({ user: 'jefa', name: 'Jefa de Sistemas', email: 'jefa@test.local', role: 'admin', projects: ['*'], validDays: 30 });
  await fx.users.create({ user: 'rita', name: 'Rita Revisora', email: 'rita@test.local', role: 'revisor', projects: ['ERP'], validDays: 30 });
  await fx.users.create({ user: 'luis', name: 'Luis Lector', email: 'luis@test.local', role: 'lector', projects: ['ERP'], validDays: 30 });
  accounts = new MemoryAccounts((user) => fx.users.list().some((record) => record.user === user && record.active));
  service = await openService(fx, { accounts, passwords: new PasswordHasher(4, FAST), config: { ...fx.config, publicUrl: PUBLIC_URL } });
  const config: KbConfig = { ...fx.config, publicUrl: PUBLIC_URL, port: 8787, admin: { enabled: true, host: '127.0.0.1', port: 0 } };
  const app = createHttpApp(service, fx.users, config);
  panel = await open(listenPanel(app, config));
  mcp = await open(app.listen(0, '127.0.0.1'));
  const fileApp = createHttpApp(fx.service, fx.users, config);
  filePanel = await open(listenPanel(fileApp, config));
});

after(async () => {
  await Promise.all(servers.map((server) => new Promise<void>((resolve) => server.close(() => resolve()))));
  await fx.cleanup();
});

test('con usuarios.json el panel sigue entrando con el token y no hay inicio de sesión con contraseña', async () => {
  assert.deepEqual((await call('GET', '/api/admin/session', { base: filePanel })).body, { ok: true, data: { modo: 'token' } });
  const refused = await call('POST', '/api/admin/session', { base: filePanel, json: { usuario: 'jefa', contrasena: 'lo que sea de largo' } });
  assert.deepEqual([refused.status, refused.body.error.code], [501, 'NOT_CONFIGURED']);
  assert.equal((await call('GET', '/api/admin/me', { base: filePanel, token: adminToken })).status, 200);
});

test('con la base, la contraseña temporal abre una sesión que solo sirve para cambiarla; después, una completa', async () => {
  assert.deepEqual((await call('GET', '/api/admin/session')).body, { ok: true, data: { modo: 'contrasena' } });
  const { contrasena } = await service.setTemporaryPassword(ADMIN, 'jefa', 'prueba');
  const wrong = await signIn('jefa', 'no es la contraseña');
  assert.deepEqual([wrong.status, wrong.body.error.code, wrong.body.error.message], [401, 'INVALID_CREDENTIALS', 'Usuario o contraseña incorrectos']);
  const invalid = await call('POST', '/api/admin/session', { json: { usuario: 'jefa' } });
  assert.deepEqual([invalid.status, invalid.body.error.code], [400, 'INVALID_ARGUMENT']);

  const first = await signIn('jefa', contrasena);
  assert.equal(first.status, 201);
  const temporary = first.body.data.token as string;
  assert.match(temporary, /^kbp_[\w-]{43}$/);
  assert.deepEqual([first.body.data.debe_cambiar, first.body.data.usuario.user], [true, 'jefa']);
  assert.equal(first.headers.get('cache-control'), 'no-store');

  assert.equal((await call('GET', '/api/admin/me', { token: temporary })).status, 200);
  const blocked = await call('GET', '/api/admin/users', { token: temporary });
  assert.deepEqual([blocked.status, blocked.body.error.code], [403, 'PASSWORD_CHANGE_REQUIRED']);
  const short = await call('PUT', '/api/admin/me/contrasena', { token: temporary, json: { actual: contrasena, nueva: 'corta' } });
  assert.deepEqual([short.status, short.body.error.details.problemas[0].campo], [400, 'nueva']);

  const changed = await call('PUT', '/api/admin/me/contrasena', { token: temporary, json: { actual: contrasena, nueva: 'la del sistema es larga' } });
  assert.equal(changed.status, 200, JSON.stringify(changed.body));
  const enrolling = changed.body.data.token as string;
  assert.deepEqual([changed.body.data.debe_cambiar, changed.body.data.configurar_segundo_factor], [false, true]);
  assert.equal((await call('GET', '/api/admin/me', { token: temporary })).status, 401, 'la sesión temporal se cerró');
  const noFactor = await call('GET', '/api/admin/users', { token: enrolling });
  assert.deepEqual([noFactor.status, noFactor.body.error.code], [403, 'SECOND_FACTOR_REQUIRED'], 'un administrador sin segundo factor solo puede configurarlo');
  const { token, codes } = await setUpSecondFactor(enrolling);
  assert.equal(codes.length, 10);
  assert.equal((await call('GET', '/api/admin/users', { token })).status, 200);

  const withoutCode = await signIn('jefa', 'la del sistema es larga');
  assert.deepEqual([withoutCode.status, withoutCode.body.error.code], [401, 'TOTP_REQUIRED']);
  const withBackup = await call('POST', '/api/admin/session', { json: { usuario: 'jefa', contrasena: 'la del sistema es larga', codigo: codes[0] } });
  assert.equal(withBackup.status, 201, JSON.stringify(withBackup.body));
  const reused = await call('POST', '/api/admin/session', { json: { usuario: 'jefa', contrasena: 'la del sistema es larga', codigo: codes[0] } });
  assert.deepEqual([reused.status, reused.body.error.code], [401, 'INVALID_CREDENTIALS']);

  const out = await call('DELETE', '/api/admin/session', { token });
  assert.deepEqual([out.status, out.body.data], [200, { cerrada: true }]);
  assert.equal((await call('GET', '/api/admin/me', { token })).status, 401);
});

test('cada token en su canal: el kb_ ya no abre el panel y una sesión kbp_ no abre /mcp ni la API de documentos', async () => {
  assert.equal((await call('GET', '/api/admin/me', { token: adminToken })).status, 401, 'con la base, el panel es solo con contraseña');
  const session = await fullSession('jefa', 'otra del sistema, larga');
  const rpc = { jsonrpc: '2.0', id: 1, method: 'tools/list', params: {} };
  assert.equal((await call('POST', '/mcp', { base: mcp, token: session, json: rpc })).status, 401);
  assert.equal((await call('GET', '/api/documents?project=ERP', { base: mcp, token: session })).status, 401);
  assert.equal((await call('POST', '/mcp', { base: mcp, token: adminToken, json: rpc })).status, 200, 'el kb_ sigue sirviendo a los agentes');
});

test('cinco fallos frenan el nombre con 429 y Retry-After; el administrador da contraseñas, ve la cuenta y desbloquea; un revisor no', async () => {
  for (let index = 0; index < 5; index++) assert.equal((await signIn('rita', `equivocada ${index}`)).status, 401);
  const locked = await signIn('rita', 'cualquiera');
  assert.deepEqual([locked.status, locked.body.error.code], [429, 'ACCOUNT_LOCKED']);
  // The minute counts from the last failure: on a slow machine a second or two have already gone.
  const wait = Number(locked.headers.get('retry-after'));
  assert.ok(wait > 50 && wait <= 60, `Retry-After ${wait}`);
  assert.equal(wait, locked.body.error.details.reintentar_en_segundos, 'la cabecera dice lo mismo que el cuerpo');

  const admin = await fullSession('jefa', 'la tercera del sistema');
  const status = await call('GET', '/api/admin/users/rita/cuenta', { token: admin });
  assert.deepEqual([status.body.data.contrasena, status.body.data.fallos, Boolean(status.body.data.bloqueo)], ['ninguna', 5, true]);
  const unlocked = await call('POST', '/api/admin/users/rita/desbloquear', { token: admin });
  assert.deepEqual([unlocked.status, unlocked.body.data], [200, { usuario: 'rita', desbloqueado: true }]);
  // Giving a password is of high risk (SC-2026-016): without a confirmed session, 403 with what to do.
  const unconfirmed = await call('POST', '/api/admin/users/rita/contrasena', { token: admin });
  assert.deepEqual([unconfirmed.status, unconfirmed.body.error.code, unconfirmed.body.error.sugerencia], [403, 'CONFIRMATION_REQUIRED', 'confirmar']);
  const wrong = await call('POST', '/api/admin/me/confirmar', { token: admin, json: { codigo: '000000' } });
  assert.deepEqual([wrong.status, wrong.body.error.code], [401, 'INVALID_CREDENTIALS'], 'un código equivocado no termina la sesión: 401 por el código');
  await confirm(admin, 'jefa');
  const given = await call('POST', '/api/admin/users/rita/contrasena', { token: admin });
  assert.equal(given.status, 200);
  assert.match(given.body.data.contrasena, /^[\w]{4}(-[\w]{4}){3}$/);

  const rita = await fullSession('rita');
  const own = await call('GET', '/api/admin/users/rita/cuenta', { token: rita });
  assert.deepEqual([own.body.data.segundo_factor, own.body.data.codigos_respaldo], ['activo', 10]);
  const notHers = await call('DELETE', '/api/admin/users/jefa/segundo-factor', { token: rita });
  assert.deepEqual([notHers.status, notHers.body.error.code], [403, 'FORBIDDEN']);
  const forbidden = await call('POST', '/api/admin/users/luis/contrasena', { token: rita });
  assert.deepEqual([forbidden.status, forbidden.body.error.code], [403, 'FORBIDDEN']);
  assert.equal((await call('GET', '/api/admin/users/rita/cuenta', { token: rita })).status, 200, 'la propia, sí');

  const { contrasena } = await service.setTemporaryPassword(ADMIN, 'luis', 'prueba');
  const reader = await signIn('luis', contrasena);
  assert.equal(reader.status, 201, 'un lector puede tener contraseña');
  // With a temporary password, only its change (ADR-023): the kit waits for it too (SC-2026-033).
  const waiting = await call('GET', '/api/admin/me/kit', { token: reader.body.data.token });
  assert.deepEqual([waiting.status, waiting.body.error.code], [403, 'PASSWORD_CHANGE_REQUIRED']);
});

test('un lector y un contribuidor entran al panel solo a su cuenta: la ven, cambian su contraseña y descargan el kit; cualquier otra ruta les responde 403 (SC-2026-033)', async () => {
  await fx.users.create({ user: 'carla', name: 'Carla Contribuidora', email: 'carla@test.local', role: 'contribuidor', projects: ['ERP'], validDays: 30 });
  for (const [index, user] of ['luis', 'carla'].entries()) {
    // A password never holds the user's name (the server's policy).
    const first = `la frase número ${index} para el panel`;
    let token = await fullSession(user, first);
    const me = await call('GET', '/api/admin/me', { token });
    assert.deepEqual([me.status, me.body.data.user], [200, user], 'su cuenta');
    const info = await call('GET', '/api/admin/me/kit/info', { token });
    // Without the OAuth of the database in this service, Claude Code enters with the token.
    assert.deepEqual([info.status, info.body.data.servidor, info.body.data.modo], [200, PUBLIC_URL, 'token']);
    const kit = await call('GET', '/api/admin/me/kit', { token });
    assert.equal(kit.status, 200);
    assert.equal(kit.headers.get('content-type'), 'application/zip');
    assert.equal(kit.headers.get('content-disposition'), `attachment; filename="${info.body.data.archivo}"`);

    const refused: Array<[string, string]> = [
      // GET /config is open to them since SC-2026-053: the constants of the panel for the filters of «Consulta».
      ['GET', '/api/admin/entries'],
      ['GET', '/api/admin/proposals'],
      ['GET', '/api/admin/verification/queue'],
      ['GET', '/api/admin/grafos'],
      ['GET', '/api/admin/kit'],
      ['GET', '/api/admin/status'],
      ['GET', `/api/admin/users/${user}/cuenta`],
      ['POST', '/api/admin/me/confirmar'],
      ['GET', '/api/admin/oauth/clients'],
      ['GET', '/api/admin/sessions/recent'],
      ['DELETE', `/api/admin/users/${user}/segundo-factor`],
    ];
    for (const [method, route] of refused) {
      const answer = await call(method, route, { token, ...(method === 'POST' ? { json: {} } : {}) });
      assert.deepEqual(
        [answer.status, answer.body.error?.code, answer.body.error?.message],
        [403, 'FORBIDDEN', 'El panel es para revisores y administradores: con su rol, solo su cuenta'],
        `${method} ${route}`,
      );
    }

    // Since SC-2026-026, from «Mi cuenta» too: its account, its second factor, its sessions and what is its own.
    const account = await call('GET', '/api/admin/me/cuenta', { token });
    assert.deepEqual([account.status, account.body.data.segundo_factor, account.body.data.segundo_factor_obligatorio], [200, 'ninguno', false]);
    const elsewhere = (await signIn(user, first)).body.data.token;
    const enrolled = await setUpSecondFactor(token);
    token = enrolled.token;
    assert.equal((await call('GET', '/api/admin/me', { token: elsewhere })).status, 401, 'activarlo cierra las demás sesiones');
    const renewed = await call('POST', '/api/admin/me/segundo-factor/codigos', { token, json: { contrasena: first, codigo: enrolled.codes[0] } });
    assert.equal(renewed.status, 200, JSON.stringify(renewed.body));
    assert.equal(renewed.body.data.codigos_respaldo.length, 10);
    const other = (await signIn(user, first)).status;
    assert.equal(other, 401, 'con el segundo factor, la contraseña sola no abre sesión');
    const sessions = await call('GET', '/api/admin/me/sessions', { token });
    assert.deepEqual(
      sessions.body.data.sesiones.map((session: { actual: boolean }) => session.actual),
      [true],
    );
    const closed = await call('POST', '/api/admin/me/sessions/close-others', { token });
    assert.deepEqual([closed.status, closed.body.data], [200, { cerradas: 0 }]);
    for (const route of ['/api/admin/me/propuestas', '/api/admin/me/devueltas']) {
      assert.equal((await call('GET', route, { token })).status, 200, route);
    }
    const removed = await call('POST', '/api/admin/me/segundo-factor/quitar', {
      token,
      json: { contrasena: first, codigo: renewed.body.data.codigos_respaldo[0] },
    });
    assert.deepEqual([removed.status, removed.body.data], [200, { usuario: user, quitado: true }]);

    const changed = await call('PUT', '/api/admin/me/contrasena', { token, json: { actual: first, nueva: `otra frase, la ${index}, más larga todavía` } });
    assert.equal(changed.status, 200, JSON.stringify(changed.body));
    const out = await call('DELETE', '/api/admin/session', { token: changed.body.data.token });
    assert.ok(out.status < 300, `cierra su sesión: ${out.status}`);
  }
});

test('el administrador no se quita su propio segundo factor por la ruta de otro: 400 que lo manda a «Mi cuenta», sin contar un intento fallido (SC-2026-026)', async () => {
  const admin = await fullSession('jefa');
  const failures = (await accounts.failuresOf('jefa')).length;
  const own = await call('DELETE', '/api/admin/users/jefa/segundo-factor', { token: admin });
  assert.deepEqual([own.status, own.body.error.code], [400, 'INVALID_ARGUMENT']);
  assert.match(own.body.error.message, /desde «Mi cuenta»/);
  assert.equal((await accounts.failuresOf('jefa')).length, failures, 'no es un intento fallido');
});

test('el administrador quita el segundo factor de un revisor que perdió el teléfono: se le cierran las sesiones y al entrar configura uno nuevo', async () => {
  const admin = await fullSession('jefa', 'la cuarta del sistema');
  const rita = await fullSession('rita', 'la nueva de la revisora');
  await confirm(admin, 'jefa');
  const removed = await call('DELETE', '/api/admin/users/rita/segundo-factor', { token: admin });
  assert.deepEqual([removed.status, removed.body.data], [200, { usuario: 'rita', quitado: true }]);
  assert.equal((await call('GET', '/api/admin/me', { token: rita })).status, 401, 'sus sesiones se cerraron');
  const back = await signIn('rita', 'la nueva de la revisora');
  assert.deepEqual([back.status, back.body.data.configurar_segundo_factor], [201, true]);
  const blocked = await call('GET', '/api/admin/proposals', { token: back.body.data.token });
  assert.deepEqual([blocked.status, blocked.body.error.code], [403, 'SECOND_FACTOR_REQUIRED']);
});

test('si la base de cuentas no responde al verificar la sesión, el panel recibe 503 sin la dirección del servidor y la consola el motivo', async (t) => {
  const token = await fullSession('jefa');
  const logged = t.mock.method(console, 'error', () => undefined);
  const down = t.mock.method(accounts, 'session', async () => {
    throw new DatabaseError('kb_usuarios en 10.9.8.7:3306: no responde (ETIMEDOUT)', 'ETIMEDOUT');
  });
  const answer = await call('GET', '/api/admin/me', { token });
  assert.deepEqual([answer.status, answer.body.error.code, answer.headers.get('retry-after')], [503, 'DATABASE_UNAVAILABLE', '5']);
  assert.doesNotMatch(JSON.stringify(answer.body), /10\.9\.8\.7/, 'la dirección del servidor de bases no sale del servidor');
  assert.ok(logged.mock.calls.some((logCall) => String(logCall.arguments[0]).includes('10.9.8.7:3306: no responde (ETIMEDOUT)')));
  down.mock.restore();
  assert.equal((await call('GET', '/api/admin/me', { token })).status, 200, 'vuelta la base, la misma sesión sigue');
});

test('si la base de cuentas no responde al iniciar sesión, 503; un fallo que no es de la base al verificar, 500 con el motivo en la consola', async (t) => {
  const logged = t.mock.method(console, 'error', () => undefined);
  const down = t.mock.method(accounts, 'failuresFrom', async () => {
    throw new DatabaseError('kb_usuarios en 10.9.8.8:3306: no responde (ECONNRESET)', 'ECONNRESET');
  });
  const refused = await signIn('luis', 'una contraseña cualquiera');
  assert.deepEqual([refused.status, refused.body.error.code], [503, 'DATABASE_UNAVAILABLE']);
  down.mock.restore();

  const token = await fullSession('jefa');
  t.mock.method(accounts, 'session', async () => {
    throw new TypeError('se rompió otra cosa');
  });
  const broken = await call('GET', '/api/admin/me', { token });
  assert.deepEqual([broken.status, broken.body.error], [500, 'server_error']);
  assert.ok(logged.mock.calls.some((logCall) => String(logCall.arguments[0]).includes('error al verificar el token')));
});

test('la consola oye el mismo fallo de la base una vez por minuto, y un rechazo de la base no pide volver a intentar', (t) => {
  const logged = t.mock.method(console, 'error', () => undefined);
  const headers: Record<string, string> = {};
  const answers: unknown[] = [];
  const res = {
    locals: {},
    set(name: string, value: string) {
      headers[name] = value;
      return this;
    },
    status() {
      return this;
    },
    json(body: unknown) {
      answers.push(body);
      return this;
    },
  } as unknown as Response;
  const down = new DatabaseError('kb_usuarios en 10.9.8.9:3306: no responde (ETIMEDOUT)', 'ETIMEDOUT');
  sendDatabaseFailure(res, down, 1_000_000);
  sendDatabaseFailure(res, down, 1_030_000);
  assert.equal(logged.mock.callCount(), 1, 'el mismo, dentro del minuto: una vez');
  sendDatabaseFailure(res, down, 1_060_000);
  assert.equal(logged.mock.callCount(), 2, 'pasado el minuto, otra vez');
  assert.equal(headers['Retry-After'], '5');

  delete headers['Retry-After'];
  sendDatabaseFailure(res, new DatabaseError('kb_usuarios en 10.9.8.9:3306: acceso denegado al usuario kb_app', 'ER_ACCESS_DENIED_ERROR'), 1_061_000);
  assert.equal(logged.mock.callCount(), 3, 'otro fallo, aunque sea dentro del minuto');
  assert.equal(headers['Retry-After'], undefined);
  assert.match(JSON.stringify(answers.at(-1)), /no está disponible/);
});

/** The page to choose a new password, on the listener of `/mcp`: what a browser gets, as text. */
async function resetPage(method: 'GET' | 'POST', options: { code?: string; fields?: Record<string, string>; origin?: string } = {}) {
  const query = options.code === undefined ? '' : `?codigo=${encodeURIComponent(options.code)}`;
  const headers: Record<string, string> = options.fields ? { 'content-type': 'application/x-www-form-urlencoded' } : {};
  if (options.origin) headers['origin'] = options.origin;
  const response = await fetch(`${mcp}/cuenta/restablecer${method === 'GET' ? query : ''}`, {
    method,
    headers,
    body: options.fields ? new URLSearchParams(options.fields).toString() : undefined,
  });
  return { status: response.status, headers: response.headers, text: await response.text() };
}

const codeOf = (link: string) => new URL(link).searchParams.get('codigo') ?? '';

test('el administrador da desde el panel un enlace para elegir contraseña, con la dirección pública; un revisor no puede', async () => {
  const boss = await fullSession('jefa');
  await confirm(boss, 'jefa');
  const issued = await call('POST', '/api/admin/users/luis/restablecer', { token: boss, json: { segundo_factor: false } });
  assert.equal(issued.status, 201, JSON.stringify(issued.body));
  assert.match(issued.body.data.enlace, /^https:\/\/kb\.test:8787\/cuenta\/restablecer\?codigo=[A-Za-z0-9_-]{43}$/);
  assert.deepEqual([issued.body.data.usuario, issued.body.data.reinicia_segundo_factor], ['luis', false]);
  const withFactor = await call('POST', '/api/admin/users/luis/restablecer', { token: boss, json: { segundo_factor: true } });
  assert.equal(withFactor.body.data.reinicia_segundo_factor, true);
  const wrong = await call('POST', '/api/admin/users/luis/restablecer', { token: boss, json: { segundo_factor: 'sí' } });
  assert.deepEqual([wrong.status, wrong.body.error.code], [400, 'INVALID_ARGUMENT']);

  const reviewer = await fullSession('rita');
  const refused = await call('POST', '/api/admin/users/luis/restablecer', { token: reviewer, json: {} });
  assert.deepEqual([refused.status, refused.body.error.code], [403, 'FORBIDDEN']);
});

test('la página del enlace: el GET no lo gasta, una contraseña rechazada tampoco, el POST la guarda una vez, y nada se ejecuta en ella', async () => {
  const { enlace } = await service.issueReset(ADMIN_JEFA, 'luis', { withSecondFactor: false });
  const code = codeOf(enlace);

  for (let i = 0; i < 2; i++) {
    const shown = await resetPage('GET', { code });
    assert.equal(shown.status, 200, 'abrirlo, aunque sea dos veces (la vista previa de un chat), no lo gasta');
    assert.match(shown.headers.get('content-type') ?? '', /^text\/html/);
    const csp = shown.headers.get('content-security-policy') ?? '';
    assert.match(csp, /default-src 'none'/);
    assert.match(csp, /frame-ancestors 'none'/);
    assert.doesNotMatch(csp, /script-src/);
    assert.equal(shown.headers.get('x-frame-options'), 'DENY');
    assert.equal(shown.headers.get('cache-control'), 'no-store');
    // With no-referrer a browser sends the form with `Origin: null`, which the server refuses (seen in the browser).
    assert.equal(shown.headers.get('referrer-policy'), 'same-origin');
    assert.ok(shown.text.includes('<meta name="referrer" content="same-origin">'));
    assert.ok(shown.text.includes(`<input type="hidden" name="codigo" value="${code}">`));
    assert.ok(shown.text.includes('<form method="post" action="/cuenta/restablecer">'));
    assert.doesNotMatch(shown.text, /<script/i);
  }
  const missing = await resetPage('GET');
  assert.deepEqual([missing.status, /Falta el código del enlace/.test(missing.text)], [400, true]);
  const hostile = await resetPage('GET', { code: '"><script>alert(1)</script>' });
  assert.doesNotMatch(hostile.text, /<script>alert/, 'el código va escapado');
  assert.ok(hostile.text.includes('value="&#34;&#62;&#60;script&#62;alert(1)&#60;/script&#62;"'));

  const mismatch = await resetPage('POST', { fields: { codigo: code, nueva: 'una frase nueva y larga', repetida: 'otra frase distinta' } });
  assert.equal(mismatch.status, 400);
  assert.match(mismatch.text, /Las dos contraseñas no coinciden/);
  assert.ok(mismatch.text.includes(`value="${code}"`), 'el formulario conserva el código');
  const short = await resetPage('POST', { fields: { codigo: code, nueva: 'corta', repetida: 'corta' } });
  assert.equal(short.status, 400);
  assert.match(short.text, /role="alert"/);
  assert.ok(short.text.includes(`value="${code}"`));

  const foreign = await resetPage('POST', {
    fields: { codigo: code, nueva: 'el puente viejo del río, largo', repetida: 'el puente viejo del río, largo' },
    origin: 'https://otro.sitio',
  });
  assert.equal(foreign.status, 403, 'un formulario de otro sitio no llega');
  const anonymous = await resetPage('POST', {
    fields: { codigo: code, nueva: 'el puente viejo del río, largo', repetida: 'el puente viejo del río, largo' },
    origin: 'null',
  });
  assert.equal(anonymous.status, 403, 'ni uno que no dice de dónde viene');

  const saved = await resetPage('POST', {
    fields: { codigo: code, nueva: 'el puente viejo del río, largo', repetida: 'el puente viejo del río, largo' },
    origin: 'http://localhost:8787',
  });
  assert.equal(saved.status, 200, saved.text);
  assert.match(saved.text, /<h1>Contraseña guardada<\/h1>/);
  assert.equal((await signIn('luis', 'el puente viejo del río, largo')).status, 201, 'entra con la contraseña que eligió');
  const again = await resetPage('POST', { fields: { codigo: code, nueva: 'otra frase del puente, larga', repetida: 'otra frase del puente, larga' } });
  assert.deepEqual([again.status, /El enlace no es válido, venció o ya se usó/.test(again.text)], [400, true]);
});

test('sin las cuentas en la base la página no existe; muchas visitas desde una dirección se frenan', async () => {
  assert.equal((await fetch(`${filePanel}/cuenta/restablecer?codigo=x`)).status, 404);
  let status = 0;
  for (let i = 0; i < 25 && status !== 429; i++) status = (await resetPage('GET', { code: 'cualquiera' })).status;
  assert.equal(status, 429);
});

test('por HTTP, la sesión se estira con lo que la persona hace (x-kb-inactivo) y a los 30 minutos sin uso responde 401 (SC-2026-016)', async () => {
  let clock = new Date();
  const advance = (minutes: number) => {
    clock = new Date(clock.getTime() + minutes * 60_000);
  };
  const timed = await openService(fx, { accounts, passwords: new PasswordHasher(4, FAST), now: () => clock });
  const config: KbConfig = { ...fx.config, port: 8787, admin: { enabled: true, host: '127.0.0.1', port: 0 } };
  const base = await open(listenPanel(createHttpApp(timed, fx.users, config), config));
  await fx.users.create({ user: 'tina', name: 'Tina Revisora', email: 'tina@test.local', role: 'revisor', projects: ['ERP'], validDays: 30 });
  const tina = actor('tina', 'revisor');
  const { contrasena } = await timed.setTemporaryPassword(ADMIN, 'tina', 'prueba');
  await timed.changePassword(tina, { actual: contrasena, nueva: 'una frase de la revisora, larga', address: 'prueba' });
  const key = base32Decode((await timed.startSecondFactor(tina)).clave);
  const { token } = await timed.confirmSecondFactor(tina, { codigo: totpAt(key, clock), address: 'prueba' });
  const me = async (idle?: number) => {
    const headers: Record<string, string> = { authorization: `Bearer ${token}` };
    if (idle !== undefined) headers['x-kb-inactivo'] = String(idle);
    return (await fetch(`${base}/api/admin/me`, { headers })).status;
  };
  advance(20);
  assert.equal(await me(3), 200, 'la persona hizo clic hace 3 s: la sesión se estira');
  advance(25);
  assert.equal(await me(1500), 200, 'sigue abierta, pero un pedido que la página hace sola no la estira');
  assert.equal(await me(), 200, 'ni uno sin la cabecera');
  advance(5.1);
  assert.equal(await me(0), 401, 'a los 30 minutos sin uso, vence');
});

test('por HTTP, Inicio pide las sesiones del panel del último día con su dirección y quién no tiene el segundo factor; un revisor no (SC-2026-017)', async () => {
  const jefa = await fullSession('jefa');
  const recent = await call('GET', '/api/admin/sessions/recent', { token: jefa });
  assert.equal(recent.status, 200, JSON.stringify(recent.body));
  const mine = recent.body.data.sesiones.filter((session: { usuario: string }) => session.usuario === 'jefa');
  assert.ok(mine.length > 0, 'la sesión que acaba de abrir');
  assert.deepEqual(Object.keys(mine[0]).sort(), ['desde', 'direccion', 'rol', 'usuario']);
  assert.deepEqual([mine[0].rol, mine[0].direccion], ['admin', '127.0.0.1']);
  const notices = await call('GET', '/api/admin/avisos-seguridad', { token: jefa });
  assert.equal(notices.status, 200, JSON.stringify(notices.body));
  assert.deepEqual(notices.body.data.sin_segundo_factor, [], 'con el panel solo en esta máquina, nadie');
  const rita = await fullSession('rita');
  const refused = await call('GET', '/api/admin/sessions/recent', { token: rita });
  assert.deepEqual([refused.status, refused.body.error.code], [403, 'FORBIDDEN']);
});

test('reiniciar el servidor y reemplazar un secreto piden la sesión confirmada; sin supervisor, 409; el valor no vuelve en ninguna respuesta ni en la auditoría (SC-2026-023)', async () => {
  const admin = await fullSession('jefa', 'una frase propia y larga para el servidor');
  const unconfirmed = await call('POST', '/api/admin/server/restart', { token: admin });
  assert.deepEqual([unconfirmed.status, unconfirmed.body.error.code], [403, 'CONFIRMATION_REQUIRED']);
  await confirm(admin, 'jefa');
  const byHand = await call('POST', '/api/admin/server/restart', { token: admin });
  assert.deepEqual([byHand.status, byHand.body.error.code], [409, 'NOT_SUPERVISED'], 'confirmada, pero lanzado a mano');

  // The same server, now with its supervisor.
  const asked = { restarts: [] as string[], secrets: [] as Array<[string, string]> };
  const link: SupervisorLink = {
    status: async () => ({
      desde: '2026-12-04T10:00:00.000Z',
      reinicios: [{ en: '2026-12-04T11:00:00.000Z', causa: 'caida', detalle: 'terminó con el código 1' }],
      registro: ['2026-12-04T11:00:01.000Z supervisor: servidor listo (proceso 1234)'],
    }),
    saveSecret: async (name, value) => {
      asked.secrets.push([name, value]);
    },
    restart: (detail) => asked.restarts.push(detail),
  };
  const supervised = await openService(fx, {
    accounts,
    passwords: new PasswordHasher(4, FAST),
    config: { ...fx.config, publicUrl: PUBLIC_URL },
    supervisor: link,
  });
  const config: KbConfig = { ...fx.config, publicUrl: PUBLIC_URL, port: 8787, admin: { enabled: true, host: '127.0.0.1', port: 0 } };
  const base = await open(listenPanel(createHttpApp(supervised, fx.users, config), config));
  const view = await call('GET', '/api/admin/server', { base, token: admin });
  assert.deepEqual(
    [view.status, view.body.data.supervisado, view.body.data.supervisor_desde, view.body.data.reinicios[0].causa, view.body.data.registro.length],
    [200, true, '2026-12-04T10:00:00.000Z', 'caida', 1],
  );
  const value = 'clave-secreta-nueva-4x9w';
  const refused = await call('PUT', '/api/admin/server/secrets/db', { base, token: admin, json: { valor: value } });
  assert.equal(refused.status, 403, 'la confirmación es de cada servidor');
  const codigo = backupCodes.get('jefa')?.pop();
  assert.equal((await call('POST', '/api/admin/me/confirmar', { base, token: admin, json: { codigo } })).status, 200);
  const saved = await call('PUT', '/api/admin/server/secrets/db', { base, token: admin, json: { valor: value } });
  assert.deepEqual([saved.status, saved.body.data], [200, { secreto: 'db', guardado: true, reiniciando: true }]);
  assert.deepEqual(asked.secrets, [['db', value]]);
  const restart = await call('POST', '/api/admin/server/restart', { base, token: admin });
  assert.deepEqual([restart.status, restart.body.data], [202, { reiniciando: true }]);
  const deadline = Date.now() + 10_000;
  while (asked.restarts.length < 2 && Date.now() < deadline) await new Promise((resolve) => setTimeout(resolve, 50));
  assert.deepEqual(asked.restarts, ['secreto «db» reemplazado por jefa', 'pedido por jefa desde el panel'], 'la respuesta sale antes del reinicio');

  for (const answer of [view, saved, restart, await call('GET', '/api/admin/server', { base, token: admin })]) {
    assert.ok(!JSON.stringify(answer.body).includes(value), 'ninguna respuesta trae el secreto');
  }
  const dir = path.join(fx.config.configDir, 'auditoria');
  const audit = (await Promise.all((await readdir(dir)).map((file) => readFile(path.join(dir, file), 'utf8')))).join('');
  assert.ok(audit.includes('"tool":"reemplazar_secreto"') && audit.includes('"tool":"reiniciar_servidor"'), 'la auditoría lo anota');
  assert.ok(!audit.includes(value), 'por su nombre, nunca su valor');
});
