import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { type Database, DatabaseError, openDatabase } from '../src/access/db.ts';
import { MysqlUserBackend } from '../src/access/mysql-users.ts';
import { checkSchema } from '../src/access/schema.ts';
import { type NewUser, UserStore, UserStoreError } from '../src/access/users.ts';
import { holdTestDatabase, resetTestDatabase, runTestScript, TEST_MYSQL, testDatabase, WITHOUT_MYSQL } from './mysql-helpers.ts';

const opened: Database[] = [];
let release: (() => Promise<void>) | undefined;

/** A connection to the test database; closed after the file. */
function connect(): Database {
  const { config, password } = testDatabase();
  const db = openDatabase(config, password);
  opened.push(db);
  return db;
}

/** A store over the test database that reads it again on every request, like two processes would see each other. */
async function store(db = connect()): Promise<UserStore> {
  const users = new UserStore(new MysqlUserBackend(db, 0));
  await users.load();
  return users;
}

function person(user: string, extra: Partial<NewUser> = {}): NewUser {
  return { user, name: `Nombre ${user}`, email: `${user}@viamatica.test`, role: 'contribuidor', projects: ['MV3', 'ERP'], validDays: 30, ...extra };
}

before(async () => {
  if (TEST_MYSQL) release = await holdTestDatabase();
});

beforeEach(async () => {
  if (TEST_MYSQL) await resetTestDatabase();
});

after(async () => {
  await Promise.all(opened.map((db) => db.close().catch(() => undefined)));
  await release?.();
});

test('sin KB_DB_PASSWORD no hay conexión, y un servidor que no responde es un error que lo dice', async () => {
  const config = { host: '127.0.0.1', port: 1, database: 'kb_usuarios', user: 'kb_app', tls: false };
  assert.throws(() => openDatabase(config, undefined), /kb_usuarios en 127\.0\.0\.1:1: falta la variable KB_DB_PASSWORD con la contraseña del usuario kb_app/);
  const db = openDatabase(config, 'x');
  try {
    await assert.rejects(db.rows('SELECT 1'), (error: DatabaseError) => {
      assert.ok(error instanceof DatabaseError);
      assert.match(error.message, /^kb_usuarios en 127\.0\.0\.1:1: no responde \(ECONNREFUSED\)$/);
      return true;
    });
  } finally {
    await db.close();
  }
});

test('una contraseña equivocada dice que se revise KB_DB_PASSWORD', { skip: WITHOUT_MYSQL }, async () => {
  const { config } = testDatabase();
  const db = openDatabase(config, 'no-es-la-clave');
  try {
    await assert.rejects(db.rows('SELECT 1'), /acceso denegado al usuario .*: revise la variable KB_DB_PASSWORD/);
  } finally {
    await db.close();
  }
});

test('el arranque se detiene si faltan las tablas o el esquema no es la versión que el servidor necesita', { skip: WITHOUT_MYSQL }, async () => {
  const db = connect();
  await resetTestDatabase({ schema: false });
  await assert.rejects(checkSchema(db), /faltan las tablas autorizacion, .*usuario_proyecto; créelas con docs\/sql\/kb_usuarios-v2.sql/);
  await resetTestDatabase();
  await checkSchema(db);
  await db.run('UPDATE esquema SET version = 3');
  await assert.rejects(checkSchema(db), /el esquema es la versión 3 y este servidor necesita la 2/);
});

test('un usuario en MySQL entra con su token; otro proceso lo ve; renovar corta el token anterior y revocar corta al usuario', {
  skip: WITHOUT_MYSQL,
}, async () => {
  const db = connect();
  const server = await store();
  const cli = await store(db);
  /** What the database keeps besides what the store shows: tokens still valid, and when the user was revoked. */
  const stored = async () => {
    const [row] = await db.rows<{ live: number; revoked: string | null }>(
      `SELECT (SELECT COUNT(*) FROM token t WHERE t.usuario_id = u.id AND t.revocado_en IS NULL) AS live, u.revocado_en AS revoked
         FROM usuario u WHERE u.nombre_usuario = 'dcrespo'`,
    );
    return [Number(row?.live), row?.revoked === null ? 'vigente' : 'revocado'];
  };
  const token = await cli.create(person('dcrespo'));
  assert.equal(cli.verify(token)?.user, 'dcrespo');
  assert.deepEqual(await stored(), [1, 'vigente']);

  await server.refresh();
  const record = server.verify(token);
  assert.equal(record?.user, 'dcrespo', 'el servidor ve lo que creó la CLI');
  assert.deepEqual(record?.projects, ['ERP', 'MV3']);
  assert.equal(record?.created, server.list()[0]?.created);

  const renewed = await cli.renew('dcrespo', 60);
  await server.refresh();
  assert.equal(server.verify(token), undefined, 'el token anterior ya no entra');
  assert.equal(server.verify(renewed)?.user, 'dcrespo');
  assert.deepEqual(await stored(), [1, 'vigente'], 'el token anterior queda revocado también en la base');

  assert.equal(await cli.revoke('dcrespo'), true);
  await server.refresh();
  assert.equal(server.verify(renewed), undefined, 'revocado no entra');
  assert.equal(server.list()[0]?.active, false);
  assert.equal(server.find('dcrespo'), undefined);
  assert.deepEqual(await stored(), [0, 'revocado'], 'revocar al usuario revoca sus tokens y anota cuándo');

  const again = await cli.create(person('dcrespo', { projects: ['*'], role: 'lector' }));
  await server.refresh();
  assert.equal(server.verify(again)?.role, 'lector', 'un revocado se reemplaza con el mismo nombre');
  assert.deepEqual(server.find('dcrespo')?.projects, ['*']);
  assert.equal(server.verify(renewed), undefined, 'y su token viejo sigue sin entrar');
  assert.deepEqual(await stored(), [1, 'vigente']);
});

