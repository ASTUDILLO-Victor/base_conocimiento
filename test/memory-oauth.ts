import type {
  AccessGrant,
  NewAuthorization,
  NewClient,
  NewTokens,
  NextTokens,
  PendingAuthorization,
  RefreshOutcome,
  SpentCode,
  StoredClient,
} from '../src/access/mysql-oauth.ts';
import { UserStoreError } from '../src/access/users.ts';
import type { OAuthPort } from '../src/service/ports.ts';

interface MemoryAuthorization extends NewAuthorization {
  user: string | null;
  codeHash: string | null;
  issued: Date | null;
  used: boolean;
}

export interface MemoryToken {
  id: number;
  user: string;
  kind: 'acceso' | 'refresco';
  clientId: string | null;
  resource: string;
  family: string;
  replaces: number | null;
  authorization: string | null;
  expires: Date;
  revoked: Date | null;
}

/**
 * The OAuth tables in memory, with the rules of MysqlOAuth (test/mysql-oauth.test.ts checks those against
 * MySQL): the service's tests run without a database. `isActive` says which users count.
 */
export class MemoryOAuth implements OAuthPort {
  readonly tokens = new Map<string, MemoryToken>();
  private readonly registered = new Map<string, StoredClient>();
  private readonly requests = new Map<string, MemoryAuthorization>();
  private readonly isActive: (user: string) => boolean;
  private nextId = 1;

  constructor(isActive: (user: string) => boolean) {
    this.isActive = isActive;
  }

  async createClient(client: NewClient, now = new Date()): Promise<void> {
    if (this.registered.has(client.id)) throw new Error(`cliente repetido ${client.id}`);
    this.registered.set(client.id, { ...client, redirectUris: [...new Set(client.redirectUris)].sort(), registered: now.toISOString(), lastUsed: null });
  }

  async client(id: string): Promise<StoredClient | undefined> {
    return this.registered.get(id);
  }

  async clients(): Promise<StoredClient[]> {
    return [...this.registered.values()].sort((a, b) => a.registered.localeCompare(b.registered) || a.id.localeCompare(b.id));
  }

  async dynamicClients(): Promise<number> {
    return [...this.registered.values()].filter((client) => client.origin === 'dinamico').length;
  }

  async removeClient(id: string, now = new Date()): Promise<boolean> {
    for (const token of this.tokens.values()) if (token.clientId === id && !token.revoked) token.revoked = now;
    return this.drop(id);
  }

  private drop(id: string): boolean {
    for (const [key, request] of this.requests) if (request.clientId === id) this.requests.delete(key);
    for (const token of this.tokens.values()) if (token.clientId === id) token.clientId = null;
    return this.registered.delete(id);
  }

  async pruneClients(idleSince: Date): Promise<number> {
    let count = 0;
    for (const client of [...this.registered.values()]) {
      if (client.origin === 'dinamico' && new Date(client.lastUsed ?? client.registered) < idleSince) {
        this.drop(client.id);
        count++;
      }
    }
    return count;
  }

  async createAuthorization(request: NewAuthorization, _now?: Date): Promise<void> {
    if (!this.registered.has(request.clientId)) throw new Error(`no existe el cliente ${request.clientId}`);
    this.requests.set(request.id, { ...request, user: null, codeHash: null, issued: null, used: false });
  }

  async pendingAuthorization(id: string, now = new Date()): Promise<PendingAuthorization | undefined> {
    const request = this.requests.get(id);
    const client = request ? this.registered.get(request.clientId) : undefined;
    if (!request || !client || request.user !== null || request.used || request.expires <= now) return undefined;
    const { user: _user, codeHash: _codeHash, issued: _issued, used: _used, expires, ...rest } = request;
    return { ...rest, clientName: client.name, expires: expires.toISOString() };
  }

  async grantAuthorization(id: string, user: string, codeHash: Buffer, now = new Date()): Promise<boolean> {
    if (!this.isActive(user) || !(await this.pendingAuthorization(id, now))) return false;
    Object.assign(this.requests.get(id)!, { user, codeHash: codeHash.toString('hex'), issued: now });
    return true;
  }

