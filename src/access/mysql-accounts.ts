import { type AttemptChannel, type AttemptFactor, attemptedName, FAILURES_READ, type Failure } from './attempts.ts';
import type { Sealed } from './crypto-box.ts';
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
  /**
   * The name as typed, even one no account has: the lock counts names, not accounts (S6). One that is no account
   * arrives as its fingerprint (SC-2026-041), never as the text typed.
   */
  user: string;
  address: string;
  channel: AttemptChannel;
  factor: AttemptFactor;
  success: boolean;
}

/** Before when each kind of record goes (SC-2026-041). */
export interface RetentionCutoffs {
  attempts: Date;
  tokens: Date;
  resets: Date;
}

/** How many records of each kind a purge removed. */
export interface Purged {
  intentos: number;
  tokens: number;
  restablecimientos: number;
}

/**
 * What a panel session may do: everything its owner's role allows, only change a password that must
 * change, or only set up the second factor its role requires.
 */
export type SessionScope = '' | 'cambiar_contrasena' | 'configurar_segundo_factor';
const SCOPES: ReadonlySet<string> = new Set(['cambiar_contrasena', 'configurar_segundo_factor']);

export interface NewSession {
  user: string;
  /** SHA-256 of the `kbp_` token: the token itself is never stored. */
  tokenHash: Buffer;
  expires: Date;
  address: string;
  scope: SessionScope;
}

/** The second factor of a user (TOTP): its secret sealed with `clave.key`, and whether it was confirmed. */
export interface StoredFactor {
  sealed: Sealed;
  /** When the owner proved the phone makes the right codes; until then the factor does not count. */
  confirmed: string | null;
  /** The last 30-second step whose code was used: no code counts twice. */
  lastStep: number | null;
}

export interface PanelSession {
  user: string;
  expires: string;
  scope: SessionScope;
}

/** An open panel session of a user, as its owner sees it in «Mi cuenta» (SC-2026-026). */
export interface OpenSession {
  /** SHA-256 of its token in hex: what tells the session that asks from the others. */
  session: string;
  address: string;
  opened: string;
  expires: string;
}

/** A link an administrator issues for a user to set a new password. */
export interface NewReset {
  user: string;
  /** SHA-256 of the code in the link: the code itself is never stored. */
  hash: Buffer;
  /** The administrator who issued it. */
  issuedBy: string;
  /** Using it also removes the second factor: the phone was lost with the backup codes. */
  withSecondFactor: boolean;
  expires: Date;
}

/** A link that still works: not used, not expired, of an active user. */
export interface StoredReset {
  user: string;
  withSecondFactor: boolean;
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

  /** The failures of a name since its last success (or unlock), newest first, each with its address (SC-2026-016). */
  async failuresOf(user: string): Promise<Failure[]> {
    const name = attemptedName(user);
    const rows = await this.db.rows<{ at: string; address: string }>(
      `SELECT en AS at, direccion AS address FROM intento_acceso
        WHERE nombre_usuario = ? AND exito = 0
          AND id > (SELECT COALESCE(MAX(id), 0) FROM intento_acceso WHERE nombre_usuario = ? AND exito = 1)
        ORDER BY id DESC LIMIT ${FAILURES_READ}`,
      [name, name],
    );
    return rows.map((row) => ({ at: new Date(fromSqlDate(row.at)), address: row.address }));
  }

  /** Failures from an address since `since`, whatever names it tried. */
  async failuresFrom(address: string, since: Date): Promise<number> {
    const [row] = await this.db.rows<{ count: number | string }>('SELECT COUNT(*) AS count FROM intento_acceso WHERE direccion = ? AND exito = 0 AND en >= ?', [
      address.slice(0, 45),
      toSqlDate(since),
    ]);
    return Number(row?.count ?? 0);
  }

  /** Whether the database answers (SC-2026-041): it throws when it does not, within the time of every query. */
  async ping(): Promise<void> {
    await this.db.rows('SELECT 1 AS ok');
  }

  /** An administrator opens a locked account: an attempt that counts as a success, so the count starts again. */
  async unlock(user: string, address: string, now = new Date()): Promise<void> {
    await this.recordAttempt({ user, address, channel: 'cuenta', factor: 'restablecimiento', success: true }, now);
  }

