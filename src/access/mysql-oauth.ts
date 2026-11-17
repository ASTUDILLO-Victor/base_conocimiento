import { type Database, fromSqlDate, type Sql, toSqlDate } from './db.ts';
import { UserStoreError } from './users.ts';

/** Registered by the client itself (RFC 7591) or by the administrator, for a client that cannot register. */
export type ClientOrigin = 'dinamico' | 'manual';

export interface NewClient {
  /** The `client_id`: public, not a secret (Claude Code is a public client). */
  id: string;
  name: string;
  origin: ClientOrigin;
  /** The registration metadata the server accepted, as it answers it back. */
  metadata: Record<string, unknown>;
  redirectUris: readonly string[];
}

export interface StoredClient extends NewClient {
  registered: string;
  lastUsed: string | null;
}

/** A request to authorize a client, from the moment it reaches the sign-in page; it lives a few minutes. */
export interface NewAuthorization {
  /** The nonce the sign-in page carries: whoever answers it continues this request. */
  id: string;
  clientId: string;
  /** As the client sent it: the code goes back there, and the token request must name it again. */
  redirectUri: string;
  state: string | null;
  codeChallenge: string;
  resource: string;
  expires: Date;
}

export interface PendingAuthorization extends Omit<NewAuthorization, 'expires'> {
  clientName: string;
  expires: string;
}

/** What spending a code finds: the request it was issued for, a code used before, or nothing that works. */
export type SpentCode =
  | { kind: 'spent'; authorization: string; user: string; clientId: string; redirectUri: string; codeChallenge: string; resource: string }
  | { kind: 'reused'; authorization: string; user: string }
  | { kind: 'invalid' };

/** An access token and a refresh token issued together, of one family: a refresh replaces both. */
export interface NewTokens {
  user: string;
  clientId: string;
  resource: string;
  authorization: string | null;
  family: string;
  access: { hash: Buffer; expires: Date };
  refresh: { hash: Buffer; expires: Date };
  address: string;
}

export type NextTokens = Pick<NewTokens, 'access' | 'refresh' | 'address'>;

/** An access token that works: not revoked, not expired, of an active user. */
export interface AccessGrant {
  user: string;
  clientId: string | null;
  resource: string;
  expires: string;
}

/**
 * What a refresh token finds: rotated into a new pair; presented again after its rotation, which revokes
 * its family (it may have been stolen); or one that does not work, which changes nothing.
 */
export type RefreshOutcome = { kind: 'rotated'; user: string; clientId: string; resource: string } | { kind: 'reused'; user: string } | { kind: 'invalid' };

interface ClientRow {
  id: string;
  name: string;
  origin: ClientOrigin;
  metadata: unknown;
  registered: string;
  lastUsed: string | null;
}

const CLIENT_COLUMNS = 'c.id, c.nombre AS name, c.origen AS origin, c.metadatos AS metadata, c.registrado_en AS registered, c.ultimo_uso_en AS lastUsed';

/** How long a finished authorization is kept after it expired: a code used twice is still recognized. */
const AUTHORIZATION_KEPT_MS = 24 * 3_600_000;

/**
 * The OAuth side of the accounts database (ADR-023): the clients that registered, the requests to
 * authorize them, and the access and refresh tokens Claude Code receives. Only hashes of codes and tokens
 * are stored. A user that is no longer active has no token that works.
 */
export class MysqlOAuth {
  private readonly db: Database;

  constructor(db: Database) {
    this.db = db;
  }

  async createClient(client: NewClient, now = new Date()): Promise<void> {
    await this.db.transaction(async (sql) => {
      await sql.run('INSERT INTO cliente_oauth (id, nombre, origen, metadatos, registrado_en) VALUES (?, ?, ?, ?, ?)', [
        client.id,
        client.name,
        client.origin,
        JSON.stringify(client.metadata),
        toSqlDate(now),
      ]);
      for (const uri of new Set(client.redirectUris)) await sql.run('INSERT INTO cliente_redireccion (cliente_id, uri) VALUES (?, ?)', [client.id, uri]);
    });
  }

  async client(id: string): Promise<StoredClient | undefined> {
    const [row] = await this.db.rows<ClientRow>(`SELECT ${CLIENT_COLUMNS} FROM cliente_oauth c WHERE c.id = ?`, [id]);
    return row ? this.clientOf(this.db, row) : undefined;
  }

