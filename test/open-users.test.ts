import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { access, copyFile, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, afterEach, before, beforeEach, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { migrateUsers, openUserStore } from '../src/access/open-users.ts';
import { type NewUser, UserStore } from '../src/access/users.ts';
import { type KbConfig, resolveConfig } from '../src/config.ts';
import { holdTestDatabase, resetTestDatabase, TEST_MYSQL, testDatabase, WITHOUT_MYSQL } from './mysql-helpers.ts';

const CLI = fileURLToPath(new URL('../src/cli/kb.ts', import.meta.url));
const NOW = new Date('2026-11-12T15:00:00Z');

let root: string;
let configDir: string;

/** The configuration of this folder; with `database`, the accounts live in the test database. */
function configWith(database: boolean): KbConfig {
  const auth = database ? { database: testDatabaseOrPlaceholder() } : undefined;
  return resolveConfig({ vaultDir: path.join(root, 'vault'), ...(auth ? { auth } : {}) }, configDir);
}

/** The test database when there is one; a server nobody reaches otherwise, for the checks made before connecting. */
function testDatabaseOrPlaceholder() {
  return TEST_MYSQL ? testDatabase().config : { host: '127.0.0.1', port: 1, database: 'kb_usuarios_prueba', user: 'kb_app' };
}

const env = () => ({ KB_DB_PASSWORD: TEST_MYSQL ? testDatabase().password : 'x' });

function person(user: string, extra: Partial<NewUser> = {}): NewUser {
  return { user, name: `Nombre ${user}`, email: `${user}@viamatica.test`, role: 'contribuidor', projects: ['ERP', 'ASM'], validDays: 90, ...extra };
}

/** usuarios.json as the team has it today: an administrator, two contributors and one revoked. */
async function legacyUsers(): Promise<Record<string, string>> {
  const users = new UserStore(configDir);
  await users.load();
  const tokens: Record<string, string> = {};
  tokens['vastudillo'] = await users.create(person('vastudillo', { role: 'admin', projects: ['*'] }), NOW);
  tokens['mcardenas'] = await users.create(person('mcardenas'), NOW);
  tokens['dcrespo'] = await users.create(person('dcrespo', { projects: ['MV3', 'ERP'] }), NOW);
  tokens['adasdas'] = await users.create(person('adasdas'), NOW);
  await users.revoke('adasdas');
  return tokens;
}

async function exists(file: string): Promise<boolean> {
  return access(file).then(
    () => true,
    () => false,
  );
}

let release: (() => Promise<void>) | undefined;

before(async () => {
  if (TEST_MYSQL) release = await holdTestDatabase();
});

after(async () => {
  await release?.();
});

beforeEach(async () => {
  root = await mkdtemp(path.join(os.tmpdir(), 'kb-cuentas-'));
  configDir = path.join(root, 'config');
  if (TEST_MYSQL) await resetTestDatabase();
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true, maxRetries: 3 });
});

test('sin auth.database las cuentas siguen en usuarios.json; con ella y un usuarios.json sin migrar, no arranca', async () => {
  const tokens = await legacyUsers();
  const users = await openUserStore(configWith(false));
  assert.equal(users.verify(tokens['mcardenas']!)?.user, 'mcardenas');
  await users.close();

  await assert.rejects(
    openUserStore(configWith(true), env()),
    /usuarios\.json todavía tiene los usuarios y "auth\.database" dice que viven en la base: páselos con "kb usuarios migrar"/,
  );
});

test('migrar no escribe nada sin auth.database, sin usuarios.json, con registros ilegibles o con dos usuarios del mismo correo', async () => {
  await assert.rejects(migrateUsers(configWith(false), env(), NOW), /falta "auth\.database" en kb\.config\.json/);
  await assert.rejects(
    migrateUsers(configWith(true), env(), NOW),
    /no hay .*usuarios\.json que migrar; si ya se migró, quedó como usuarios\.json\.migrado-AAAAMMDD/,
  );

  await legacyUsers();
  const file = path.join(configDir, 'usuarios.json');
  const records = JSON.parse(await readFile(file, 'utf8')) as Array<Record<string, unknown>>;
  await writeFile(file, JSON.stringify([...records, { user: 'roto' }]));
  await assert.rejects(migrateUsers(configWith(true), env(), NOW), /tiene 1 registro\(s\) ilegible\(s\): corríjalos a mano antes de migrar/);

  await writeFile(file, JSON.stringify(records.map((record) => (record['user'] === 'dcrespo' ? { ...record, email: 'MCardenas@viamatica.test' } : record))));
  await assert.rejects(migrateUsers(configWith(true), env(), NOW), /cada correo es de un solo usuario, y comparten correo: mcardenas y dcrespo/);
  assert.ok(await exists(file), 'usuarios.json sigue en su lugar');
});

