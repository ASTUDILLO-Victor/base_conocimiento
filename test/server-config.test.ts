import assert from 'node:assert/strict';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { PasswordHasher } from '../src/access/passwords.ts';
import { base32Decode, totpAt } from '../src/access/totp.ts';
import { CONFIG_KEYS, type KbConfig, resolveConfig, valueAt } from '../src/config.ts';
import { createHttpApp, listenPanel } from '../src/http/app.ts';
import type { KnowledgeService } from '../src/service/knowledge-service.ts';
import { ADMIN, actor, createFixture, type Fixture, openService } from './helpers.ts';
import { MemoryAccounts } from './memory-accounts.ts';

/**
 * Sistema → Servidor → Configuración (SC-2026-024): every key of `kb.config.json` from the panel. A key that applies on
 * saving changes what the running server does; one that applies on restarting waits; one of the installation is
 * refused; an invalid value leaves the file as it was, byte by byte. Each change is audited with its value before and
 * after, asks for the session confirmed with the second factor and never leaves out the session that makes it.
 */

const FAST = { N: 2 ** 10, r: 8, p: 1, keylen: 64 };
const PUBLIC_URL = 'https://kb.test:8787';
const DATABASE = { host: 'db.test', port: 3306, database: 'kb_usuarios', user: 'kb_app', tls: false };

let fx: Fixture;
let service: KnowledgeService;
let config: KbConfig;
let file: string;
let panel: string;
let mcp: string;
let readerToken: string;
const servers: Server[] = [];
let changes = 0;

interface Answer {
  status: number;
  // biome-ignore lint/suspicious/noExplicitAny: each test reads the answer of a different route.
  body: any;
}

