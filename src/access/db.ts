import mysql, { type Pool, type PoolConnection, type ResultSetHeader, type RowDataPacket } from 'mysql2/promise';
import type { DatabaseConfig } from '../config.ts';

/** The environment variable that holds the database password: never `kb.config.json`, never the vault. */
export const DATABASE_PASSWORD_VARIABLE = 'KB_DB_PASSWORD';

export type SqlValue = string | number | Buffer | null;

/** Reads rows and runs statements; inside a transaction or on the pool. */
export interface Sql {
  rows<T>(statement: string, params?: SqlValue[]): Promise<T[]>;
  run(statement: string, params?: SqlValue[]): Promise<{ insertId: number; affectedRows: number }>;
}

/** The accounts database (ADR-023). */
export interface Database extends Sql {
  /** For messages: `kb_usuarios en 172.16.1.172:3306`. */
  readonly where: string;
  /** Runs `work` in one transaction: all of it, or nothing if it throws. */
  transaction<T>(work: (sql: Sql) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

/** A failure of the database, said for the administrator; `code` is MySQL's (`ER_DUP_ENTRY`, `ECONNREFUSED`…). */
export class DatabaseError extends Error {
  readonly code: string | undefined;

  constructor(message: string, code: string | undefined) {
    super(message);
    this.code = code;
  }
}

/**
 * Dates travel as UTC text, `2026-11-12 20:29:20.486`, and are never left to `CURRENT_TIMESTAMP`: the
 * server's time zone (`SYSTEM`) never shifts them.
 */
export function toSqlDate(value: string | Date): string {
  return new Date(value).toISOString().slice(0, 23).replace('T', ' ');
}

export function fromSqlDate(value: string): string {
  return new Date(`${value.replace(' ', 'T')}Z`).toISOString();
}

function describe(error: unknown, where: string, user: string): DatabaseError {
  const { code, message } = error as { code?: string; message?: string };
  const reason =
    code === 'ER_ACCESS_DENIED_ERROR'
      ? `acceso denegado al usuario ${user}: revise la variable ${DATABASE_PASSWORD_VARIABLE} y los permisos que dio el DBA`
      : code === 'ER_BAD_DB_ERROR'
        ? 'la base no existe: créela con docs/sql/kb_usuarios-v1.sql'
        : code === 'ER_DBACCESS_DENIED_ERROR' || code === 'ER_TABLEACCESS_DENIED_ERROR'
          ? `el usuario ${user} no tiene permiso sobre la base: el DBA se lo da con GRANT`
          : code && /^E[A-Z]+$/.test(code)
            ? `no responde (${code})`
            : (message ?? String(error));
  return new DatabaseError(`${where}: ${reason}`, code);
}

/**
 * A small pool with statements prepared on the server (the values never become SQL). The connection
 * opens on the first query and gives up after 5 seconds, so a database that is down is an error, not a
 * hang. `password` comes from `KB_DB_PASSWORD`.
 */
export function openDatabase(config: DatabaseConfig, password: string | undefined): Database {
  const where = `${config.database} en ${config.host}:${config.port}`;
  if (!password) throw new DatabaseError(`${where}: falta la variable ${DATABASE_PASSWORD_VARIABLE} con la contraseña del usuario ${config.user}`, undefined);
  const pool: Pool = mysql.createPool({
    host: config.host,
    port: config.port,
    user: config.user,
    password,
    database: config.database,
    connectionLimit: 5,
    connectTimeout: 5000,
    enableKeepAlive: true,
    dateStrings: true,
    supportBigNumbers: true,
    charset: 'utf8mb4_unicode_ci',
    ...(config.tls ? { ssl: { rejectUnauthorized: true } } : {}),
  });
  const failure = (error: unknown) => describe(error, where, config.user);
  const sqlOf = (target: Pool | PoolConnection): Sql => ({
    async rows<T>(statement: string, params: SqlValue[] = []) {
      try {
        const [rows] = await target.execute<RowDataPacket[]>(statement, params);
        return rows as T[];
      } catch (error) {
        throw failure(error);
      }
    },
    async run(statement: string, params: SqlValue[] = []) {
      try {
        const [result] = await target.execute<ResultSetHeader>(statement, params);
        return { insertId: result.insertId, affectedRows: result.affectedRows };
      } catch (error) {
        throw failure(error);
      }
    },
  });
  return {
    where,
    ...sqlOf(pool),
    async transaction(work) {
      let connection: PoolConnection;
      try {
        connection = await pool.getConnection();
        await connection.beginTransaction();
      } catch (error) {
        throw failure(error);
      }
      try {
        const result = await work(sqlOf(connection));
        await connection.commit().catch((error: unknown) => {
          throw failure(error);
        });
        return result;
      } catch (error) {
        await connection.rollback().catch(() => undefined);
        throw error;
      } finally {
        connection.release();
      }
    },
    async close() {
      await pool.end();
    },
  };
}