test('un token revocado a mano en la base corta al usuario como una revocación', { skip: WITHOUT_MYSQL }, async () => {
  const db = connect();
  const users = await store(db);
  const token = await users.create(person('dfranco'));
  await db.run(`UPDATE token SET revocado_en = '2026-11-12 10:00:00.000' WHERE tipo = 'personal'`);
  await users.refresh();
  assert.equal(users.verify(token), undefined);
  assert.equal(users.list()[0]?.active, false);
});

test('escribir lee la base de nuevo aunque no haya pasado refreshMs: no se pisa un usuario que otro proceso acaba de crear', {
  skip: WITHOUT_MYSQL,
}, async () => {
  const slow = new UserStore(new MysqlUserBackend(connect(), 60_000));
  await slow.load();
  const other = await store();
  const token = await other.create(person('jojeda'));
  await assert.rejects(slow.create(person('jojeda', { name: 'Otro' })), /el usuario jojeda ya existe y está activo/);
  await other.refresh();
  assert.equal(other.verify(token)?.name, 'Nombre jojeda', 'el primero sigue intacto');
});

test('editar cambia nombre, correo, rol, proyectos y vencimiento, y lo ve otro proceso', { skip: WITHOUT_MYSQL }, async () => {
  const server = await store();
  const cli = await store();
  const now = new Date();
  const token = await cli.create(person('jagurto', { role: 'lector', projects: ['ERP'] }), now);
  const expires = new Date(now.getTime() + 5 * 86_400_000).toISOString();
  await cli.update('jagurto', { name: 'Jorge A.', email: 'ja@viamatica.test', role: 'revisor', projects: ['ASM', 'BVG'], expires });
  await server.refresh();
  const record = server.verify(token);
  assert.deepEqual(
    [record?.name, record?.email, record?.role, record?.projects, record?.expires],
    ['Jorge A.', 'ja@viamatica.test', 'revisor', ['ASM', 'BVG'], expires],
  );
  assert.deepEqual(
    server.expiringSoon(14, now).map(({ user }) => user),
    ['jagurto'],
    'el vencimiento vive en el token y avisa',
  );

  await cli.update('jagurto', { expires: new Date(now.getTime() - 1000).toISOString() });
  await server.refresh();
  assert.equal(server.verify(token), undefined, 'vencido no entra');
});

test('un correo que ya usa otro usuario se rechaza y la memoria no queda con el cambio', { skip: WITHOUT_MYSQL }, async () => {
  const users = await store();
  await users.create(person('mcardenas'));
  await assert.rejects(users.create(person('otro', { email: 'mcardenas@viamatica.test' })), (error: Error) => {
    assert.ok(error instanceof UserStoreError);
    assert.equal(error.message, 'el correo mcardenas@viamatica.test ya lo usa otro usuario');
    return true;
  });
  assert.deepEqual(
    users.list().map(({ user }) => user),
    ['mcardenas'],
  );
});

test('con la base caída, los usuarios ya leídos siguen entrando y el problema se informa', { skip: WITHOUT_MYSQL }, async () => {
  const db = connect();
  let down = false;
  const flaky: Database = {
    ...db,
    rows: (statement, params) =>
      down ? Promise.reject(new DatabaseError(`${db.where}: no responde (ECONNREFUSED)`, 'ECONNREFUSED')) : db.rows(statement, params),
  };
  const writer = await store(db);
  const token = await writer.create(person('castudillo', { role: 'revisor' }));
  const users = await store(flaky);
  down = true;
  await users.refresh();
  assert.deepEqual(users.problems(), [`${db.where}: no responde (ECONNREFUSED)`]);
  assert.equal(users.verify(token)?.user, 'castudillo');
  down = false;
  await users.refresh();
  assert.deepEqual(users.problems(), [], 'vuelve sola cuando la base responde');
});

