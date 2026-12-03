import assert from 'node:assert/strict';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import { UserStore } from '../src/access/users.ts';
import type { KbConfig } from '../src/config.ts';
import { createHttpApp, listenPanel, mcpUrl, panelExposureIssue, panelHasOwnListener, panelUrl } from '../src/http/app.ts';
import { actorFromAuth } from '../src/http/auth.ts';
import { createFixture, type Fixture } from './helpers.ts';

/** The administration panel's listener and access chain (ADR-015): off by default, its own port, administrators only. */

let fx: Fixture;
let users: UserStore;
const tokens: Record<string, string> = {};
const servers: Server[] = [];

/** The MCP endpoint's port is never opened by these tests; it only has to differ from the panel's. */
function panelConfig(admin: Partial<KbConfig['admin']>, extra: Partial<KbConfig> = {}): KbConfig {
  return { ...fx.config, port: 8787, allowedHosts: ['kb.interno'], admin: { enabled: true, host: '127.0.0.1', port: 0, ...admin }, ...extra };
}

async function started(server: Server | undefined): Promise<string> {
  assert.ok(server, 'se esperaba un listener');
  servers.push(server);
  if (!server.listening) await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  const { address, family, port } = server.address() as AddressInfo;
  return `http://${family === 'IPv6' ? `[${address}]` : address}:${port}`;
}

async function get(url: string, token?: string): Promise<{ status: number; body: Record<string, unknown> }> {
  const response = await fetch(url, { headers: token ? { authorization: `Bearer ${token}` } : {} });
  const text = await response.text();
  return { status: response.status, body: text.startsWith('{') ? (JSON.parse(text) as Record<string, unknown>) : { text } };
}

before(async () => {
  fx = await createFixture();
  users = new UserStore(fx.config.configDir);
  await users.load();
  tokens['admin'] = await users.create({ user: 'jefa', name: 'Jefa de Sistemas', email: 'jefa@test.local', role: 'admin', projects: ['*'], validDays: 30 });
  tokens['reader'] = await users.create({ user: 'lector1', name: 'Lector Uno', email: 'lector1@test.local', role: 'lector', projects: ['*'], validDays: 30 });
  tokens['reviewer'] = await users.create({
    user: 'revisora',
    name: 'Revisora Uno',
    email: 'revisora@test.local',
    role: 'revisor',
    projects: ['*'],
    validDays: 30,
  });
});

after(async () => {
  await Promise.all(servers.map((server) => new Promise<void>((resolve) => server.close(() => resolve()))));
  await fx.cleanup();
});

test('con el panel apagado (el valor por defecto) no hay /api/admin y el MCP sigue igual', async () => {
  assert.equal(fx.config.admin.enabled, false);
  const app = createHttpApp(fx.service, users, fx.config);
  assert.equal(listenPanel(app, fx.config), undefined);
  const base = await started(app.listen(0, '127.0.0.1'));
  assert.equal((await get(`${base}/api/admin/me`, tokens['admin'])).status, 404);
  assert.equal((await get(`${base}/mcp`)).status, 401);
});

test('con su propio listener, el panel responde solo ahí: token de administrador o de revisor, 401 sin token, y a otro rol solo su cuenta', async () => {
  const config = panelConfig({});
  assert.equal(panelHasOwnListener(config), true);
  const app = createHttpApp(fx.service, users, config);
  const panel = await started(listenPanel(app, config));
  const mcp = await started(app.listen(0, '127.0.0.1'));

  const me = await get(`${panel}/api/admin/me`, tokens['admin']);
  assert.equal(me.status, 200, JSON.stringify(me.body));
  const data = me.body['data'] as Record<string, unknown>;
  assert.deepEqual([data['user'], data['name'], data['role'], data['active']], ['jefa', 'Jefa de Sistemas', 'admin', true]);
  assert.equal('tokenSha256' in data, false, 'el hash del token nunca sale');
  assert.equal(me.body['served_commit'], await fx.git.head());
  assert.equal((await get(`${panel}/api/admin/me`)).status, 401);
  // A reader or a contributor reaches only their account (SC-2026-033), and without the server's address there is no kit to build.
  const reader = await get(`${panel}/api/admin/me`, tokens['reader']);
  assert.deepEqual([reader.status, (reader.body['data'] as { role: string }).role], [200, 'lector'], 'un lector ve su cuenta');
  const kit = await get(`${panel}/api/admin/me/kit`, tokens['reader']);
  assert.deepEqual([kit.status, (kit.body['error'] as { code: string }).code], [409, 'NO_PUBLIC_URL']);
  const elsewhere = await get(`${panel}/api/admin/proposals`, tokens['reader']);
  assert.deepEqual(
    [elsewhere.status, elsewhere.body['error']],
    [403, { code: 'FORBIDDEN', message: 'El panel es para revisores y administradores: con su rol, solo su cuenta' }],
    'lo demás del panel, no',
  );

  // A reviewer enters (ADR-018); the administrator's routes are refused by the service, not by the door.
  const reviewer = await get(`${panel}/api/admin/me`, tokens['reviewer']);
  assert.deepEqual([reviewer.status, (reviewer.body['data'] as { role: string }).role], [200, 'revisor']);
  for (const route of ['/users', '/status', '/audit/verify']) {
    const refused = await get(`${panel}/api/admin${route}`, tokens['reviewer']);
    assert.deepEqual([refused.status, (refused.body['error'] as { code: string }).code], [403, 'FORBIDDEN'], `${route} es del administrador`);
  }

  assert.equal((await get(`${mcp}/api/admin/me`, tokens['admin'])).status, 404, 'por el puerto del MCP el panel no existe');
});

