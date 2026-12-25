import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { ROLES } from '../src/access/roles.ts';
import { SCHEMA_VERSION, TABLES } from '../src/access/schema.ts';
import { PROJECT_CODE } from '../src/knowledge/ids.ts';

/** The accounts database (ADR-023): the DBA or the administrator runs it by hand, so it is checked here. */
const SCRIPT = new URL('../docs/sql/kb_usuarios-v2.sql', import.meta.url);
/** The script as text, whatever line endings a copy edited on Windows has. */
const readScript = async () => (await readFile(SCRIPT, 'utf8')).replaceAll('\r\n', '\n');
const TABLE_OPTIONS = 'ENGINE=InnoDB ROW_FORMAT=DYNAMIC DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';

test('el script de kb_usuarios se puede volver a correr sin borrar nada, y cada tabla sirve también en un MySQL 5.7 con formato COMPACT', async () => {
  const sql = await readScript();
  const tables = [...sql.matchAll(/^CREATE TABLE (IF NOT EXISTS )?(\w+) \([\s\S]*?^\) ([^;]*);/gm)];
  assert.ok(tables.length > 0, 'el script crea tablas');
  for (const [, ifNotExists, name, options] of tables) {
    assert.ok(ifNotExists, `${name}: CREATE TABLE IF NOT EXISTS, para volver a correrlo`);
    // utf8mb4 needs DYNAMIC: an email of 254 characters is 1016 bytes, over the 767 of COMPACT.
    assert.equal(options, TABLE_OPTIONS, name);
  }
  assert.equal(Number(/debe mostrar (\d+) tablas/.exec(sql)?.[1]), tables.length, 'la comprobación final anuncia las tablas que crea');
  assert.deepEqual(tables.map(([, , name]) => name).sort(), [...TABLES], 'las tablas que el servidor comprueba al arrancar (schema.ts)');
  assert.ok(SCRIPT.pathname.endsWith(`-v${SCHEMA_VERSION}.sql`), 'el servidor necesita la versión de este script');
  assert.match(sql, /^CREATE DATABASE IF NOT EXISTS kb_usuarios CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;$/m);
  assert.doesNotMatch(sql, /^\s*(DROP|TRUNCATE|DELETE|ALTER|UPDATE|REPLACE)\b/im, 'nada que borre o cambie lo que ya existe');
  assert.doesNotMatch(sql, /^\s*INSERT\s+(?!IGNORE\b)/im, 'cada INSERT es IGNORE: la segunda vez no falla');
  assert.match(sql, /^INSERT IGNORE INTO esquema \(version\) VALUES \(2\);$/m, 'el archivo v2 registra la versión 2');
  // SC-2026-049: the version 2 only adds a table, so running the script over a database of the version 1 migrates it.
  assert.match(sql, /^CREATE TABLE IF NOT EXISTS usuario_datos \(/m);
  assert.match(sql, /CONSTRAINT fk_datos_usuario FOREIGN KEY \(usuario_id\) REFERENCES usuario\(id\) ON DELETE CASCADE/, 'los datos se borran con la cuenta');
  assert.ok(sql.indexOf('CREATE TABLE IF NOT EXISTS usuario (') < sql.indexOf('CREATE TABLE IF NOT EXISTS usuario_datos ('), 'después de la tabla que nombra');
});

test('el script carga los roles del servidor en su orden, y el código de proyecto cabe en su columna', async () => {
  const sql = await readScript();
  const roles = [...sql.matchAll(/^\s*\('(\w+)', (\d+), '[^']+'\)[,;]$/gm)].map(([, code, level]) => [code, Number(level)]);
  assert.deepEqual(
    roles,
    ROLES.map((role, index) => [role, index + 1]),
  );

  const longest = Number(/\{\d+,(\d+)\}/.exec(PROJECT_CODE.source)?.[1]);
  const column = Number(/^\s*proyecto_codigo VARCHAR\((\d+)\) NOT NULL,$/m.exec(sql)?.[1]);
  assert.ok(column >= longest, `proyecto_codigo VARCHAR(${column}) < ${longest}, el código más largo que acepta el vault`);
});
