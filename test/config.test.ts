import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, test } from 'node:test';
import { defaultConfigDir, loadConfig, readConfigFile } from '../src/config.ts';

const VARIABLES = ['KB_CONFIG_DIR', 'KB_VAULT', 'KB_PORT'] as const;
let saved: Record<string, string | undefined> = {};
let dir: string;

/** Writes kb.config.json in the test folder. */
async function configWith(content: unknown): Promise<void> {
  await writeFile(path.join(dir, 'kb.config.json'), typeof content === 'string' ? content : JSON.stringify(content));
}

// The variables of whoever runs the tests must not change what the configuration reads.
beforeEach(async () => {
  saved = Object.fromEntries(VARIABLES.map((name) => [name, process.env[name]]));
  for (const name of VARIABLES) delete process.env[name];
  dir = await mkdtemp(path.join(os.tmpdir(), 'kb-config-'));
});

afterEach(async () => {
  for (const name of VARIABLES) {
    if (saved[name] === undefined) delete process.env[name];
    else process.env[name] = saved[name];
  }
  await rm(dir, { recursive: true, force: true });
});

test('sin vaultDir la carga falla diciendo dónde falta; con solo vaultDir, todo lo demás toma su valor por defecto', async () => {
  await assert.rejects(loadConfig(dir), /Falta "vaultDir" en .*kb\.config\.json \(o la variable KB_VAULT\)/);
  assert.deepEqual(await readConfigFile(dir), {});

  await configWith({ vaultDir: path.join(dir, 'vault') });
  const config = await loadConfig(dir);
  assert.equal(config.vaultDir, path.join(dir, 'vault'));
  assert.equal(config.configDir, path.resolve(dir));
  assert.deepEqual([config.host, config.port, config.allowedHosts], ['127.0.0.1', 8787, ['localhost', '127.0.0.1']]);
  assert.deepEqual([config.watchIntervalSeconds, config.quietSeconds, config.tls], [10, 20, undefined]);
  assert.equal(config.limits.maxBodyBytes, 200 * 1024);
  assert.equal(config.manualAuthor.name, 'Administrador KB');
  assert.deepEqual(config.admin, { enabled: false, host: '127.0.0.1', port: 8788 }, 'el panel viene apagado y en loopback');
  assert.deepEqual(
    config.backup,
    { dir: path.resolve(dir, '..', 'respaldos'), keep: 30, testDay: 1 },
    'los respaldos, al lado de la configuración, sin hora: no respalda solo (SC-2026-025); la prueba mensual, el día 1 (SC-2026-057)',
  );
  assert.deepEqual(config.graphs, {
    maxGraphBytes: 200 * 1024 * 1024,
    prepareMemoryMb: 4096,
    maxLoaded: 3,
    unloadAfterMinutes: 30,
    shrinkTolerance: 0.2,
    staleAfterDays: 7,
  });
});

test('los límites, el autor manual, el panel y los grafos se combinan campo por campo con los valores por defecto', async () => {
  await configWith({
    vaultDir: path.join(dir, 'vault'),
    limits: { requestsPerMinute: 5 },
    manualAuthor: { email: 'admin@empresa' },
    admin: { enabled: true },
    graphs: { maxLoaded: 5 },
  });
  const config = await loadConfig(dir);
  assert.equal(config.limits.requestsPerMinute, 5);
  assert.equal(config.limits.maxBodyBytes, 200 * 1024);
  assert.deepEqual(config.manualAuthor, { name: 'Administrador KB', email: 'admin@empresa' });
  assert.deepEqual(config.admin, { enabled: true, host: '127.0.0.1', port: 8788 });
  assert.deepEqual(config.graphs, {
    maxGraphBytes: 200 * 1024 * 1024,
    prepareMemoryMb: 4096,
    maxLoaded: 5,
    unloadAfterMinutes: 30,
    shrinkTolerance: 0.2,
    staleAfterDays: 7,
  });
});

