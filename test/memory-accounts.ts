import { attemptedName, LOCKED_UNTIL_UNLOCKED } from '../src/access/attempts.ts';
import { type Attempt, type NewSession, type PanelSession, PASSWORD_HISTORY, type SessionScope, type StoredPassword } from '../src/access/mysql-accounts.ts';
import type { PasswordHash } from '../src/access/passwords.ts';
import { UserStoreError } from '../src/access/users.ts';
import type { AccountPort } from '../src/service/ports.ts';

interface MemorySession {
  user: string;
  expires: Date;
  scope: SessionScope;
  revoked: boolean;
}

/**
 * The accounts database in memory, with the rules of MysqlAccounts (test/mysql-accounts.test.ts checks
 * those against MySQL): the service's tests run without a database. `isActive` says which users count.
 */
export class MemoryAccounts implements AccountPort {
  readonly attempts: Array<{ name: string; address: string; success: boolean; at: Date }> = [];
  readonly sessions = new Map<string, MemorySession>();
  private readonly passwords = new Map<string, StoredPassword>();
  private readonly history = new Map<string, PasswordHash[]>();
  private readonly isActive: (user: string) => boolean;

  constructor(isActive: (user: string) => boolean) {
    this.isActive = isActive;
  }

  private requireActive(user: string): void {
    if (!this.isActive(user)) throw new UserStoreError(`no hay un usuario activo ${user}`);
  }

  async password(user: string): Promise<StoredPassword | undefined> {
    return this.isActive(user) ? this.passwords.get(user) : undefined;
  }

  async previousPasswords(user: string): Promise<PasswordHash[]> {
    return [...(this.history.get(user) ?? [])].reverse();
  }

  async setPassword(user: string, password: PasswordHash, mustChange: boolean, now = new Date()): Promise<void> {
    this.requireActive(user);
    const current = this.passwords.get(user);
    if (current) {
      const { algorithm, params, salt, hash } = current;
      this.history.set(user, [...(this.history.get(user) ?? []), { algorithm, params, salt, hash }].slice(-PASSWORD_HISTORY));
    }
    this.passwords.set(user, { ...password, mustChange, created: now.toISOString() });
  }

  async rehashPassword(user: string, password: PasswordHash): Promise<void> {
    const current = this.passwords.get(user);
    if (current) this.passwords.set(user, { ...current, ...password });
  }

  async recordAttempt(attempt: Attempt, now = new Date()): Promise<void> {
    this.attempts.push({ name: attemptedName(attempt.user), address: attempt.address, success: attempt.success, at: now });
  }

  async failuresOf(user: string): Promise<Date[]> {
    const mine = this.attempts.filter((attempt) => attempt.name === attemptedName(user));
    return mine
      .slice(mine.findLastIndex((attempt) => attempt.success) + 1)
      .map((attempt) => attempt.at)
      .reverse()
      .slice(0, LOCKED_UNTIL_UNLOCKED);
  }

  async failuresFrom(address: string, since: Date): Promise<number> {
    return this.attempts.filter((attempt) => attempt.address === address && !attempt.success && attempt.at >= since).length;
  }

  async unlock(user: string, address: string, now = new Date()): Promise<void> {
    await this.recordAttempt({ user, address, channel: 'cuenta', factor: 'restablecimiento', success: true }, now);
  }

  async createSession(session: NewSession): Promise<void> {
    this.requireActive(session.user);
    this.sessions.set(session.tokenHash.toString('hex'), { user: session.user, expires: session.expires, scope: session.scope, revoked: false });
  }

  async session(tokenHash: Buffer, now = new Date()): Promise<PanelSession | undefined> {
    const session = this.sessions.get(tokenHash.toString('hex'));
    if (!session || session.revoked || session.expires <= now || !this.isActive(session.user)) return undefined;
    return { user: session.user, expires: session.expires.toISOString(), scope: session.scope };
  }

  async revokeSession(tokenHash: Buffer): Promise<boolean> {
    const session = this.sessions.get(tokenHash.toString('hex'));
    if (!session || session.revoked) return false;
    session.revoked = true;
    return true;
  }

  async revokeSessions(user: string, _now?: Date, except?: Buffer): Promise<number> {
    let count = 0;
    for (const [hash, session] of this.sessions) {
      if (session.user !== user || session.revoked || hash === except?.toString('hex')) continue;
      session.revoked = true;
      count++;
    }
    return count;
  }
}