  /**
   * What is kept no longer than it serves (SC-2026-041): the sign-in attempts before `cutoffs.attempts`, except the
   * failures of an account since its last success, which hold its lock; the sessions and OAuth tokens that expired or
   * were revoked before `cutoffs.tokens` (never a personal token); and the links to set a password used or expired
   * before `cutoffs.resets`. Returns how many rows of each went.
   */
  async purge(cutoffs: RetentionCutoffs): Promise<Purged> {
    const attempts = await this.db.run(
      `DELETE i FROM intento_acceso i
         LEFT JOIN (SELECT nombre_usuario, MAX(id) AS ultimo FROM intento_acceso WHERE exito = 1 GROUP BY nombre_usuario) s
                ON s.nombre_usuario = i.nombre_usuario
         LEFT JOIN usuario u ON u.nombre_usuario = i.nombre_usuario
        WHERE i.en < ? AND (u.id IS NULL OR i.exito = 1 OR i.id <= COALESCE(s.ultimo, 0))`,
      [toSqlDate(cutoffs.attempts)],
    );
    const tokens = await this.db.run("DELETE FROM token WHERE tipo <> 'personal' AND (expira_en < ? OR revocado_en < ?)", [
      toSqlDate(cutoffs.tokens),
      toSqlDate(cutoffs.tokens),
    ]);
    const resets = await this.db.run('DELETE FROM restablecimiento WHERE expira_en < ? OR usado_en < ?', [
      toSqlDate(cutoffs.resets),
      toSqlDate(cutoffs.resets),
    ]);
    return { intentos: attempts.affectedRows, tokens: tokens.affectedRows, restablecimientos: resets.affectedRows };
  }