test('KB_VAULT y KB_PORT reemplazan vaultDir y port; KB_CONFIG_DIR elige la carpeta por defecto', async () => {
  await configWith({ vaultDir: path.join(dir, 'vault'), port: 9000 });
  process.env['KB_VAULT'] = path.join(dir, 'otro-vault');
  process.env['KB_PORT'] = '9100';
  const config = await loadConfig(dir);
  assert.deepEqual([config.vaultDir, config.port], [path.join(dir, 'otro-vault'), 9100]);

  assert.equal(defaultConfigDir(), path.join(os.homedir(), '.kb-mcp'));
  process.env['KB_CONFIG_DIR'] = dir;
  assert.equal(defaultConfigDir(), dir);
});

test('un kb.config.json que no es JSON detiene la carga: nunca se toma como vacío', async () => {
  await configWith('{ "vaultDir": ');
  await assert.rejects(readConfigFile(dir), SyntaxError);
  await assert.rejects(loadConfig(dir), SyntaxError);
  await assert.rejects(loadConfig(dir), /kb\.config\.json/, 'y el error dice qué archivo es');
});

test('una clave mal escrita o un valor del tipo equivocado detienen la carga con todos los problemas en un solo mensaje', async () => {
  await configWith({
    vaultDir: path.join(dir, 'vault'),
    alowedHosts: ['kb'],
    limits: { maxBodyBytes: '200k', maxOperations: 0 },
    admin: { enabled: 'si' },
    graphs: { prepareMemoryMb: 64, maxLoad: 2 },
  });
  await assert.rejects(loadConfig(dir), (error: Error) => {
    assert.match(error.message, /^.*kb\.config\.json: /);
    for (const expected of [
      'alowedHosts: clave desconocida',
      'limits.maxBodyBytes: debe ser un número',
      'limits.maxOperations: debe ser un entero mayor que 0',
      'admin.enabled: debe ser verdadero o falso',
      'graphs.prepareMemoryMb: debe ser un entero mayor que 255',
      'graphs.maxLoad: clave desconocida',
    ]) {
      assert.ok(error.message.includes(expected), `${expected} ∉ ${error.message}`);
    }
    return true;
  });

  await configWith({ vaultDir: path.join(dir, 'vault') });
  process.env['KB_PORT'] = 'abc';
  await assert.rejects(loadConfig(dir), /KB_PORT: debe ser un entero entre 1 y 65535/);
  process.env['KB_PORT'] = '70000';
  await assert.rejects(loadConfig(dir), /KB_PORT/);
});