test('migrar pasa a la base los usuarios con sus tokens, revocados incluidos, y renombra usuarios.json', { skip: WITHOUT_MYSQL }, async () => {
  const tokens = await legacyUsers();
  const before = new UserStore(configDir);
  await before.load();

  const result = await migrateUsers(configWith(true), env(), NOW);
  assert.deepEqual(result, { migrated: ['vastudillo', 'mcardenas', 'dcrespo', 'adasdas'], unchanged: [], renamedTo: 'usuarios.json.migrado-20261112' });
  assert.ok(!(await exists(path.join(configDir, 'usuarios.json'))));

  const users = await openUserStore(configWith(true), env());
  try {
    for (const user of ['vastudillo', 'mcardenas', 'dcrespo']) assert.equal(users.verify(tokens[user]!)?.user, user, `${user} entra con el token que ya tenía`);
    assert.equal(users.verify(tokens['adasdas']!), undefined, 'el revocado sigue sin entrar');
    const sorted = (list: ReturnType<UserStore['list']>) =>
      list.map((user) => ({ ...user, projects: [...user.projects].sort() })).sort((a, b) => a.user.localeCompare(b.user));
    assert.deepEqual(sorted(users.list()), sorted(before.list()), 'los mismos datos, con los mismos vencimientos');
  } finally {
    await users.close();
  }
});

test('migrar otra vez escribe solo lo que falta; si la base tiene a alguien con otros datos, no escribe nada', { skip: WITHOUT_MYSQL }, async () => {
  await legacyUsers();
  const file = path.join(configDir, 'usuarios.json');
  const copy = path.join(root, 'copia.json');
  await copyFile(file, copy);
  await migrateUsers(configWith(true), env(), NOW);

  await copyFile(copy, file);
  const again = await migrateUsers(configWith(true), env(), NOW);
  assert.deepEqual(again, { migrated: [], unchanged: ['vastudillo', 'mcardenas', 'dcrespo', 'adasdas'], renamedTo: 'usuarios.json.migrado-20261112-2' });

  const records = JSON.parse(await readFile(copy, 'utf8')) as Array<Record<string, unknown>>;
  const changed = [...records.map((record) => (record['user'] === 'mcardenas' ? { ...record, name: 'Otra' } : record))];
  const extra = new UserStore(path.join(root, 'otra'));
  await extra.create(person('jagurto', { role: 'lector' }), NOW);
  const [jagurto] = JSON.parse(await readFile(path.join(root, 'otra', 'usuarios.json'), 'utf8')) as unknown[];
  await writeFile(file, JSON.stringify([...changed, jagurto]));
  await assert.rejects(migrateUsers(configWith(true), env(), NOW), /la base ya tiene a mcardenas con otros datos: no se migró nada/);
  assert.ok(await exists(file), 'usuarios.json no se renombra');
  const users = await openUserStore({ ...configWith(true), configDir: path.join(root, 'vacia') }, env());
  try {
    assert.equal(users.find('jagurto'), undefined, 'jagurto tampoco entró: todo o nada');
    assert.equal(users.find('mcardenas')?.name, 'Nombre mcardenas');
  } finally {
    await users.close();
  }
});

