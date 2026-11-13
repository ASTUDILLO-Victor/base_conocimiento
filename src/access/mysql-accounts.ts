import { type AttemptChannel, type AttemptFactor, attemptedName, LOCKED_UNTIL_UNLOCKED } from './attempts.ts';
import { type Database, fromSqlDate, type Sql, toSqlDate } from './db.ts';
import type { PasswordHash, ScryptParams } from './passwords.ts';
import { UserStoreError } from './users.ts';

/** Passwords a user had before the current one that are kept, so none of them comes back. */
export const PASSWORD_HISTORY = 5;

export interface StoredPassword extends PasswordHash {
  /** A temporary password, or one an administrator set: the next sign-in only lets its owner change it. */
  mustChange: boolean;
  created: string;
}

export interface Attempt {
  /** The name as typed, even one no account has: the lock counts names, not accounts (S6). */
  user: string;
  address: string;
  channel: AttemptChannel;
  factor: AttemptFactor;
  success: boolean;
}

/** What a panel session may do: everything its owner's role allows, or only change a password that must change. */
export type SessionScope = '' | 'cambiar_contrasena';

export interface NewSession {
  user: string;
  /** SHA-256 of the `kbp_` token: the token itself is never stored. */
  tokenHash: Buffer;
  expires: Date;
  address: string;
  scope: SessionScope;
}

export interface PanelSession {
  user: string;
  expires: string;
  scope: SessionScope;
}

interface HashRow {
  algorithm: string;
  params: unknown;
  salt: Buffer;
  hash: Buffer;
}

function hashOf(row: HashRow): PasswordHash {
  const params = (typeof row.params === 'string' ? JSON.parse(row.params) : row.params) as ScryptParams;
  if (row.algorithm !== 'scrypt') throw new UserStoreError(`algoritmo de contraseña desconocido: ${row.algorithm}`);
  return { algorithm: 'scrypt', params, salt: Buffer.from(row.salt), hash: Buffer.from(row.hash) };
}

const HASH_COLUMNS = 'c.algoritmo AS algorithm, c.parametros AS params, c.sal AS salt, c.hash';

/**
 * Passwords, sign-in attempts and panel sessions in the accounts database (ADR-023). Only a user that is
 * active has a password that counts and sessions that open; revoking the user closes them all.
 */
export class MysqlAccounts {
  private readonly db: Database;

  constructor(db: Database) {
    this.db = db;
  }

  private async activeId(sql: Sql, user: string): Promise<number> {
    const [row] = await sql.rows<{ id: number }>('SELECT id FROM usuario WHERE nombre_usuario = ? AND activo = 1', [user]);
    if (!row) throw new UserStoreError(`no hay un usuario activo ${user}`);
    return row.id;
  }

  /** The password of an active user; undefined when the user has none or is not active. */
  async password(user: string): Promise<StoredPassword | undefined> {
    const [row] = await this.db.rows<HashRow & { mustChange: number; created: string }>(
      `SELECT ${HASH_COLUMNS}, c.debe_cambiar AS mustChange, c.creada_en AS created
         FROM credencial_contrasena c JOIN usuario u ON u.id = c.usuario_id
        WHERE u.nombre_usuario = ? AND u.activo = 1`,
      [user],
    );
    return row ? { ...hashOf(row), mustChange: row.mustChange === 1, created: fromSqlDate(row.created) } : undefined;
  }

  /** The passwords the user had before the current one, newest first. */
  async previousPasswords(user: string): Promise<PasswordHash[]> {
    const rows = await this.db.rows<HashRow>(
      `SELECT ${HASH_COLUMNS}
         FROM contrasena_historial c JOIN usuario u ON u.id = c.usuario_id
        WHERE u.nombre_usuario = ?
        ORDER BY c.id DESC LIMIT ${PASSWORD_HISTORY}`,
      [user],
    );
    return rows.map(hashOf);
  }

  /** Sets the password of an active user; the one it replaces goes to the history, which keeps the last few. */
  async setPassword(user: string, password: PasswordHash, mustChange: boolean, now = new Date()): Promise<void> {
    await this.db.transaction(async (sql) => {
      const id = await this.activeId(sql, user);
      await sql.run(
        `INSERT INTO contrasena_historial (usuario_id, algoritmo, parametros, sal, hash, creada_en)
         SELECT usuario_id, algoritmo, parametros, sal, hash, creada_en FROM credencial_contrasena WHERE usuario_id = ?`,
        [id],
      );
      await sql.run(
        `DELETE FROM contrasena_historial WHERE usuario_id = ? AND id NOT IN (
           SELECT id FROM (SELECT id FROM contrasena_historial WHERE usuario_id = ? ORDER BY id DESC LIMIT ${PASSWORD_HISTORY}) kept)`,
        [id, id],
      );
      await sql.run(
        `INSERT INTO credencial_contrasena (usuario_id, algoritmo, parametros, sal, hash, creada_en, debe_cambiar)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE algoritmo = VALUES(algoritmo), parametros = VALUES(parametros), sal = VALUES(sal),
                                 hash = VALUES(hash), creada_en = VALUES(creada_en), debe_cambiar = VALUES(debe_cambiar)`,
        [id, password.algorithm, JSON.stringify(password.params), password.salt, password.hash, toSqlDate(now), mustChange ? 1 : 0],
      );
    });
  }

