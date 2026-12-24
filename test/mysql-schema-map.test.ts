import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { access } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { openDatabase, type Database } from '../src/access/db.ts';
import { extractFromServer, extractSchema, readPrivileges, writePrivileges } from '../src/schema-map/mysql-schema.ts';
import { holdTestDatabase, resetTestDatabase, TEST_MYSQL, testDatabase, WITHOUT_MYSQL } from './mysql-helpers.ts';

/**
 * The map of the database read from a real MySQL: the test database has the 15 tables of the accounts
 * (`docs/sql/kb_usuarios-v1.sql`, 18 foreign keys), plus a table with comments, a composite foreign key
 * and a view made here. The test user can write there, so the extraction itself must refuse it.
 */

let release: (() => Promise<void>) | undefined;
let database: Database;
const NOW = new Date('2026-11-17T15:00:00.000Z');

/**
 * What the map keeps as the server writes it, and the server's version changes: MySQL 8.0.19 stopped showing the
 * display width of integers (`int unsigned`; 5.7 says `int(10) unsigned`), and MySQL 8 reports a foreign key's
 * action left unsaid as `NO ACTION` (5.7, `RESTRICT`: the same thing in InnoDB). The test database was 5.7.27 on the
 * database server until 2026-12-24 and is 8.4 in Docker on the administrator's PC since then.
 */
function asTheServerWrites(engineVersion: string): { unsignedInt: string; unsaidAction: string } {
  const [major = 0, minor = 0, patch = 0] = (/^(\d+)\.(\d+)\.(\d+)/.exec(engineVersion) ?? []).slice(1).map(Number);
  const withWidth = major < 8 || (major === 8 && minor === 0 && patch < 19);
  return { unsignedInt: withWidth ? 'int(10) unsigned' : 'int unsigned', unsaidAction: major < 8 ? 'RESTRICT' : 'NO ACTION' };
}

async function adminConnection() {
  const { config, password } = testDatabase();
  return mysql.createConnection({ host: config.host, port: config.port, database: config.database, user: config.user, password });
}

before(async () => {
  if (!TEST_MYSQL) return;
  release = await holdTestDatabase();
  await resetTestDatabase();
  const connection = await adminConnection();
  try {
    await connection.query(
      `CREATE TABLE zz_mapa_detalle (
         usuario_id INT UNSIGNED NOT NULL,
         proyecto_codigo VARCHAR(8) NOT NULL,
         linea INT UNSIGNED NOT NULL COMMENT 'Número de línea',
         valor DECIMAL(14,2) NULL DEFAULT 0 COMMENT 'Debe positivo, haber negativo',
         PRIMARY KEY (usuario_id, proyecto_codigo, linea),
         UNIQUE KEY uq_linea (linea, valor),
         CONSTRAINT fk_mapa_up FOREIGN KEY (usuario_id, proyecto_codigo) REFERENCES usuario_proyecto (usuario_id, proyecto_codigo) ON DELETE CASCADE
       ) ENGINE=InnoDB COMMENT='Tabla de la prueba del mapa'`,
    );
    await connection.query('CREATE VIEW zz_mapa_vista AS SELECT id, nombre_usuario FROM usuario');
  } finally {
    await connection.end();
  }
  const { config, password } = testDatabase();
  database = openDatabase({ ...config, database: 'information_schema' }, password, { statementTimeoutMs: 60_000 });
});

after(async () => {
  if (!TEST_MYSQL) return;
  await database?.close();
  try {
    await resetTestDatabase();
  } finally {
    await release?.();
  }
});

