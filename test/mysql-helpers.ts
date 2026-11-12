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

const SCRIPT = new URL('../docs/sql/kb_usuarios-v1.sql', import.meta.url);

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

/** Empties the test database and, with `schema`, creates the tables with the same script the DBA runs. */
export async function resetTestDatabase({ schema = true } = {}): Promise<void> {
  const { config, password } = testDatabase();
  const { host, port, database, user } = config;
  const connection = await mysql.createConnection({ host, port, database, user, password, multipleStatements: true });
  try {
    const [tables] = await connection.query<mysql.RowDataPacket[]>('SELECT table_name AS name FROM information_schema.tables WHERE table_schema = DATABASE()');
    await connection.query('SET FOREIGN_KEY_CHECKS = 0');
    for (const { name } of tables) await connection.query(`DROP TABLE IF EXISTS \`${String(name)}\``);
    await connection.query('SET FOREIGN_KEY_CHECKS = 1');
    if (schema) {
      const script = (await readFile(SCRIPT, 'utf8')).replace(/^CREATE DATABASE [^;]*;$/m, '').replace(/^USE [^;]*;$/m, '');
      await connection.query(script);
    }
  } finally {
    await connection.end();
  }
}