  /** The same password hashed with the current parameters: nothing else changes and the history does not grow. */
  async rehashPassword(user: string, password: PasswordHash): Promise<void> {
    await this.db.run(
      `UPDATE credencial_contrasena c JOIN usuario u ON u.id = c.usuario_id
          SET c.algoritmo = ?, c.parametros = ?, c.sal = ?, c.hash = ?
        WHERE u.nombre_usuario = ?`,
      [password.algorithm, JSON.stringify(password.params), password.salt, password.hash, user],
    );
  }

  async recordAttempt(attempt: Attempt, now = new Date()): Promise<void> {
    await this.db.run('INSERT INTO intento_acceso (nombre_usuario, direccion, canal, factor, exito, en) VALUES (?, ?, ?, ?, ?, ?)', [
      attemptedName(attempt.user),
      attempt.address.slice(0, 45),
      attempt.channel,
      attempt.factor,
      attempt.success ? 1 : 0,
      toSqlDate(now),
    ]);
  }

  /** The failures of a name since its last success (or unlock), newest first; no more than lock it for good. */
  async failuresOf(user: string): Promise<Date[]> {
    const name = attemptedName(user);
    const rows = await this.db.rows<{ at: string }>(
      `SELECT en AS at FROM intento_acceso
        WHERE nombre_usuario = ? AND exito = 0
          AND id > (SELECT COALESCE(MAX(id), 0) FROM intento_acceso WHERE nombre_usuario = ? AND exito = 1)
        ORDER BY id DESC LIMIT ${LOCKED_UNTIL_UNLOCKED}`,
      [name, name],
    );
    return rows.map((row) => new Date(fromSqlDate(row.at)));
  }

  /** Failures from an address since `since`, whatever names it tried. */
  async failuresFrom(address: string, since: Date): Promise<number> {
    const [row] = await this.db.rows<{ count: number | string }>('SELECT COUNT(*) AS count FROM intento_acceso WHERE direccion = ? AND exito = 0 AND en >= ?', [
      address.slice(0, 45),
      toSqlDate(since),
    ]);
    return Number(row?.count ?? 0);
  }

  /** An administrator opens a locked account: an attempt that counts as a success, so the count starts again. */
  async unlock(user: string, address: string, now = new Date()): Promise<void> {
    await this.recordAttempt({ user, address, channel: 'cuenta', factor: 'restablecimiento', success: true }, now);
  }

  async createSession(session: NewSession, now = new Date()): Promise<void> {
    await this.db.transaction(async (sql) => {
      const id = await this.activeId(sql, session.user);
      await sql.run(
        `INSERT INTO token (usuario_id, tipo, hash, alcance, emitido_en, expira_en, direccion)
         VALUES (?, 'panel', ?, ?, ?, ?, ?)`,
        [id, session.tokenHash, session.scope, toSqlDate(now), toSqlDate(session.expires), session.address.slice(0, 45)],
      );
    });
  }

  /** The open session of that token: not revoked, not expired, of an active user. */
  async session(tokenHash: Buffer, now = new Date()): Promise<PanelSession | undefined> {
    const [row] = await this.db.rows<{ user: string; expires: string; scope: string }>(
      `SELECT u.nombre_usuario AS user, t.expira_en AS expires, t.alcance AS scope
         FROM token t JOIN usuario u ON u.id = t.usuario_id
        WHERE t.hash = ? AND t.tipo = 'panel' AND t.revocado_en IS NULL AND t.expira_en > ? AND u.activo = 1`,
      [tokenHash, toSqlDate(now)],
    );
    return row ? { user: row.user, expires: fromSqlDate(row.expires), scope: row.scope === 'cambiar_contrasena' ? 'cambiar_contrasena' : '' } : undefined;
  }

  /** Closes one session (signing out); false when it was not open. */
  async revokeSession(tokenHash: Buffer, now = new Date()): Promise<boolean> {
    const { affectedRows } = await this.db.run("UPDATE token SET revocado_en = ? WHERE hash = ? AND tipo = 'panel' AND revocado_en IS NULL", [
      toSqlDate(now),
      tokenHash,
    ]);
    return affectedRows > 0;
  }

  /** Closes every open session of the user but `except` (the one changing its password stays); returns how many. */
  async revokeSessions(user: string, now = new Date(), except?: Buffer): Promise<number> {
    const { affectedRows } = await this.db.run(
      `UPDATE token t JOIN usuario u ON u.id = t.usuario_id SET t.revocado_en = ?
        WHERE u.nombre_usuario = ? AND t.tipo = 'panel' AND t.revocado_en IS NULL AND t.hash <> ?`,
      [toSqlDate(now), user, except ?? Buffer.alloc(0)],
    );
    return affectedRows;
  }
}