  /** A new link for an active user to set the password: the ones it had and did not use stop working. */
  async createReset(reset: NewReset, now = new Date()): Promise<void> {
    await this.db.transaction(async (sql) => {
      const id = await this.activeId(sql, reset.user);
      const issuer = await this.activeId(sql, reset.issuedBy);
      await sql.run('UPDATE restablecimiento SET usado_en = ? WHERE usuario_id = ? AND usado_en IS NULL', [toSqlDate(now), id]);
      await sql.run(
        `INSERT INTO restablecimiento (usuario_id, hash, emitido_por, reinicia_segundo_factor, emitido_en, expira_en)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, reset.hash, issuer, reset.withSecondFactor ? 1 : 0, toSqlDate(now), toSqlDate(reset.expires)],
      );
    });
  }

  /** The link of that code (its SHA-256), while it works. */
  async reset(hash: Buffer, now = new Date()): Promise<StoredReset | undefined> {
    const [row] = await this.db.rows<{ user: string; withSecondFactor: number }>(
      `SELECT u.nombre_usuario AS user, r.reinicia_segundo_factor AS withSecondFactor
         FROM restablecimiento r JOIN usuario u ON u.id = r.usuario_id
        WHERE r.hash = ? AND r.usado_en IS NULL AND r.expira_en > ? AND u.activo = 1`,
      [hash, toSqlDate(now)],
    );
    return row ? { user: row.user, withSecondFactor: row.withSecondFactor === 1 } : undefined;
  }

  /** Spends the link of that code: one statement, so two requests with it cannot both pass. False when it no longer works. */
  async useReset(hash: Buffer, now = new Date()): Promise<boolean> {
    const { affectedRows } = await this.db.run(
      `UPDATE restablecimiento r JOIN usuario u ON u.id = r.usuario_id SET r.usado_en = ?
        WHERE r.hash = ? AND r.usado_en IS NULL AND r.expira_en > ? AND u.activo = 1`,
      [toSqlDate(now), hash, toSqlDate(now)],
    );
    return affectedRows === 1;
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
    return row ? { user: row.user, expires: fromSqlDate(row.expires), scope: SCOPES.has(row.scope) ? (row.scope as SessionScope) : '' } : undefined;
  }

  /**
   * A session in use lasts until `until` (SC-2026-016: some minutes after its last use), never more than `maxHours`
   * after it opened. A session that is no longer open stays as it is.
   */
  async touchSession(tokenHash: Buffer, until: Date, maxHours: number, now = new Date()): Promise<void> {
    await this.db.run(
      `UPDATE token SET expira_en = LEAST(?, DATE_ADD(emitido_en, INTERVAL ? HOUR))
        WHERE hash = ? AND tipo = 'panel' AND revocado_en IS NULL AND expira_en > ?`,
      [toSqlDate(until), maxHours, tokenHash, toSqlDate(now)],
    );
  }

  /** The panel sessions opened since `since`, newest first (SC-2026-017): whose, from which address and when. */
  async recentSessions(since: Date): Promise<Array<{ user: string; address: string; opened: string }>> {
    const rows = await this.db.rows<{ user: string; address: string | null; opened: string }>(
      `SELECT u.nombre_usuario AS user, t.direccion AS address, t.emitido_en AS opened
         FROM token t JOIN usuario u ON u.id = t.usuario_id
        WHERE t.tipo = 'panel' AND t.emitido_en >= ?
        ORDER BY t.emitido_en DESC, t.id DESC LIMIT 200`,
      [toSqlDate(since)],
    );
    return rows.map((row) => ({ user: row.user, address: row.address ?? '', opened: fromSqlDate(row.opened) }));
  }

  /**
   * The open panel sessions of an active user, newest first (SC-2026-026): from which address, since when and until
   * when; `session` is the hash of its token in hex, only to tell which one asks.
   */
  async openSessions(user: string, now = new Date()): Promise<OpenSession[]> {
    const rows = await this.db.rows<{ session: string; address: string | null; opened: string; expires: string }>(
      `SELECT LOWER(HEX(t.hash)) AS session, t.direccion AS address, t.emitido_en AS opened, t.expira_en AS expires
         FROM token t JOIN usuario u ON u.id = t.usuario_id
        WHERE u.nombre_usuario = ? AND u.activo = 1 AND t.tipo = 'panel' AND t.revocado_en IS NULL AND t.expira_en > ?
        ORDER BY t.emitido_en DESC, t.id DESC LIMIT 50`,
      [user, toSqlDate(now)],
    );
    return rows.map((row) => ({ session: row.session, address: row.address ?? '', opened: fromSqlDate(row.opened), expires: fromSqlDate(row.expires) }));
  }

  /** Closes one session (signing out); false when it was not open. */
  async revokeSession(tokenHash: Buffer, now = new Date()): Promise<boolean> {
    const { affectedRows } = await this.db.run("UPDATE token SET revocado_en = ? WHERE hash = ? AND tipo = 'panel' AND revocado_en IS NULL", [
      toSqlDate(now),
      tokenHash,
    ]);
    return affectedRows > 0;
  }

  /** The second factor of an active user, confirmed or still being set up. */
  async secondFactor(user: string): Promise<StoredFactor | undefined> {
    const [row] = await this.db.rows<{ ciphertext: Buffer; iv: Buffer; tag: Buffer; confirmed: string | null; lastStep: number | string | null }>(
      `SELECT f.secreto_cifrado AS ciphertext, f.iv, f.etiqueta AS tag, f.confirmado_en AS confirmed, f.ultimo_paso_usado AS lastStep
         FROM segundo_factor f JOIN usuario u ON u.id = f.usuario_id
        WHERE u.nombre_usuario = ? AND u.activo = 1`,
      [user],
    );
    if (!row) return undefined;
    return {
      sealed: { ciphertext: Buffer.from(row.ciphertext), iv: Buffer.from(row.iv), tag: Buffer.from(row.tag) },
      confirmed: row.confirmed === null ? null : fromSqlDate(row.confirmed),
      lastStep: row.lastStep === null ? null : Number(row.lastStep),
    };
  }

  /** Starts setting up a second factor: a new secret, not confirmed, that replaces one not confirmed either. */
  async startSecondFactor(user: string, sealed: Sealed, now = new Date()): Promise<void> {
    await this.db.transaction(async (sql) => {
      const id = await this.activeId(sql, user);
      const [current] = await sql.rows<{ confirmed: string | null }>('SELECT confirmado_en AS confirmed FROM segundo_factor WHERE usuario_id = ? FOR UPDATE', [
        id,
      ]);
      if (current?.confirmed) throw new UserStoreError(`${user} ya tiene un segundo factor: quítelo antes de configurar otro`);
      await sql.run(
        `INSERT INTO segundo_factor (usuario_id, secreto_cifrado, iv, etiqueta, creado_en, confirmado_en, ultimo_paso_usado)
         VALUES (?, ?, ?, ?, ?, NULL, NULL)
         ON DUPLICATE KEY UPDATE secreto_cifrado = VALUES(secreto_cifrado), iv = VALUES(iv), etiqueta = VALUES(etiqueta),
                                 creado_en = VALUES(creado_en), confirmado_en = NULL, ultimo_paso_usado = NULL`,
        [id, sealed.ciphertext, sealed.iv, sealed.tag, toSqlDate(now)],
      );
    });
  }

  /** The owner proved the phone with the code of `step`: the factor counts from now, with these backup codes (their MACs). */
  async confirmSecondFactor(user: string, step: number, backupCodes: readonly Buffer[], now = new Date()): Promise<void> {
    await this.db.transaction(async (sql) => {
      const id = await this.activeId(sql, user);
      const { affectedRows } = await sql.run(
        'UPDATE segundo_factor SET confirmado_en = ?, ultimo_paso_usado = ? WHERE usuario_id = ? AND confirmado_en IS NULL',
        [toSqlDate(now), step, id],
      );
      if (affectedRows !== 1) throw new UserStoreError(`${user} no tiene un segundo factor por confirmar`);
      await this.replaceBackupCodes(sql, id, backupCodes, now);
    });
  }

  /** New backup codes for a confirmed factor: the previous ones stop working. */
  async renewBackupCodes(user: string, backupCodes: readonly Buffer[], now = new Date()): Promise<void> {
    await this.db.transaction(async (sql) => {
      const id = await this.activeId(sql, user);
      await this.replaceBackupCodes(sql, id, backupCodes, now);
    });
  }

  private async replaceBackupCodes(sql: Sql, id: number, backupCodes: readonly Buffer[], now: Date): Promise<void> {
    await sql.run('DELETE FROM codigo_respaldo WHERE usuario_id = ?', [id]);
    for (const code of backupCodes) await sql.run('INSERT INTO codigo_respaldo (usuario_id, hash, creado_en) VALUES (?, ?, ?)', [id, code, toSqlDate(now)]);
  }

  /**
   * Marks the code of `step` as used, only if it is later than the last one: one statement, so two
   * requests with the same code cannot both pass. False when the code was already used.
   */
  async useStep(user: string, step: number): Promise<boolean> {
    const { affectedRows } = await this.db.run(
      `UPDATE segundo_factor f JOIN usuario u ON u.id = f.usuario_id SET f.ultimo_paso_usado = ?
        WHERE u.nombre_usuario = ? AND f.confirmado_en IS NOT NULL AND (f.ultimo_paso_usado IS NULL OR f.ultimo_paso_usado < ?)`,
      [step, user, step],
    );
    return affectedRows === 1;
  }

  /** Spends one backup code (by its MAC); false when it does not exist or was already used. */
  async useBackupCode(user: string, code: Buffer, now = new Date()): Promise<boolean> {
    const { affectedRows } = await this.db.run(
      `UPDATE codigo_respaldo c JOIN usuario u ON u.id = c.usuario_id SET c.usado_en = ?
        WHERE u.nombre_usuario = ? AND c.hash = ? AND c.usado_en IS NULL`,
      [toSqlDate(now), user, code],
    );
    return affectedRows === 1;
  }

  async backupCodesLeft(user: string): Promise<number> {
    const [row] = await this.db.rows<{ count: number | string }>(
      `SELECT COUNT(*) AS count FROM codigo_respaldo c JOIN usuario u ON u.id = c.usuario_id WHERE u.nombre_usuario = ? AND c.usado_en IS NULL`,
      [user],
    );
    return Number(row?.count ?? 0);
  }

  /** Removes the second factor and its backup codes; false when there was none. */
  async removeSecondFactor(user: string): Promise<boolean> {
    return this.db.transaction(async (sql) => {
      const id = await this.activeId(sql, user);
      await sql.run('DELETE FROM codigo_respaldo WHERE usuario_id = ?', [id]);
      const { affectedRows } = await sql.run('DELETE FROM segundo_factor WHERE usuario_id = ?', [id]);
      return affectedRows > 0;
    });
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