test('en el mismo host y puerto que el MCP, el panel responde por ese único listener', async () => {
  const config = panelConfig({ host: '127.0.0.1', port: 8787 }, { host: '127.0.0.1' });
  assert.equal(panelHasOwnListener(config), false);
  const app = createHttpApp(fx.service, users, config);
  assert.equal(listenPanel(app, config), undefined);
  const base = await started(app.listen(0, '127.0.0.1'));
  assert.equal((await get(`${base}/api/admin/me`, tokens['admin'])).status, 200);
});

test('fuera de loopback, el panel exige TLS: sin "tls" la aplicación no se arma', () => {
  for (const host of ['0.0.0.0', '192.168.1.20', 'kb.interno']) {
    const config = panelConfig({ host });
    assert.match(panelExposureIssue(config) ?? '', /fuera de loopback, sin "tls"/, host);
    assert.throws(() => createHttpApp(fx.service, users, config), /fuera de loopback/, host);
  }
  for (const host of ['127.0.0.1', 'localhost', '::1']) assert.equal(panelExposureIssue(panelConfig({ host })), undefined, host);
  assert.equal(panelExposureIssue(panelConfig({ host: '0.0.0.0' }, { tls: { certFile: 'kb.crt', keyFile: 'kb.key' } })), undefined);
  assert.equal(panelExposureIssue({ ...fx.config, admin: { enabled: false, host: '0.0.0.0', port: 8788 } }), undefined, 'apagado no expone nada');
});

test('el panel acepta el nombre con que se abre aunque "allowedOrigins" no lo liste, y también en ::1', async () => {
  const config = panelConfig({}, { allowedOrigins: ['kb.interno'] });
  const panel = await started(listenPanel(createHttpApp(fx.service, users, config), config));
  const reload = (origin: string) =>
    fetch(`${panel}/api/admin/vault/reload`, { method: 'POST', headers: { authorization: `Bearer ${tokens['admin']}`, origin } });
  assert.equal((await reload(panel)).status, 200, 'el navegador manda el origen de la página al cambiar algo');
  assert.equal((await reload('http://localhost:8788')).status, 200);
  assert.equal((await reload('http://malicioso.example')).status, 403, 'un origen ajeno sigue rechazado');

  const v6 = panelConfig({ host: '::1' });
  const v6Panel = await started(listenPanel(createHttpApp(fx.service, users, v6), v6));
  assert.match(v6Panel, /^http:\/\/\[::1\]:\d+$/);
  assert.equal((await get(`${v6Panel}/api/admin/me`, tokens['admin'])).status, 200, 'el SDK compara el Host [::1] entre corchetes');
});

test('kb serve anuncia cada dirección como se abre: el panel fuera de loopback, por https', () => {
  const tls = { certFile: 'kb.crt', keyFile: 'kb.key' };
  assert.equal(panelUrl(panelConfig({ port: 8788 })), 'http://127.0.0.1:8788/admin/');
  assert.equal(panelUrl(panelConfig({ host: '192.168.1.20', port: 8788 }, { tls })), 'https://192.168.1.20:8788/admin/');
  assert.equal(panelUrl(panelConfig({ port: 8788 }, { tls })), 'http://127.0.0.1:8788/admin/', 'en loopback, su listener no usa TLS');
  assert.equal(panelUrl(panelConfig({ port: 8787 }, { host: '127.0.0.1', tls })), 'https://127.0.0.1:8787/admin/', 'en el listener del MCP, como el MCP');
  assert.equal(panelUrl(panelConfig({ host: '::1', port: 8788 })), 'http://[::1]:8788/admin/');
  assert.equal(mcpUrl({ ...fx.config, host: '::', port: 8787, tls }), 'https://[::]:8787/mcp');
  assert.equal(mcpUrl({ ...fx.config, host: '127.0.0.1', port: 8787 }), 'http://127.0.0.1:8787/mcp');
});

test('el mismo token presenta un agente por MCP y una persona en el panel (ADR-005)', async () => {
  const info = { extra: { user: users.list().find((user) => user.user === 'jefa') } };
  assert.deepEqual([actorFromAuth(info, 'mcp')?.client, actorFromAuth(info, 'mcp')?.agent], ['http', true]);
  assert.deepEqual([actorFromAuth(info, 'panel')?.client, actorFromAuth(info, 'panel')?.agent], ['panel', false]);
  assert.equal(actorFromAuth({ extra: {} }, 'panel'), undefined);
});