  async denyAuthorization(id: string): Promise<boolean> {
    const request = this.requests.get(id);
    if (!request || request.user !== null || request.used) return false;
    request.used = true;
    return true;
  }

  async spendCode(codeHash: Buffer, issuedSince: Date): Promise<SpentCode> {
    const request = [...this.requests.values()].find((candidate) => candidate.codeHash === codeHash.toString('hex'));
    if (!request?.user || !request.issued) return { kind: 'invalid' };
    if (request.used) return { kind: 'reused', authorization: request.id, user: request.user };
    request.used = true;
    if (!this.isActive(request.user) || request.issued < issuedSince) return { kind: 'invalid' };
    const { id, user, clientId, redirectUri, codeChallenge, resource } = request;
    return { kind: 'spent', authorization: id, user, clientId, redirectUri, codeChallenge, resource };
  }

  async issueTokens(tokens: NewTokens, now = new Date()): Promise<void> {
    if (!this.isActive(tokens.user)) throw new UserStoreError(`no hay un usuario activo ${tokens.user}`);
    this.insertPair(tokens, null, now);
  }

  private insertPair(tokens: NewTokens, replaces: number | null, now: Date): void {
    const { user, clientId, resource, family, authorization } = tokens;
    const common = { user, clientId, resource, family, authorization, revoked: null };
    this.tokens.set(tokens.access.hash.toString('hex'), { ...common, id: this.nextId++, kind: 'acceso', replaces: null, expires: tokens.access.expires });
    this.tokens.set(tokens.refresh.hash.toString('hex'), { ...common, id: this.nextId++, kind: 'refresco', replaces, expires: tokens.refresh.expires });
    const client = this.registered.get(clientId);
    if (client) client.lastUsed = now.toISOString();
  }

  async accessGrant(tokenHash: Buffer, now = new Date()): Promise<AccessGrant | undefined> {
    const token = this.tokens.get(tokenHash.toString('hex'));
    if (token?.kind !== 'acceso' || token.revoked || token.expires <= now || !this.isActive(token.user)) return undefined;
    return { user: token.user, clientId: token.clientId, resource: token.resource, expires: token.expires.toISOString() };
  }

  private revokeFamily(family: string, now: Date): void {
    for (const token of this.tokens.values()) if (token.family === family && !token.revoked) token.revoked = now;
  }

  async rotateRefresh(tokenHash: Buffer, clientId: string, next: NextTokens, graceSince: Date, now = new Date()): Promise<RefreshOutcome> {
    const token = this.tokens.get(tokenHash.toString('hex'));
    if (token?.kind !== 'refresco' || !this.isActive(token.user) || token.clientId !== clientId || token.expires <= now) return { kind: 'invalid' };
    if (token.revoked) {
      const alive = [...this.tokens.values()].some((other) => other.family === token.family && other.kind === 'refresco' && !other.revoked);
      if (!alive) return { kind: 'invalid' };
      if (token.revoked < graceSince) {
        this.revokeFamily(token.family, now);
        return { kind: 'reused', user: token.user };
      }
    } else {
      token.revoked = now;
    }
    const { user, resource, family, authorization } = token;
    this.insertPair({ ...next, user, clientId, resource, family, authorization }, token.id, now);
    return { kind: 'rotated', user, clientId, resource };
  }

  async revokeToken(tokenHash: Buffer, now = new Date()): Promise<string | undefined> {
    const token = this.tokens.get(tokenHash.toString('hex'));
    if (!token || token.revoked) return undefined;
    if (token.kind === 'refresco') this.revokeFamily(token.family, now);
    else token.revoked = now;
    return token.user;
  }

  async revokeAuthorization(authorization: string, now = new Date()): Promise<number> {
    let count = 0;
    for (const token of this.tokens.values()) {
      if (token.authorization === authorization && !token.revoked) {
        token.revoked = now;
        count++;
      }
    }
    return count;
  }

  async revokeUserTokens(user: string, now = new Date()): Promise<number> {
    let count = 0;
    for (const token of this.tokens.values()) {
      if (token.user === user && !token.revoked) {
        token.revoked = now;
        count++;
      }
    }
    return count;
  }
}