test('si un correo ya es de otro usuario de la base, la migración no deja a nadie a medias', { skip: WITHOUT_MYSQL }, async () => {
  await legacyUsers();
  await migrateUsers(configWith(true), env(), NOW);

  const other = new UserStore(path.join(root, 'otra'));
  await other.create(person('jagurto', { role: 'lector' }), NOW);
  await other.create(person('pmora', { email: 'mcardenas@viamatica.test' }), NOW);
  const file = path.join(configDir, 'usuarios.json');
  await copyFile(path.join(root, 'otra', 'usuarios.json'), file);
  await assert.rejects(migrateUsers(configWith(true), env(), NOW), /el correo mcardenas@viamatica\.test ya lo usa otro usuario/);
  assert.ok(await exists(file), 'usuarios.json no se renombra');
  const users = await openUserStore({ ...configWith(true), configDir: path.join(root, 'vacia') }, env());
  try {
    assert.equal(users.find('jagurto'), undefined, 'jagurto, que se escribió primero, tampoco quedó: todo o nada');
    assert.equal(users.find('pmora'), undefined);
  } finally {
    await users.close();
  }
});

// 21 commands, each starting Node with the whole server: on a loaded Windows machine one takes from 3 to 29 s, and the
// test took 174 s one day and 294 s another with the same code.
test('la CLI migra y después trabaja con la base, y cada comando termina: la conexión se cierra', { skip: WITHOUT_MYSQL, timeout: 600_000 }, async () => {
  const kb = (args: string[], extra: Record<string, string> = {}) => {
    const clean = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^KB_/i.test(name)));
    return new Promise<{ code: number; stdout: string; stderr: string }>((resolve) => {
      execFile(
        process.execPath,
        [CLI, ...args],
        { env: { ...clean, KB_CONFIG_DIR: configDir, KB_USER: 'vastudillo', ...env(), ...extra }, windowsHide: true, timeout: 60_000 },
        (error, stdout, stderr) => resolve({ code: error ? Number(error.code ?? 1) : 0, stdout, stderr }),
      );
    });
  };
  assert.equal((await kb(['init', '--vault', path.join(root, 'vault')])).code, 0);
  const created = await kb(['usuarios', 'crear', 'vastudillo', '--rol', 'admin', '--nombre', 'Victor', '--email', 'v@viamatica.test', '--proyectos', '*']);
  assert.equal(created.code, 0, created.stderr);
  const withoutDatabase = await kb(['usuarios', 'contrasena', 'vastudillo']);
  assert.notEqual(withoutDatabase.code, 0);
  assert.match(withoutDatabase.stderr, /\[NOT_CONFIGURED\] Las contraseñas existen solo con las cuentas en la base de datos/);
  const configFile = path.join(configDir, 'kb.config.json');
  const config = JSON.parse(await readFile(configFile, 'utf8')) as Record<string, unknown>;
  await writeFile(configFile, JSON.stringify({ ...config, auth: { database: testDatabase().config } }));

  const listedBefore = await kb(['usuarios', 'listar']);
  assert.notEqual(listedBefore.code, 0, 'sin migrar, no trabaja con la base vacía');
  assert.match(listedBefore.stderr, /kb usuarios migrar/);

  const migrated = await kb(['usuarios', 'migrar']);
  assert.equal(migrated.code, 0, migrated.stderr);
  assert.match(
    migrated.stdout,
    /Usuarios pasados a la base: vastudillo\. usuarios\.json quedó como usuarios\.json\.migrado-\d{8}; los tokens siguen valiendo\./,
  );

  const added = await kb(['usuarios', 'crear', 'jagurto', '--rol', 'lector', '--nombre', 'Jorge', '--email', 'j@viamatica.test', '--proyectos', '*']);
  assert.equal(added.code, 0, added.stderr);
  const listed = await kb(['usuarios', 'listar']);
  assert.equal(listed.code, 0, listed.stderr);
  assert.match(listed.stdout, /vastudillo/);
  assert.match(listed.stdout, /jagurto/);
  assert.ok(!(await exists(path.join(configDir, 'usuarios.json'))), 'el usuario nuevo vive en la base, no en un usuarios.json nuevo');

  const temporary = await kb(['usuarios', 'contrasena', 'jagurto']);
  assert.equal(temporary.code, 0, temporary.stderr);
  assert.match(temporary.stdout, /Contraseña temporal de jagurto \(se muestra UNA sola vez.*\):\n\n[a-km-zA-HJ-NP-Z2-9]{4}(-[a-km-zA-HJ-NP-Z2-9]{4}){3}\n/);
  const unlocked = await kb(['usuarios', 'desbloquear', 'jagurto']);
  assert.equal(unlocked.code, 0, unlocked.stderr);
  assert.match(unlocked.stdout, /Cuenta de jagurto desbloqueada/);
  const nobody = await kb(['usuarios', 'desbloquear', 'nadie']);
  assert.match(nobody.stderr, /\[NOT_FOUND\] No hay un usuario activo nadie/);
  const noFactor = await kb(['usuarios', 'quitar-2fa', 'jagurto']);
  assert.match(noFactor.stderr, /\[NOT_FOUND\] jagurto no tiene segundo factor/);

  const withoutAddress = await kb(['clientes', 'listar']);
  assert.match(withoutAddress.stderr, /\[NOT_CONFIGURED\].*"publicUrl"/);
  await writeFile(configFile, JSON.stringify({ ...config, auth: { database: testDatabase().config }, publicUrl: 'https://kb.test:8787' }));
  const manual = await kb(['clientes', 'registrar', '--nombre', 'Claude Code de Jorge', '--puerto', '8080']);
  assert.equal(manual.code, 0, manual.stderr);
  const clientId = /Cliente (kbcl_[\w-]{22}) registrado/.exec(manual.stdout)?.[1];
  assert.ok(clientId, manual.stdout);
  assert.match(manual.stdout, new RegExp(`claude mcp add --transport http --client-id ${clientId} --callback-port 8080 kb https://kb\\.test:8787/mcp`));
  assert.match((await kb(['clientes', 'listar'])).stdout, new RegExp(`${clientId}.*Claude Code de Jorge.*manual`));
  const removed = await kb(['clientes', 'quitar', clientId]);
  assert.equal(removed.code, 0, removed.stderr);
  assert.match(removed.stdout, /sus tokens dejaron de funcionar/);
  assert.match((await kb(['clientes', 'listar'])).stdout, /No hay clientes registrados/);
  assert.match((await kb(['clientes', 'registrar', '--nombre', 'x'])).stderr, /Uso: kb clientes registrar/);

  const robot = await kb([
    'usuarios',
    'crear',
    'prueba-humo',
    '--servicio',
    '--rol',
    'lector',
    '--nombre',
    'Prueba de humo',
    '--email',
    'humo@viamatica.test',
    '--proyectos',
    '*',
  ]);
  assert.equal(robot.code, 0, robot.stderr);
  assert.match(robot.stdout, /^Cuenta de servicio prueba-humo creada \(lector\)\. Token \(se muestra UNA sola vez; guárdelo en los secretos/);
  assert.match((await kb(['usuarios', 'listar'])).stdout, /prueba-humo.*servicio/);
  assert.match((await kb(['usuarios', 'contrasena', 'prueba-humo'])).stderr, /\[INVALID_ARGUMENT\] prueba-humo es una cuenta de servicio/);

  const withoutPassword = await kb(['usuarios', 'listar'], { KB_DB_PASSWORD: '' });
  assert.notEqual(withoutPassword.code, 0);
  assert.match(withoutPassword.stderr, /falta la variable KB_DB_PASSWORD/);

  const audit = await readFile(path.join(configDir, 'auditoria', `${new Date().toISOString().slice(0, 7)}.jsonl`), 'utf8');
  assert.match(audit, /"tool":"migrar_usuarios","ids":\["USR-vastudillo"\]/);
  assert.match(audit, /"user":"vastudillo".*"tool":"fijar_contrasena_temporal","ids":\["USR-jagurto"\],"result":"ok"/);
  assert.match(audit, /"tool":"desbloquear_usuario","ids":\["USR-jagurto"\],"result":"ok"/);
  assert.match(audit, new RegExp(`"client":"cli".*"tool":"registrar_cliente","ids":\\["${clientId}"\\],"result":"ok"`));
  assert.match(audit, new RegExp(`"tool":"quitar_cliente","ids":\\["${clientId}"\\],"result":"ok"`));
  assert.ok(!audit.includes(temporary.stdout.trim().split('\n').at(-1)!), 'la contraseña temporal no se audita');
});
