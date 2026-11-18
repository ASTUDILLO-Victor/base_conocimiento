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

/** How long one statement may take, from asking the pool for a connection to its answer. */
export const STATEMENT_TIMEOUT_MS = 10_000;

/** The database could not be reached or stopped answering: the network's codes (`ETIMEDOUT`…) and the driver's (`PROTOCOL_CONNECTION_LOST`). */
function unreachable(code: string | undefined): boolean {
  return code !== undefined && (/^E[A-Z]+$/.test(code) || code.startsWith('PROTOCOL_'));
}

/** A failure of the database, said for the administrator; `code` is MySQL's (`ER_DUP_ENTRY`, `ECONNREFUSED`…). */
export class DatabaseError extends Error {
  readonly code: string | undefined;

  constructor(message: string, code: string | undefined) {
    super(message);
    this.code = code;
  }

  /** It did not answer, which may pass: worth trying again. A refusal (access denied, a missing table) does not pass by itself. */
  get unavailable(): boolean {
    return unreachable(this.code);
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

function describe(error: unknown, where: string, user: string, passwordVariable: string): DatabaseError {
  const { code, message } = error as { code?: string; message?: string };
  const reason =
    code === 'ER_ACCESS_DENIED_ERROR'
      ? `acceso denegado al usuario ${user}: revise la variable ${passwordVariable} y los permisos que dio el DBA`
      : code === 'ER_BAD_DB_ERROR'
        ? 'la base no existe: créela con docs/sql/kb_usuarios-v1.sql'
        : code === 'ER_DBACCESS_DENIED_ERROR' || code === 'ER_TABLEACCESS_DENIED_ERROR'
          ? `el usuario ${user} no tiene permiso sobre la base: el DBA se lo da con GRANT`
          : unreachable(code)
            ? `no responde (${code})`
            : (message ?? String(error));
  return new DatabaseError(`${where}: ${reason}`, code);
}

/** A connection of the pool whose statements are bounded in time. */
interface Lease {
  readonly connection: PoolConnection;
  /** `work` on this connection, or `ETIMEDOUT` when its time runs out: the connection is then destroyed. */
  bounded<T>(work: Promise<T>): Promise<T>;
  /** Back to the pool; a destroyed one already left it, and mysql2 ignores its release. */
  end(): void;
}

/** `work`, or an `ETIMEDOUT` error after `ms`; `giveUp` lets go of what `work` holds. */
function within<T>(work: Promise<T>, ms: number, giveUp: () => void): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      giveUp();
      reject(Object.assign(new Error(`sin respuesta en ${ms} ms`), { code: 'ETIMEDOUT' }));
    }, ms);
  });
  return Promise.race([work, deadline]).finally(() => clearTimeout(timer));
}

/**
 * A small pool with statements prepared on the server (the values never become SQL). A connection opens
 * on the first query and gives up after 5 seconds; a statement gives up after `statementTimeoutMs`
 * (10 seconds) and its connection is destroyed, never handed out again: a database that is down, or a
 * network that stalls an open connection, is an error, not a hang. mysql2's own `timeout` would not do:
 * it does not cover preparing the statement. `password` comes from `KB_DB_PASSWORD`, or from the variable
 * named in `passwordVariable` for another database (the one the map of the database is read from).
 */
export function openDatabase(
  config: DatabaseConfig,
  password: string | undefined,
  options: { statementTimeoutMs?: number; passwordVariable?: string } = {},
): Database {
  const where = `${config.database} en ${config.host}:${config.port}`;
  const timeoutMs = options.statementTimeoutMs ?? STATEMENT_TIMEOUT_MS;
  const passwordVariable = options.passwordVariable ?? DATABASE_PASSWORD_VARIABLE;
  if (!password) throw new DatabaseError(`${where}: falta la variable ${passwordVariable} con la contraseña del usuario ${config.user}`, undefined);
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
  const failure = (error: unknown) => describe(error, where, config.user, passwordVariable);

  /** A connection, waited for no longer than a statement: when every one is stuck, the pool queue would wait forever. */
  const lease = async (): Promise<Lease> => {
    const pending = pool.getConnection();
    const connection = await within(pending, timeoutMs, () => {
      pending.then(
        (late) => late.release(),
        () => undefined,
      );
    });
    return {
      connection,
      bounded: (work) => within(work, timeoutMs, () => connection.destroy()),
      end: () => connection.release(),
    };
  };

  const sqlOf = ({ connection, bounded }: Lease): Sql => ({
    async rows<T>(statement: string, params: SqlValue[] = []) {
      try {
        const [rows] = await bounded(connection.execute<RowDataPacket[]>(statement, params));
        return rows as T[];
      } catch (error) {
        throw failure(error);
      }
    },
    async run(statement: string, params: SqlValue[] = []) {
      try {
        const [result] = await bounded(connection.execute<ResultSetHeader>(statement, params));
        return { insertId: result.insertId, affectedRows: result.affectedRows };
      } catch (error) {
        throw failure(error);
      }
    },
  });

  /** One statement, on a connection of its own. */
  const once = async <T>(use: (sql: Sql) => Promise<T>): Promise<T> => {
    let held: Lease;
    try {
      held = await lease();
    } catch (error) {
      throw failure(error);
    }
    try {
      return await use(sqlOf(held));
    } finally {
      held.end();
    }
  };

  return {
    where,
    rows: <T>(statement: string, params?: SqlValue[]) => once((sql) => sql.rows<T>(statement, params)),
    run: (statement: string, params?: SqlValue[]) => once((sql) => sql.run(statement, params)),
    async transaction(work) {
      let held: Lease | undefined;
      try {
        held = await lease();
        await held.bounded(held.connection.beginTransaction());
      } catch (error) {
        held?.end();
        throw failure(error);
      }
      try {
        const result = await work(sqlOf(held));
        await held.bounded(held.connection.commit()).catch((error: unknown) => {
          throw failure(error);
        });
        return result;
      } catch (error) {
        // On a connection that ran out of time and was destroyed this fails at once: the server rolls
        // back what it had begun when the connection goes.
        await held.bounded(held.connection.rollback()).catch(() => undefined);
        throw error;
      } finally {
        held.end();
      }
    },
    async close() {
      await pool.end();
    },
  };
}

/**
 * `open`, tried again while the database does not answer (the network, a restart of the database
 * server): up to `attempts` times, waiting 5, 10, 15… seconds in between, never more than 30. A refusal
 * (access denied, a missing table) does not pass by waiting and ends it at once.
 */
export async function retryWhileUnavailable<T>(
  open: () => Promise<T>,
  {
    attempts = 6,
    waitMs = 5000,
    log = (line: string) => console.error(line),
    sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)),
  }: { attempts?: number; waitMs?: number; log?: (line: string) => void; sleep?: (ms: number) => Promise<void> } = {},
): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await open();
    } catch (error) {
      if (!(error instanceof DatabaseError && error.unavailable) || attempt >= attempts) throw error;
      const wait = Math.min(waitMs * attempt, 30_000);
      log(`[kb] ${error.message}; vuelve a intentar en ${wait / 1000} s (intento ${attempt + 1} de ${attempts})`);
      await sleep(wait);
    }
  }
}