test('el extractor lee tablas, columnas, claves, índices, comentarios y vistas de un MySQL real, sin filas', { skip: WITHOUT_MYSQL }, async () => {
  const schema = testDatabase().config.database;
  const model = await extractSchema(database, schema, NOW);
  assert.equal(model.esquema, schema);
  assert.match(model.version_motor, /^\d+\.\d+/);
  const { unsignedInt, unsaidAction } = asTheServerWrites(model.version_motor);
  assert.equal(model.rutinas, 0);
  const tables = model.tablas.filter((table) => table.clase === 'tabla');
  assert.equal(tables.length, 16, 'las 15 tablas de las cuentas y la de la prueba');
  assert.equal(
    tables.reduce((total, table) => total + table.claves_foraneas.length, 0),
    19,
    'las 18 claves foráneas de las cuentas y la de la prueba',
  );
  const byName = new Map(model.tablas.map((table) => [table.nombre, table]));
  assert.deepEqual(byName.get('usuario')?.claves_primarias, ['id']);
  assert.equal(byName.get('usuario')?.motor, 'InnoDB');
  assert.deepEqual(byName.get('usuario_proyecto')?.claves_primarias, ['usuario_id', 'proyecto_codigo']);
  assert.deepEqual(
    byName
      .get('token')
      ?.claves_foraneas.map((key) => `${key.nombre}:${key.columnas.join('+')}→${key.tabla_destino}.${key.columnas_destino.join('+')} ${key.al_borrar}`)
      .sort(),
    [
      'fk_token_autorizacion:autorizacion_id→autorizacion.id SET NULL',
      'fk_token_cliente:cliente_id→cliente_oauth.id SET NULL',
      'fk_token_reemplaza:reemplaza_a→token.id SET NULL',
      'fk_token_usuario:usuario_id→usuario.id CASCADE',
    ],
  );

  const detail = byName.get('zz_mapa_detalle');
  assert.equal(detail?.comentario, 'Tabla de la prueba del mapa');
  assert.deepEqual(detail?.claves_primarias, ['usuario_id', 'proyecto_codigo', 'linea']);
  assert.deepEqual(detail?.columnas, [
    { nombre: 'usuario_id', tipo: unsignedInt, nulo: false },
    { nombre: 'proyecto_codigo', tipo: 'varchar(8)', nulo: false },
    { nombre: 'linea', tipo: unsignedInt, nulo: false, comentario: 'Número de línea' },
    { nombre: 'valor', tipo: 'decimal(14,2)', nulo: true, comentario: 'Debe positivo, haber negativo' },
  ]);
  assert.deepEqual(
    detail?.indices.find((index) => index.nombre === 'uq_linea'),
    { nombre: 'uq_linea', unico: true, columnas: ['linea', 'valor'] },
  );
  assert.deepEqual(detail?.claves_foraneas, [
    {
      nombre: 'fk_mapa_up',
      columnas: ['usuario_id', 'proyecto_codigo'],
      esquema_destino: schema,
      tabla_destino: 'usuario_proyecto',
      columnas_destino: ['usuario_id', 'proyecto_codigo'],
      al_borrar: 'CASCADE',
      al_actualizar: unsaidAction,
    },
  ]);
  assert.deepEqual(byName.get('zz_mapa_vista'), {
    nombre: 'zz_mapa_vista',
    clase: 'vista',
    columnas: [
      { nombre: 'id', tipo: unsignedInt, nulo: false },
      { nombre: 'nombre_usuario', tipo: 'varchar(64)', nulo: false },
    ],
    claves_primarias: [],
    indices: [],
    claves_foraneas: [],
  });
  assert.ok(!JSON.stringify(model).includes('"0.00"') && !JSON.stringify(model).includes('DEFAULT'), 'sin valores por omisión');

  await assert.rejects(extractSchema(database, 'no_existe_esta_base', NOW), /el esquema no_existe_esta_base no existe/);
});

test('un usuario que puede escribir no lee el mapa: la extracción se niega y dice qué puede hacer', { skip: WITHOUT_MYSQL }, async () => {
  const writes = writePrivileges(await readPrivileges(database));
  const schema = testDatabase().config.database;
  assert.ok(
    writes.some((write) => write.startsWith('INSERT en ') || write.startsWith('ALL PRIVILEGES en ')),
    writes.join(', '),
  );
  assert.ok(writes.every((write) => !write.startsWith('SELECT ')));
  const { config, password } = testDatabase();
  await assert.rejects(
    extractFromServer({ host: config.host, port: config.port, user: config.user, schema, tls: false, password }),
    new RegExp(`el usuario ${config.user} puede cambiar la base \\(.*INSERT en .*\\): el mapa se lee con un usuario de solo lectura`),
  );
});

test('una contraseña equivocada dice qué variable revisar y nunca muestra la contraseña', { skip: WITHOUT_MYSQL }, async () => {
  const { config, password } = testDatabase();
  const wrong = `${password}-equivocada`;
  await assert.rejects(
    extractFromServer({ host: config.host, port: config.port, user: config.user, schema: config.database, tls: false, password: wrong }),
    (error: Error) => {
      assert.match(error.message, new RegExp(`acceso denegado al usuario ${config.user}: revise la variable KB_BD_PASSWORD`));
      assert.ok(!error.message.includes(wrong));
      return true;
    },
  );
});

test('kb bd extraer con ese usuario termina con error y no escribe el archivo', { skip: WITHOUT_MYSQL }, async () => {
  const { config, password } = testDatabase();
  const CLI = fileURLToPath(new URL('../src/cli/kb.ts', import.meta.url));
  const clean = Object.fromEntries(Object.entries(process.env).filter(([name]) => !/^KB_/i.test(name)));
  const args = [CLI, 'bd', 'extraer', '--host', config.host, '--puerto', String(config.port), '--usuario-bd', config.user];
  const output = path.join(os.tmpdir(), `kb-mapa-no-se-escribe-${process.pid}.json`);
  const outcome = await new Promise<{ code: number; stderr: string }>((resolve) => {
    execFile(
      process.execPath,
      [...args, '--esquema', config.database, '--salida', output],
      { env: { ...clean, KB_BD_PASSWORD: password }, windowsHide: true, timeout: 120_000 },
      (error, _stdout, stderr) => resolve({ code: error ? Number(error.code ?? 1) : 0, stderr }),
    );
  });
  assert.equal(outcome.code, 1);
  assert.match(outcome.stderr, /usuario de solo lectura/);
  assert.ok(!outcome.stderr.includes(password), 'la contraseña nunca sale en un mensaje');
  await assert.rejects(access(output), { code: 'ENOENT' });
});
