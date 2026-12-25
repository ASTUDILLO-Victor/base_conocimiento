import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';
import type { DatabaseConfig } from '../src/config.ts';

/**
 * The test database, only when `KB_TEST_MYSQL` says how to reach it:
 * `mysql://usuario:clave@servidor:3306/kb_usuarios_prueba`. Without it, the tests that need MySQL are
 * skipped; the real `kb_usuarios` is never a test database.
 */
export const TEST_MYSQL = process.env['KB_TEST_MYSQL'];
export const WITHOUT_MYSQL = TEST_MYSQL ? false : 'sin KB_TEST_MYSQL (mysql://usuario:clave@servidor:3306/kb_usuarios_prueba)';

const SCRIPT = new URL('../docs/sql/kb_usuarios-v2.sql', import.meta.url);

export function testDatabase(): { config: DatabaseConfig; password: string } {
  if (!TEST_MYSQL) throw new Error('KB_TEST_MYSQL no está definida');
  const url = new URL(TEST_MYSQL);
  const database = decodeURIComponent(url.pathname.slice(1));
  if (!database || database === 'kb_usuarios') throw new Error(`KB_TEST_MYSQL debe nombrar una base de pruebas, nunca ${database || '(ninguna)'}`);
  return {
    config: { host: url.hostname, port: Number(url.port || 3306), database, user: decodeURIComponent(url.username), tls: false },
    password: decodeURIComponent(url.password),
  };
}

/**
 * Keeps the test database for one test file until the returned function is called. `node --test` runs
 * the files in parallel, and two files emptying the same database would break each other: the other
 * one waits, up to 5 minutes. A process that dies loses its connection, and with it the lock; a
 * connection the network cut off is still alive for the server, which lets it go after 15 minutes idle
 * (`wait_timeout`), not after the 8 hours of its default.
 */
export async function holdTestDatabase(): Promise<() => Promise<void>> {
  const { config, password } = testDatabase();
  const { host, port, database, user } = config;
  const name = `kb-mcp-pruebas-${database}`;
  const connection = await mysql.createConnection({ host, port, database, user, password });
  await connection.query('SET SESSION wait_timeout = 900');
  const [[row]] = await connection.query<mysql.RowDataPacket[]>('SELECT GET_LOCK(?, 300) AS held', [name]);
  if (row?.['held'] !== 1) {
    await connection.end();
    throw new Error(`otra prueba sigue usando ${database} después de 5 minutos (una conexión que cortó la red lo suelta a los 15)`);
  }
  return async () => {
    await connection.query('SELECT RELEASE_LOCK(?)', [name]);
    await connection.end();
  };
}

/** Empties the test database and, with `schema`, creates the tables with the same script the DBA runs. */
export async function resetTestDatabase({ schema = true } = {}): Promise<void> {
  const { config, password } = testDatabase();
  const { host, port, database, user } = config;
  const connection = await mysql.createConnection({ host, port, database, user, password, multipleStatements: true });
  try {
    const [tables] = await connection.query<mysql.RowDataPacket[]>(
      'SELECT table_name AS name, table_type AS type FROM information_schema.tables WHERE table_schema = DATABASE()',
    );
    await connection.query('SET FOREIGN_KEY_CHECKS = 0');
    // A view left by a test that stopped half way is not a table: DROP TABLE would fail on it.
    for (const { name, type } of tables) await connection.query(`DROP ${type === 'VIEW' ? 'VIEW' : 'TABLE'} IF EXISTS \`${String(name)}\``);
    await connection.query('SET FOREIGN_KEY_CHECKS = 1');
    if (schema) {
      const script = (await readFile(SCRIPT, 'utf8')).replace(/^CREATE DATABASE [^;]*;$/m, '').replace(/^USE [^;]*;$/m, '');
      await connection.query(script);
    }
  } finally {
    await connection.end();
  }
}

/** Runs the script the DBA runs over the test database as it is, without emptying it: how a database of the version 1 is migrated (SC-2026-049). */
export async function runTestScript(): Promise<void> {
  const { config, password } = testDatabase();
  const { host, port, database, user } = config;
  const connection = await mysql.createConnection({ host, port, database, user, password, multipleStatements: true });
  try {
    await connection.query((await readFile(SCRIPT, 'utf8')).replace(/^CREATE DATABASE [^;]*;$/m, '').replace(/^USE [^;]*;$/m, ''));
  } finally {
    await connection.end();
  }
}