test('un usuario sin token personal en la base queda aparte: no entra y no se pisa', { skip: WITHOUT_MYSQL }, async () => {
  const db = connect();
  await db.run(
    `INSERT INTO usuario (nombre_usuario, nombre, email, rol, todos_los_proyectos, activo, creado_en)
     VALUES ('amano', 'A mano', 'amano@viamatica.test', 'lector', 1, 1, '2026-11-12 10:00:00.000')`,
  );
  const users = await store(db);
  assert.deepEqual(users.list(), []);
  assert.match(users.warnings().join('\n'), /1 registro\(s\) ilegible\(s\)/);
  await assert.rejects(users.create(person('amano')), /el usuario amano figura en un registro ilegible de .*kb_usuarios_prueba/);
});

test('los usuarios se vuelven a leer cuando pasa refreshMs, no en cada pedido', { skip: WITHOUT_MYSQL }, async () => {
  const db = connect();
  const backend = new MysqlUserBackend(db, 60_000);
  assert.equal(await backend.changed(), true, 'sin leer, hay que leer');
  await backend.read();
  assert.equal(await backend.changed(), false, 'recién leído, no');
});

test('una cuenta de servicio se guarda como tal en la base, se lee así desde otro proceso y no cambia al editarla', { skip: WITHOUT_MYSQL }, async () => {
  const db = connect();
  const users = await store(db);
  const token = await users.create(person('prueba-humo', { service: true, role: 'lector', projects: ['*'] }));
  await users.create(person('dfranco'));
  const [row] = await db.rows<{ tipo: string }>("SELECT tipo_cuenta AS tipo FROM usuario WHERE nombre_usuario = 'prueba-humo'");
  assert.equal(row?.tipo, 'servicio');

  const other = await store();
  assert.equal(other.verify(token)?.service, true, 'otro proceso la lee como cuenta de servicio');
  assert.equal('service' in other.list().find((record) => record.user === 'dfranco')!, false, 'una persona no lleva la marca');
  await other.update('prueba-humo', { name: 'Humo' });
  await other.renew('prueba-humo', 30);
  const [after] = await db.rows<{ tipo: string }>("SELECT tipo_cuenta AS tipo FROM usuario WHERE nombre_usuario = 'prueba-humo'");
  assert.equal(after?.tipo, 'servicio', 'editarla o renovar su token no la vuelve persona');
});

test('los datos de la persona (SC-2026-049) se guardan en usuario_datos, los lee otro proceso, se borran al vaciarlos y con la cuenta; una base v1 se migra corriendo el mismo script', {
  skip: WITHOUT_MYSQL,
}, async () => {
  const db = connect();
  const users = await store(db);
  await users.create(
    person('mvera', { datos: { cargo: 'Analista', area: 'Soporte', telefono: '099 555 0123', vinculo: 'proveedor', fin_acceso: '2099-03-31' } }),
  );
  const other = await store();
  assert.deepEqual(other.find('mvera')?.datos, {
    cargo: 'Analista',
    area: 'Soporte',
    telefono: '099 555 0123',
    vinculo: 'proveedor',
    fin_acceso: '2099-03-31',
  });
  await other.update('mvera', { datos: { area: 'Calidad' } });
  assert.deepEqual((await store()).find('mvera')?.datos, { area: 'Calidad' }, 'lo que se manda reemplaza entero lo que se sabía');
  await other.update('mvera', { datos: {} });
  const [{ filas } = { filas: -1 }] = await db.rows<{ filas: number }>('SELECT COUNT(*) AS filas FROM usuario_datos');
  assert.equal(Number(filas), 0, 'sin datos, sin fila');
  await other.update('mvera', { datos: { telefono: '0991234567' } });
  await db.run("DELETE FROM usuario WHERE nombre_usuario = 'mvera'");
  const [{ quedan } = { quedan: -1 }] = await db.rows<{ quedan: number }>('SELECT COUNT(*) AS quedan FROM usuario_datos');
  assert.equal(Number(quedan), 0, 'se borran con la cuenta');

  // A database of the version 1: without the table and with its version. Running the script of the version 2 migrates it.
  const token = await users.create(person('dfranco'));
  await db.run('DROP TABLE usuario_datos');
  await db.run('DELETE FROM esquema');
  await db.run('INSERT INTO esquema (version) VALUES (1)');
  await assert.rejects(checkSchema(db), /faltan las tablas usuario_datos/);
  await runTestScript();
  await checkSchema(db);
  assert.equal((await store(db)).verify(token)?.user, 'dfranco', 'y no toca lo que ya había');
});