test('sin auth.database las cuentas siguen en usuarios.json; con ella, el puerto, la base y TLS toman su valor por defecto', async () => {
  await configWith({ vaultDir: path.join(dir, 'vault') });
  assert.deepEqual((await loadConfig(dir)).auth, {}, 'sin base: usuarios.json, como siempre');

  await configWith({ vaultDir: path.join(dir, 'vault'), auth: { database: { host: '172.16.1.172', user: 'kb_app' } } });
  assert.deepEqual((await loadConfig(dir)).auth.database, { host: '172.16.1.172', port: 3306, database: 'kb_usuarios', user: 'kb_app', tls: false });

  await configWith({ vaultDir: path.join(dir, 'vault'), auth: { database: { host: 'bd', port: 3307, database: 'kb_otra', user: 'kb_app', tls: true } } });
  assert.deepEqual((await loadConfig(dir)).auth.database, { host: 'bd', port: 3307, database: 'kb_otra', user: 'kb_app', tls: true });

  await configWith({ vaultDir: path.join(dir, 'vault'), auth: { passwordMinLength: 16 } });
  assert.deepEqual((await loadConfig(dir)).auth, { passwordMinLength: 16 });
  await configWith({ vaultDir: path.join(dir, 'vault'), auth: { passwordMinLength: 8 } });
  await assert.rejects(loadConfig(dir), /auth\.passwordMinLength: debe ser un entero mayor que 11/, 'menos de 12 no se acepta');
  await configWith({ vaultDir: path.join(dir, 'vault'), auth: { passwordMinLength: 65 } });
  await assert.rejects(loadConfig(dir), /auth\.passwordMinLength: debe ser un entero hasta 64/);
  // How long the accounts database keeps the attempts and the ended sessions (SC-2026-041): 30 to 730 days.
  await configWith({ vaultDir: path.join(dir, 'vault'), auth: { retentionDays: 30 } });
  assert.deepEqual((await loadConfig(dir)).auth, { retentionDays: 30 });
  await configWith({ vaultDir: path.join(dir, 'vault'), auth: { retentionDays: 730 } });
  assert.deepEqual((await loadConfig(dir)).auth, { retentionDays: 730 });
  await configWith({ vaultDir: path.join(dir, 'vault'), auth: { retentionDays: 29 } });
  await assert.rejects(loadConfig(dir), /auth\.retentionDays/, 'menos de 30 no se acepta');
  await configWith({ vaultDir: path.join(dir, 'vault'), auth: { retentionDays: 731 } });
  await assert.rejects(loadConfig(dir), /auth\.retentionDays/, 'ni más de 730');

  const database = { host: 'bd', user: 'kb_app' };
  const withOAuth = { vaultDir: path.join(dir, 'vault'), publicUrl: 'https://kb.test:8787' };
  await configWith({ ...withOAuth, auth: { database, personalTokensUntil: '2026-12-01' } });
  assert.equal((await loadConfig(dir)).auth.personalTokensUntil, '2026-12-01');
  for (const [settings, why] of [
    [{ vaultDir: withOAuth.vaultDir, auth: { database, personalTokensUntil: '2026-12-01' } }, 'sin publicUrl'],
    [{ ...withOAuth, auth: { personalTokensUntil: '2026-12-01' } }, 'sin la base'],
  ] as const) {
    await configWith(settings);
    await assert.rejects(loadConfig(dir), /"auth\.personalTokensUntil" .* exige "auth\.database" y "publicUrl"/, why);
  }
  for (const day of ['2026-02-30', '1/12/2026']) {
    await configWith({ ...withOAuth, auth: { database, personalTokensUntil: day } });
    await assert.rejects(loadConfig(dir), /auth\.personalTokensUntil/, day);
  }
});

test('una contraseña escrita en el archivo detiene la carga diciendo que va en KB_DB_PASSWORD; sin servidor o usuario, también', async () => {
  await configWith({ vaultDir: path.join(dir, 'vault'), auth: { database: { host: 'bd', user: 'kb_app', password: 'secreta' } } });
  await assert.rejects(loadConfig(dir), (error: Error) => {
    assert.ok(error.message.includes('auth.database.password: la contraseña va en la variable KB_DB_PASSWORD, nunca en este archivo'), error.message);
    assert.ok(!error.message.includes('secreta'), 'el mensaje nunca repite la contraseña');
    return true;
  });
  await configWith({ vaultDir: path.join(dir, 'vault'), auth: { database: { Clave: 'x', host: 'bd', user: 'kb_app' }, otra: 1 } });
  await assert.rejects(
    loadConfig(dir),
    /auth\.database\.Clave: la contraseña va en la variable KB_DB_PASSWORD.*auth\.otra: clave desconocida|auth\.otra: clave desconocida.*auth\.database\.Clave: la contraseña va en/,
  );
  await configWith({ vaultDir: path.join(dir, 'vault'), auth: { database: {} } });
  await assert.rejects(loadConfig(dir), /auth\.database\.host: debe ser un texto.*auth\.database\.user: debe ser un texto/);
});