  /** Every client, the oldest first. */
  async clients(): Promise<StoredClient[]> {
    const rows = await this.db.rows<ClientRow>(`SELECT ${CLIENT_COLUMNS} FROM cliente_oauth c ORDER BY c.registrado_en, c.id`);
    return Promise.all(rows.map((row) => this.clientOf(this.db, row)));
  }

  private async clientOf(sql: Sql, row: ClientRow): Promise<StoredClient> {
    const uris = await sql.rows<{ uri: string }>('SELECT uri FROM cliente_redireccion WHERE cliente_id = ? ORDER BY uri', [row.id]);
    return {
      id: row.id,
      name: row.name,
      origin: row.origin,
      metadata: (typeof row.metadata === 'string' ? JSON.parse(row.metadata) : row.metadata) as Record<string, unknown>,
      redirectUris: uris.map(({ uri }) => uri),
      registered: fromSqlDate(row.registered),
      lastUsed: row.lastUsed === null ? null : fromSqlDate(row.lastUsed),
    };
  }

  /** How many clients registered themselves: the server keeps a cap. */
  async dynamicClients(): Promise<number> {
    const [row] = await this.db.rows<{ count: number | string }>("SELECT COUNT(*) AS count FROM cliente_oauth WHERE origen = 'dinamico'");
    return Number(row?.count ?? 0);
  }

  /**
   * The administrator removes a client with its redirects and pending requests, and revokes its tokens:
   * the deletion alone would leave its access tokens working until they expire. False when there was none.
   */
  async removeClient(id: string, now = new Date()): Promise<boolean> {
    return this.db.transaction(async (sql) => {
      await sql.run("UPDATE token SET revocado_en = ? WHERE cliente_id = ? AND tipo IN ('acceso', 'refresco') AND revocado_en IS NULL", [toSqlDate(now), id]);
      const { affectedRows } = await sql.run('DELETE FROM cliente_oauth WHERE id = ?', [id]);
      return affectedRows > 0;
    });
  }

  /** Removes the clients that registered themselves and were not used since `idleSince`; returns how many. */
  async pruneClients(idleSince: Date): Promise<number> {
    const { affectedRows } = await this.db.run("DELETE FROM cliente_oauth WHERE origen = 'dinamico' AND COALESCE(ultimo_uso_en, registrado_en) < ?", [
      toSqlDate(idleSince),
    ]);
    return affectedRows;
  }