async function open(server: Server | undefined): Promise<string> {
  assert.ok(server);
  servers.push(server);
  if (!server.listening) await new Promise<void>((resolve) => server.once('listening', () => resolve()));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

async function call(method: string, url: string, options: { token?: string; json?: unknown; base?: string; raw?: string } = {}): Promise<Answer> {
  const headers: Record<string, string> = { accept: 'application/json' };
  if (options.token) headers['authorization'] = `Bearer ${options.token}`;
  if (options.json !== undefined || options.raw !== undefined) headers['content-type'] = 'application/json';
  const response = await fetch(`${options.base ?? panel}${url}`, {
    method,
    headers,
    body: options.raw ?? (options.json === undefined ? undefined : JSON.stringify(options.json)),
  });
  const text = await response.text();
  return { status: response.status, body: response.headers.get('content-type')?.includes('application/json') ? JSON.parse(text) : text };
}

const save = (token: string, cambios: Record<string, unknown>) => call('PUT', '/api/admin/server/config', { token, json: { cambios } });

const backupCodes = new Map<string, string[]>();

/** A full session of `user`: a temporary password, the change it asks for and, for an administrator, its second factor. */
async function fullSession(user: string): Promise<string> {
  await service.removeSecondFactor(ADMIN, user, { address: 'prueba' }).catch(() => undefined);
  const { contrasena } = await service.setTemporaryPassword(ADMIN, user, 'prueba');
  const first = await call('POST', '/api/admin/session', { json: { usuario: user, contrasena } });
  assert.equal(first.status, 201, JSON.stringify(first.body));
  const nueva = `una frase propia y larga, la ${++changes}`;
  const changed = await call('PUT', '/api/admin/me/contrasena', { token: first.body.data.token, json: { actual: contrasena, nueva } });
  assert.equal(changed.status, 200, JSON.stringify(changed.body));
  const setup = await call('POST', '/api/admin/me/segundo-factor', { token: changed.body.data.token });
  const codigo = totpAt(base32Decode(setup.body.data.clave), new Date());
  const confirmed = await call('POST', '/api/admin/me/segundo-factor/confirmar', { token: changed.body.data.token, json: { codigo } });
  assert.equal(confirmed.status, 200, JSON.stringify(confirmed.body));
  backupCodes.set(user, confirmed.body.data.codigos_respaldo);
  return confirmed.body.data.token;
}

/** Confirms the session with a backup code, as an operation of high risk asks (SC-2026-016). */
async function confirm(token: string, user: string): Promise<void> {
  const codigo = backupCodes.get(user)?.pop();
  assert.ok(codigo);
  const confirmed = await call('POST', '/api/admin/me/confirmar', { token, json: { codigo } });
  assert.equal(confirmed.status, 200, JSON.stringify(confirmed.body));
}

/** A confirmed session of the administrator of every project. */
async function boss(): Promise<string> {
  const token = await fullSession('jefa');
  await confirm(token, 'jefa');
  return token;
}

before(async () => {
  fx = await createFixture();
  await fx.users.create({ user: 'jefa', name: 'Jefa de Sistemas', email: 'jefa@test.local', role: 'admin', projects: ['*'], validDays: 30 });
  await fx.users.create({ user: 'ana', name: 'Ana Admin', email: 'ana@test.local', role: 'admin', projects: ['*'], validDays: 30 });
  await fx.users.create({ user: 'lima', name: 'Lima de ERP', email: 'lima@test.local', role: 'admin', projects: ['ERP'], validDays: 30 });
  readerToken = await fx.users.create({ user: 'luis', name: 'Luis Lector', email: 'luis@test.local', role: 'lector', projects: ['ERP'], validDays: 30 });
  const accounts = new MemoryAccounts((user) => fx.users.list().some((record) => record.user === user && record.active));
  // The configuration the server runs with: the service, its routers and the graphs hold this one object.
  config = {
    ...fx.config,
    publicUrl: PUBLIC_URL,
    port: 8787,
    admin: { enabled: true, host: '127.0.0.1', port: 0 },
    auth: { database: DATABASE },
    limits: { ...fx.config.limits },
    manualAuthor: { ...fx.config.manualAuthor },
    graphs: { ...fx.config.graphs },
  };
  service = await openService(fx, { accounts, passwords: new PasswordHasher(4, FAST), config });
  const app = createHttpApp(service, fx.users, config);
  panel = await open(listenPanel(app, config));
  mcp = await open(app.listen(0, '127.0.0.1'));
  file = path.join(config.configDir, 'kb.config.json');
  // What the administrator wrote at the installation: the rest, by default.
  await writeFile(
    file,
    `${JSON.stringify(
      {
        vaultDir: config.vaultDir,
        admin: { enabled: true },
        publicUrl: PUBLIC_URL,
        auth: { database: { host: DATABASE.host, user: DATABASE.user } },
        limits: { requestsPerMinute: 1000, requestsPerMinutePerIp: 1000, maxDocumentBytes: config.limits.maxDocumentBytes },
        manualAuthor: { email: config.manualAuthor.email },
        graphs: { maxGraphBytes: config.graphs.maxGraphBytes, prepareMemoryMb: config.graphs.prepareMemoryMb, maxLoaded: config.graphs.maxLoaded },
      },
      null,
      2,
    )}\n`,
    'utf8',
  );
});

after(async () => {
  await Promise.all(servers.map((server) => new Promise<void>((resolve) => server.close(() => resolve()))));
  await fx.cleanup();
});

test('la pestaña muestra las 80 claves con su valor, de dónde viene, cuándo se aplica y para qué sirve; sin TLS no hay certificado', async () => {
  const jefa = await fullSession('jefa');
  const view = await call('GET', '/api/admin/server/config', { token: jefa });
  assert.equal(view.status, 200, JSON.stringify(view.body));
  const keys = view.body.data.claves as Array<{ clave: string; valor: unknown; origen: string; aplica: string; ayuda: string; en_uso?: unknown }>;
  assert.equal(
    keys.length,
    80,
    '37 de SC-2026-024, las 3 del respaldo (SC-2026-025), auth.retentionDays y graphs.allowedRepoHosts (SC-2026-041), areas (SC-2026-049), las 6 de los avisos (SC-2026-051), los 3 plazos de las colas (SC-2026-052) las 2 del ciclo (SC-2026-045) access.reviewDays (SC-2026-055) y propuestas.delicadas (SC-2026-063)',
  );
  assert.deepEqual(
    keys.map(({ clave }) => clave),
    CONFIG_KEYS.map(({ key }) => key),
  );
  const byKey = new Map(keys.map((key) => [key.clave, key]));
  assert.deepEqual(byKey.get('limits.requestsPerMinute'), {
    clave: 'limits.requestsPerMinute',
    valor: 1000,
    origen: 'archivo',
    aplica: 'caliente',
    tipo: 'numero',
    ayuda: 'Pedidos por minuto de cada usuario autenticado.',
  });
  assert.deepEqual([byKey.get('host')?.valor, byKey.get('host')?.origen, byKey.get('host')?.aplica], ['127.0.0.1', 'omision', 'reinicio']);
  assert.deepEqual([byKey.get('vaultDir')?.origen, byKey.get('vaultDir')?.aplica], ['archivo', 'instalacion']);
  assert.deepEqual([byKey.get('auth.personalTokensUntil')?.valor, byKey.get('auth.personalTokensUntil')?.origen], [null, 'omision']);
  assert.deepEqual(byKey.get('admin.port')?.en_uso, 0, 'el archivo dice 8788 (por omisión) y el servidor corre en otro: espera un reinicio');
  assert.ok(view.body.data.pendiente_de_reinicio.includes('admin.port'));
  assert.ok(!view.body.data.pendiente_de_reinicio.includes('limits.requestsPerMinute'));
  assert.equal(view.body.data.certificado, undefined);
  assert.equal(typeof view.body.data.sin_contrasena, 'number', 'con las cuentas en la base, cuántas personas no tienen contraseña');
  assert.ok(keys.every(({ ayuda }) => ayuda.length > 10));
  await fx.users.create({ user: 'rita', name: 'Rita Revisora', email: 'rita@test.local', role: 'revisor', projects: ['ERP'], validDays: 30 });
  const reviewer = await fullSession('rita');
  assert.equal((await call('GET', '/api/admin/server/config', { token: reviewer })).status, 403, 'del administrador');
});

test('una clave en caliente cambia lo que hace el servidor sin reiniciar: el límite de pedidos por minuto (criterio 1)', async () => {
  const jefa = await boss();
  const lowered = await save(jefa, { 'limits.requestsPerMinute': 3 });
  assert.equal(lowered.status, 200, JSON.stringify(lowered.body));
  assert.deepEqual(lowered.body.data.aplicadas, ['limits.requestsPerMinute']);
  assert.ok(!lowered.body.data.pendiente_de_reinicio.includes('limits.requestsPerMinute'));
  const statuses: number[] = [];
  for (let i = 0; i < 4; i++) statuses.push((await call('GET', '/api/graphs', { base: mcp, token: readerToken })).status);
  assert.notEqual(statuses[2], 429, String(statuses));
  assert.equal(statuses[3], 429, 'el cuarto pedido del minuto ya pasa el límite nuevo');
  const back = await save(jefa, { 'limits.requestsPerMinute': null });
  assert.equal(back.status, 200, JSON.stringify(back.body));
  assert.equal(config.limits.requestsPerMinute, 120, 'null vuelve al valor por omisión');
  assert.notEqual((await call('GET', '/api/graphs', { base: mcp, token: readerToken })).status, 429);
  assert.equal(JSON.parse(await readFile(file, 'utf8')).limits.requestsPerMinute, undefined, 'y el archivo ya no la nombra');
});

test('cada clave en caliente llega al servidor que corre: el largo de la contraseña en la página de restablecer y el corte de los tokens personales', async () => {
  const jefa = await boss();
  const hot = {
    'manualAuthor.name': 'Otro Administrador',
    'limits.maxBodyBytes': 100_000,
    'limits.maxOperations': 20,
    'limits.requestsPerMinutePerIp': 900,
    'limits.maxDiffBytes': 10_000,
    'graphs.maxGraphBytes': 2_000_000,
    'graphs.prepareMemoryMb': 1024,
    'graphs.shrinkTolerance': 0.5,
    'graphs.staleAfterDays': 9,
    'auth.passwordMinLength': 20,
  };
  const saved = await save(jefa, hot);
  assert.equal(saved.status, 200, JSON.stringify(saved.body));
  assert.deepEqual([...saved.body.data.aplicadas].sort(), Object.keys(hot).sort());
  for (const [key, value] of Object.entries(hot)) assert.equal(valueAt(config, key), value, key);
  const page = await call('GET', '/cuenta/restablecer?codigo=cualquiera', { base: mcp });
  assert.match(page.body, /Al menos 20 caracteres/);
  assert.equal((await call('GET', '/api/admin/config', { token: jefa })).body.data.limites.maxBodyBytes, 100_000);

  // The cut of the personal tokens applies at once: OAuth, the way in that replaces them, already runs.
  assert.equal((await call('GET', '/api/graphs', { base: mcp, token: readerToken })).status, 200);
  const cut = await save(jefa, { 'auth.personalTokensUntil': '2026-01-01' });
  assert.deepEqual(cut.body.data.aplicadas, ['auth.personalTokensUntil']);
  assert.equal((await call('GET', '/api/graphs', { base: mcp, token: readerToken })).status, 401, 'el token personal ya no sirve');
  await save(jefa, { 'auth.personalTokensUntil': null });
  assert.equal((await call('GET', '/api/graphs', { base: mcp, token: readerToken })).status, 200);

  const restored = await save(jefa, Object.fromEntries(Object.keys(hot).map((key) => [key, null])));
  assert.equal(restored.status, 200, JSON.stringify(restored.body));
  assert.equal(config.auth.passwordMinLength, undefined);
});

test('sin las cuentas en la base o sin publicUrl en el servidor que corre, el corte de los tokens personales espera al reinicio', async () => {
  const bare: KbConfig = { ...config, auth: {}, limits: { ...config.limits }, manualAuthor: { ...config.manualAuthor }, graphs: { ...config.graphs } };
  const alone = await openService(fx, { config: bare });
  const result = await alone.changeServerConfig(ADMIN, { 'auth.personalTokensUntil': '2026-01-01' }, {});
  assert.deepEqual(result.aplicadas, []);
  assert.ok(result.pendiente_de_reinicio.includes('auth.personalTokensUntil'));
  assert.equal(bare.auth.personalTokensUntil, undefined, 'sin OAuth corriendo, el corte dejaría a todos sin entrar');
  await alone.changeServerConfig(ADMIN, { 'auth.personalTokensUntil': null }, {});
});

test('una clave de reinicio queda pendiente y no cambia hasta reiniciar; con el archivo nuevo, el servidor que arranca la toma (criterio 1)', async () => {
  const jefa = await boss();
  const saved = await save(jefa, { 'limits.maxRequestBytes': 2048 });
  assert.equal(saved.status, 200, JSON.stringify(saved.body));
  assert.deepEqual(saved.body.data.aplicadas, []);
  assert.ok(saved.body.data.pendiente_de_reinicio.includes('limits.maxRequestBytes'));
  assert.equal(config.limits.maxRequestBytes, 1024 * 1024, 'el servidor sigue con el de antes');
  const view = await call('GET', '/api/admin/server/config', { token: jefa });
  const key = view.body.data.claves.find((one: { clave: string }) => one.clave === 'limits.maxRequestBytes');
  assert.deepEqual([key.valor, key.origen, key.en_uso], [2048, 'archivo', 1024 * 1024]);
  const big = JSON.stringify({ usuario: 'x'.repeat(4096), contrasena: 'y' });
  assert.equal((await call('POST', '/api/admin/session', { raw: big })).status, 400, 'el cuerpo de 4 KB todavía se lee');

  // What «Reiniciar» brings: a server started with the file as it is now.
  const restarted = resolveConfig(JSON.parse(await readFile(file, 'utf8')), config.configDir);
  // Its own listener for the panel, as kb serve opens it; the port, any free one.
  const next: KbConfig = { ...restarted, admin: { ...restarted.admin, port: 0 } };
  const restartedPanel = await open(listenPanel(createHttpApp(service, fx.users, next), next));
  assert.equal((await call('POST', '/api/admin/session', { base: restartedPanel, raw: big })).status, 413, 'el servidor que arranca ya lo rechaza');
  assert.equal((await save(jefa, { 'limits.maxRequestBytes': null })).status, 200);
});

test('una clave de la instalación responde 403, una desconocida 400, y un valor inválido 400 con la clave, sin tocar el archivo (criterio 1)', async () => {
  const jefa = await boss();
  const before = await readFile(file);
  const previousBefore = await readFile(`${file}.anterior`).catch(() => undefined);
  for (const key of ['vaultDir', 'auth.database.host', 'trustProxy', 'admin.enabled', 'tls.keyFile']) {
    const refused = await save(jefa, { [key]: 'otro' });
    assert.deepEqual([refused.status, refused.body.error.code], [403, 'FORBIDDEN'], key);
    assert.match(refused.body.error.message, /se fija al instalar el servidor/);
  }
  const unknown = await save(jefa, { alowedHosts: ['kb.test'] });
  assert.deepEqual([unknown.status, unknown.body.error.details.problemas[0]], [400, { campo: 'alowedHosts', mensaje: 'clave desconocida' }]);
  // A whole object is not a key: through it, a key of the installation would slip in.
  const parent = await save(jefa, { auth: { database: { host: 'otra-base.test', user: 'otro' } } });
  assert.deepEqual([parent.status, parent.body.error.details.problemas[0]], [400, { campo: 'auth', mensaje: 'clave desconocida' }]);
  // A key an environment variable decides: changing it in the file would do nothing.
  process.env['KB_PORT'] = '8787';
  try {
    const port = await save(jefa, { port: 9000 });
    assert.deepEqual([port.status, port.body.error.details.problemas[0].campo], [400, 'port']);
    assert.match(port.body.error.message, /la fija la variable de entorno KB_PORT/);
    const view = await call('GET', '/api/admin/server/config', { token: jefa });
    assert.equal(view.body.data.claves.find((one: { clave: string }) => one.clave === 'port').origen, 'entorno');
  } finally {
    delete process.env['KB_PORT'];
  }
  const cases: Array<[Record<string, unknown>, string]> = [
    [{ 'limits.requestsPerMinute': 0 }, 'limits.requestsPerMinute'],
    [{ 'limits.requestsPerMinute': 'mil' }, 'limits.requestsPerMinute'],
    [{ publicUrl: 'http://kb.empresa:8787' }, 'publicUrl'],
    [{ 'auth.personalTokensUntil': '2026-02-30' }, 'auth.personalTokensUntil'],
    [{ 'admin.allowedNetworks': ['10.0.0.0/33'] }, 'admin.allowedNetworks.0'],
    [{ 'auth.passwordMinLength': 8 }, 'auth.passwordMinLength'],
    // The rules between keys: the panel outside loopback needs TLS, and the cut of the tokens needs publicUrl.
    [{ 'admin.host': '0.0.0.0' }, 'admin.host'],
    [{ 'auth.personalTokensUntil': '2027-03-01', publicUrl: null }, 'auth.personalTokensUntil'],
  ];
  for (const [change, key] of cases) {
    const refused = await save(jefa, change);
    assert.deepEqual([refused.status, refused.body.error.code], [400, 'INVALID_ARGUMENT'], JSON.stringify(change));
    assert.equal(refused.body.error.details.problemas[0].campo, key, JSON.stringify(refused.body));
  }
  assert.deepEqual(await readFile(file), before, 'el archivo queda igual, byte por byte');
  assert.deepEqual(await readFile(`${file}.anterior`).catch(() => undefined), previousBefore, 'y la versión anterior también');
  assert.deepEqual(
    (await readdir(config.configDir)).filter((name) => name.endsWith('.tmp')),
    [],
    'sin archivos temporales',
  );
});

test('la auditoría trae cada clave con su valor de antes y de después; la versión anterior del archivo queda al lado (criterio 2)', async () => {
  const jefa = await boss();
  const previous = await readFile(file, 'utf8');
  const saved = await save(jefa, { 'limits.maxDiffBytes': 4096, 'graphs.staleAfterDays': 3 });
  assert.equal(saved.status, 200, JSON.stringify(saved.body));
  assert.equal(await readFile(`${file}.anterior`, 'utf8'), previous);
  const months = await fx.audit.months();
  const { records } = await fx.audit.read(months.at(-1)!, { tool: 'cambiar_configuracion' });
  // The newest first.
  const last = records[0];
  assert.deepEqual(
    [last?.user, last?.result, last?.confirmada, last?.ids, last?.cambios],
    [
      'jefa',
      'ok',
      true,
      ['limits.maxDiffBytes', 'graphs.staleAfterDays'],
      [
        { clave: 'limits.maxDiffBytes', antes: 50 * 1024, despues: 4096 },
        { clave: 'graphs.staleAfterDays', antes: 7, despues: 3 },
      ],
    ],
  );
  assert.equal((await save(jefa, { 'limits.maxDiffBytes': null, 'graphs.staleAfterDays': null })).status, 200);
});

test('sin la sesión confirmada responde 403 CONFIRMATION_REQUIRED; un administrador de algunos proyectos, 403 (criterio 2)', async () => {
  const ana = await fullSession('ana');
  const before = await readFile(file);
  const unconfirmed = await save(ana, { 'limits.maxDiffBytes': 4096 });
  assert.deepEqual([unconfirmed.status, unconfirmed.body.error.code], [403, 'CONFIRMATION_REQUIRED']);
  assert.deepEqual(await readFile(file), before);
  const lima = await fullSession('lima');
  await confirm(lima, 'lima');
  const limited = await save(lima, { 'limits.maxDiffBytes': 4096 });
  assert.deepEqual([limited.status, limited.body.error.code], [403, 'FORBIDDEN']);
  assert.match(limited.body.error.message, /administrador de todos los proyectos/);
  await assert.rejects(
    service.changeServerConfig({ ...actor('jefa', 'admin'), agent: true }, { 'limits.maxDiffBytes': 4096 }, {}),
    (error: Error & { code?: string }) => error.code === 'FORBIDDEN',
    'ni un agente en nombre de un administrador',
  );
});

test('un cambio de la dirección o de las redes del panel que deja afuera a la sesión responde 409 LOCKS_OUT_SESSION (criterio 2)', async () => {
  const jefa = await boss();
  const before = await readFile(file);
  const networks = await save(jefa, { 'admin.allowedNetworks': ['10.10.80.0/24'] });
  assert.deepEqual([networks.status, networks.body.error.code], [409, 'LOCKS_OUT_SESSION'], JSON.stringify(networks.body));
  assert.match(networks.body.error.message, /127\.0\.0\.1/);
  // On ::1 only, the panel would still be on this machine, but not on 127.0.0.1, the address this session came in by.
  const host = await save(jefa, { 'admin.host': '::1' });
  assert.deepEqual([host.status, host.body.error.code], [409, 'LOCKS_OUT_SESSION']);
  assert.deepEqual(await readFile(file), before);
  const wider = await save(jefa, { 'admin.allowedNetworks': ['127.0.0.0/8', '10.10.80.0/24'] });
  assert.equal(wider.status, 200, JSON.stringify(wider.body));
  assert.ok(wider.body.data.pendiente_de_reinicio.includes('admin.allowedNetworks'));
  assert.equal(config.admin.allowedNetworks, undefined, 'la red se toma al reiniciar');
  assert.equal((await save(jefa, { 'admin.allowedNetworks': null })).status, 200);
});

test('el tope de cambios esperando a QA y los días para integrar se cambian en caliente y rechazan lo que queda fuera de rango (SC-2026-045, criterio 4)', async () => {
  const jefa = await boss();
  const changed = await save(jefa, { 'workflow.maxWaitingQa': 0, 'workflow.integrationGraceDays': 5 });
  assert.equal(changed.status, 200, JSON.stringify(changed.body));
  assert.deepEqual([...changed.body.data.aplicadas].sort(), ['workflow.integrationGraceDays', 'workflow.maxWaitingQa']);
  assert.deepEqual(config.workflow, { maxWaitingQa: 0, integrationGraceDays: 5 }, 'el servidor que corre ya los usa');
  for (const [key, value] of [
    ['workflow.maxWaitingQa', 51],
    ['workflow.maxWaitingQa', -1],
    ['workflow.maxWaitingQa', 2.5],
    ['workflow.integrationGraceDays', 31],
    ['workflow.integrationGraceDays', 'dos'],
  ] as const) {
    const refused = await save(jefa, { [key]: value });
    assert.equal(refused.status, 400, `${key} = ${value}: ${JSON.stringify(refused.body)}`);
  }
  assert.deepEqual(config.workflow, { maxWaitingQa: 0, integrationGraceDays: 5 }, 'lo rechazado no cambia nada');
  const back = await save(jefa, { 'workflow.maxWaitingQa': null, 'workflow.integrationGraceDays': null });
  assert.equal(back.status, 200, JSON.stringify(back.body));
  assert.deepEqual(config.workflow, { maxWaitingQa: 3, integrationGraceDays: 2 }, 'null vuelve a los de por omisión');
});