test('publicUrl es la dirección del servidor por https, o http en localhost, sin ruta; queda como origen', async () => {
  const vaultDir = path.join(dir, 'vault');
  await configWith({ vaultDir });
  assert.equal((await loadConfig(dir)).publicUrl, undefined);
  for (const [written, kept] of [
    ['https://kb-murano.viamatica.com:8787', 'https://kb-murano.viamatica.com:8787'],
    ['https://KB.Empresa:443/', 'https://kb.empresa'],
    ['http://localhost:8787/', 'http://localhost:8787'],
    ['http://[::1]:8787', 'http://[::1]:8787'],
  ]) {
    await configWith({ vaultDir, publicUrl: written });
    assert.equal((await loadConfig(dir)).publicUrl, kept, written);
  }
  for (const refused of [
    'http://kb.empresa:8787',
    'https://kb.empresa/kb',
    'https://kb.empresa/?a=1',
    'https://kb.empresa/#x',
    'https://yo@kb.empresa',
    'kb.empresa:8787',
    '',
  ]) {
    await configWith({ vaultDir, publicUrl: refused });
    await assert.rejects(loadConfig(dir), /publicUrl: debe ser la dirección con que el equipo entra al servidor/, refused);
  }
});

test('las rutas relativas del archivo se resuelven contra su carpeta, no contra el directorio de trabajo', async () => {
  await configWith({ vaultDir: 'vault', tls: { certFile: 'tls/fullchain.pem', keyFile: 'tls/privkey.pem' } });
  const config = await loadConfig(dir);
  assert.equal(config.vaultDir, path.join(path.resolve(dir), 'vault'));
  assert.deepEqual(config.tls, { certFile: path.join(path.resolve(dir), 'tls', 'fullchain.pem'), keyFile: path.join(path.resolve(dir), 'tls', 'privkey.pem') });
  assert.notEqual(config.vaultDir, path.resolve('vault'), 'el cwd no interviene');
});

test('admin.allowedNetworks son las redes del panel en notación CIDR: una mal escrita o una lista vacía detienen la carga (SC-2026-017)', async () => {
  const vaultDir = path.join(dir, 'vault');
  await configWith({ vaultDir, admin: { enabled: true } });
  assert.equal((await loadConfig(dir)).admin.allowedNetworks, undefined, 'sin la lista, solo esta máquina');
  await configWith({ vaultDir, admin: { enabled: true, host: '0.0.0.0', allowedNetworks: ['10.10.80.0/24', '::1/128'] } });
  assert.deepEqual((await loadConfig(dir)).admin, { enabled: true, host: '0.0.0.0', port: 8788, allowedNetworks: ['10.10.80.0/24', '::1/128'] });
  await configWith({ vaultDir, admin: { allowedNetworks: ['10.10.80.0/24', '10.10.80.1', '10.0.0.0/33'] } });
  await assert.rejects(loadConfig(dir), (error: Error) => {
    assert.match(error.message, /admin\.allowedNetworks\.1: una red en notación CIDR, como 10\.10\.80\.0\/24 o ::1\/128/);
    assert.match(error.message, /admin\.allowedNetworks\.2: una red en notación CIDR/);
    assert.doesNotMatch(error.message, /allowedNetworks\.0/);
    return true;
  });
  await configWith({ vaultDir, admin: { allowedNetworks: [] } });
  await assert.rejects(loadConfig(dir), /admin\.allowedNetworks: debe tener al menos 1 elemento\(s\)/);
});

test('el ciclo con compuerta: 3 cambios esperando a QA y 2 días para integrar por omisión; fuera de rango, la carga se detiene (SC-2026-045, criterio 4)', async () => {
  await configWith({ vaultDir: path.join(dir, 'vault') });
  assert.deepEqual((await loadConfig(dir)).workflow, { maxWaitingQa: 3, integrationGraceDays: 2 });
  await configWith({ vaultDir: path.join(dir, 'vault'), workflow: { maxWaitingQa: 0 } });
  assert.deepEqual((await loadConfig(dir)).workflow, { maxWaitingQa: 0, integrationGraceDays: 2 }, 'campo por campo');
  await configWith({ vaultDir: path.join(dir, 'vault'), workflow: { maxWaitingQa: 51 } });
  await assert.rejects(loadConfig(dir), /workflow\.maxWaitingQa/);
  await configWith({ vaultDir: path.join(dir, 'vault'), workflow: { integrationGraceDays: 31 } });
  await assert.rejects(loadConfig(dir), /workflow\.integrationGraceDays/);
});