  /** A new request to authorize a client; the ones that expired a while ago go away. */
  async createAuthorization(request: NewAuthorization, now = new Date()): Promise<void> {
    await this.db.run('DELETE FROM autorizacion WHERE expira_en < ?', [toSqlDate(new Date(now.getTime() - AUTHORIZATION_KEPT_MS))]);
    await this.db.run(
      `INSERT INTO autorizacion (id, cliente_id, redirect_uri, state, code_challenge, recurso, creada_en, expira_en)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [request.id, request.clientId, request.redirectUri, request.state, request.codeChallenge, request.resource, toSqlDate(now), toSqlDate(request.expires)],
    );
  }

  /** A request still waiting for its user: not expired, not answered. */
  async pendingAuthorization(id: string, now = new Date()): Promise<PendingAuthorization | undefined> {
    const [row] = await this.db.rows<{
      id: string;
      clientId: string;
      clientName: string;
      redirectUri: string;
      state: string | null;
      codeChallenge: string;
      resource: string;
      expires: string;
    }>(
      `SELECT a.id, a.cliente_id AS clientId, c.nombre AS clientName, a.redirect_uri AS redirectUri, a.state,
              a.code_challenge AS codeChallenge, a.recurso AS resource, a.expira_en AS expires
         FROM autorizacion a JOIN cliente_oauth c ON c.id = a.cliente_id
        WHERE a.id = ? AND a.usuario_id IS NULL AND a.usado_en IS NULL AND a.expira_en > ?`,
      [id, toSqlDate(now)],
    );
    return row ? { ...row, expires: fromSqlDate(row.expires) } : undefined;
  }

  /**
   * The user answered the request: the code (its hash) is issued for an active user. One statement, so a
   * request is answered once. False when it is no longer waiting.
   */
  async grantAuthorization(id: string, user: string, codeHash: Buffer, now = new Date()): Promise<boolean> {
    const { affectedRows } = await this.db.run(
      `UPDATE autorizacion a JOIN usuario u ON u.nombre_usuario = ? AND u.activo = 1
          SET a.usuario_id = u.id, a.codigo_hash = ?, a.emitido_en = ?
        WHERE a.id = ? AND a.usuario_id IS NULL AND a.usado_en IS NULL AND a.expira_en > ?`,
      [user, codeHash, toSqlDate(now), id, toSqlDate(now)],
    );
    return affectedRows === 1;
  }

  /** The user cancelled the request: it can no longer be answered. False when it was not waiting. */
  async denyAuthorization(id: string, now = new Date()): Promise<boolean> {
    const { affectedRows } = await this.db.run('UPDATE autorizacion SET usado_en = ? WHERE id = ? AND usuario_id IS NULL AND usado_en IS NULL', [
      toSqlDate(now),
      id,
    ]);
    return affectedRows === 1;
  }

  /**
   * Spends the code of that hash, issued after `issuedSince`, in one transaction: two token requests with
   * the same code cannot both get it. A code spent before is told apart: its tokens should be revoked.
   */
  async spendCode(codeHash: Buffer, issuedSince: Date, now = new Date()): Promise<SpentCode> {
    return this.db.transaction(async (sql) => {
      const [row] = await sql.rows<{
        id: string;
        user: string;
        active: number;
        clientId: string;
        redirectUri: string;
        codeChallenge: string;
        resource: string;
        issued: string;
        used: string | null;
      }>(
        `SELECT a.id, u.nombre_usuario AS user, u.activo AS active, a.cliente_id AS clientId, a.redirect_uri AS redirectUri,
                a.code_challenge AS codeChallenge, a.recurso AS resource, a.emitido_en AS issued, a.usado_en AS used
           FROM autorizacion a JOIN usuario u ON u.id = a.usuario_id
          WHERE a.codigo_hash = ? FOR UPDATE`,
        [codeHash],
      );
      if (!row) return { kind: 'invalid' };
      if (row.used !== null) return { kind: 'reused', authorization: row.id, user: row.user };
      await sql.run('UPDATE autorizacion SET usado_en = ? WHERE id = ?', [toSqlDate(now), row.id]);
      if (row.active !== 1 || new Date(fromSqlDate(row.issued)) < issuedSince) return { kind: 'invalid' };
      const { id, user, clientId, redirectUri, codeChallenge, resource } = row;
      return { kind: 'spent', authorization: id, user, clientId, redirectUri, codeChallenge, resource };
    });
  }

  /** A new pair for an active user; the client counts as used. */
  async issueTokens(tokens: NewTokens, now = new Date()): Promise<void> {
    await this.db.transaction(async (sql) => {
      const [row] = await sql.rows<{ id: number }>('SELECT id FROM usuario WHERE nombre_usuario = ? AND activo = 1', [tokens.user]);
      if (!row) throw new UserStoreError(`no hay un usuario activo ${tokens.user}`);
      await this.insertPair(sql, row.id, tokens, null, now);
    });
  }

  private async insertPair(sql: Sql, userId: number, tokens: NewTokens, replaces: number | null, now: Date): Promise<void> {
    const insert = `INSERT INTO token (usuario_id, tipo, hash, cliente_id, recurso, familia, reemplaza_a, autorizacion_id, emitido_en, expira_en, direccion)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const common = [tokens.clientId, tokens.resource, tokens.family] as const;
    const address = tokens.address.slice(0, 45);
    await sql.run(insert, [
      userId,
      'acceso',
      tokens.access.hash,
      ...common,
      null,
      tokens.authorization,
      toSqlDate(now),
      toSqlDate(tokens.access.expires),
      address,
    ]);
    await sql.run(insert, [
      userId,
      'refresco',
      tokens.refresh.hash,
      ...common,
      replaces,
      tokens.authorization,
      toSqlDate(now),
      toSqlDate(tokens.refresh.expires),
      address,
    ]);
    await sql.run('UPDATE cliente_oauth SET ultimo_uso_en = ? WHERE id = ?', [toSqlDate(now), tokens.clientId]);
  }

  async accessGrant(tokenHash: Buffer, now = new Date()): Promise<AccessGrant | undefined> {
    const [row] = await this.db.rows<{ user: string; clientId: string | null; resource: string; expires: string }>(
      `SELECT u.nombre_usuario AS user, t.cliente_id AS clientId, t.recurso AS resource, t.expira_en AS expires
         FROM token t JOIN usuario u ON u.id = t.usuario_id
        WHERE t.hash = ? AND t.tipo = 'acceso' AND t.revocado_en IS NULL AND t.expira_en > ? AND u.activo = 1`,
      [tokenHash, toSqlDate(now)],
    );
    return row ? { ...row, expires: fromSqlDate(row.expires) } : undefined;
  }

  /**
   * Rotates the refresh token of that hash, presented by `clientId`, into `next`, in one transaction. One
   * rotated since `graceSince` still rotates while its family is alive: two sessions of the same client
   * that refresh at once (each gets its own pair). Presented later, while the family is alive, it revokes
   * the whole family: someone else had it.
   */
  async rotateRefresh(tokenHash: Buffer, clientId: string, next: NextTokens, graceSince: Date, now = new Date()): Promise<RefreshOutcome> {
    return this.db.transaction(async (sql) => {
      const [row] = await sql.rows<{
        id: number;
        userId: number;
        user: string;
        active: number;
        clientId: string | null;
        resource: string;
        family: string;
        authorization: string | null;
        expires: string;
        revoked: string | null;
      }>(
        `SELECT t.id, t.usuario_id AS userId, u.nombre_usuario AS user, u.activo AS active, t.cliente_id AS clientId, t.recurso AS resource,
                t.familia AS family, t.autorizacion_id AS \`authorization\`, t.expira_en AS expires, t.revocado_en AS revoked
           FROM token t JOIN usuario u ON u.id = t.usuario_id
          WHERE t.hash = ? AND t.tipo = 'refresco' FOR UPDATE`,
        [tokenHash],
      );
      if (row?.active !== 1 || row.clientId !== clientId || new Date(fromSqlDate(row.expires)) <= now) return { kind: 'invalid' };
      if (row.revoked !== null) {
        // A family with no refresh token alive was closed on purpose (signed out, password changed): nothing to protect.
        const [alive] = await sql.rows<{ id: number }>("SELECT id FROM token WHERE familia = ? AND tipo = 'refresco' AND revocado_en IS NULL LIMIT 1", [
          row.family,
        ]);
        if (!alive) return { kind: 'invalid' };
        if (new Date(fromSqlDate(row.revoked)) < graceSince) {
          await sql.run('UPDATE token SET revocado_en = ? WHERE familia = ? AND revocado_en IS NULL', [toSqlDate(now), row.family]);
          return { kind: 'reused', user: row.user };
        }
      } else {
        await sql.run('UPDATE token SET revocado_en = ? WHERE id = ?', [toSqlDate(now), row.id]);
      }
      const tokens: NewTokens = { ...next, user: row.user, clientId, resource: row.resource, authorization: row.authorization, family: row.family };
      await this.insertPair(sql, row.userId, tokens, row.id, now);
      return { kind: 'rotated', user: row.user, clientId, resource: row.resource };
    });
  }

  /**
   * Revokes the token of that hash (RFC 7009): an access token alone; a refresh token with its whole
   * family. The user it belonged to, when it worked.
   */
  async revokeToken(tokenHash: Buffer, now = new Date()): Promise<string | undefined> {
    return this.db.transaction(async (sql) => {
      const [row] = await sql.rows<{ id: number; user: string; kind: string; family: string | null }>(
        `SELECT t.id, u.nombre_usuario AS user, t.tipo AS kind, t.familia AS family
           FROM token t JOIN usuario u ON u.id = t.usuario_id
          WHERE t.hash = ? AND t.tipo IN ('acceso', 'refresco') AND t.revocado_en IS NULL FOR UPDATE`,
        [tokenHash],
      );
      if (!row) return undefined;
      if (row.kind === 'refresco' && row.family) {
        await sql.run('UPDATE token SET revocado_en = ? WHERE familia = ? AND revocado_en IS NULL', [toSqlDate(now), row.family]);
      } else {
        await sql.run('UPDATE token SET revocado_en = ? WHERE id = ?', [toSqlDate(now), row.id]);
      }
      return row.user;
    });
  }

  /** Revokes every token issued from that authorization, rotations included: its code was used twice. */
  async revokeAuthorization(authorization: string, now = new Date()): Promise<number> {
    const { affectedRows } = await this.db.run('UPDATE token SET revocado_en = ? WHERE autorizacion_id = ? AND revocado_en IS NULL', [
      toSqlDate(now),
      authorization,
    ]);
    return affectedRows;
  }

  /** Revokes the access and refresh tokens of the user: Claude Code has to sign in again. Returns how many. */
  async revokeUserTokens(user: string, now = new Date()): Promise<number> {
    const { affectedRows } = await this.db.run(
      `UPDATE token t JOIN usuario u ON u.id = t.usuario_id SET t.revocado_en = ?
        WHERE u.nombre_usuario = ? AND t.tipo IN ('acceso', 'refresco') AND t.revocado_en IS NULL`,
      [toSqlDate(now), user],
    );
    return affectedRows;
  }
}
