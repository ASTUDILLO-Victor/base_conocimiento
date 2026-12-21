import { attemptAddress, attemptedName, FAILURES_READ, type Failure } from '../src/access/attempts.ts';
import type { Sealed } from '../src/access/crypto-box.ts';
import {
  type Attempt,
  type NewReset,
  type NewSession,
  type OpenSession,
  type PanelSession,
  PASSWORD_HISTORY,
  type Purged,
  type RetentionCutoffs,
  type SessionScope,
  type StoredFactor,
  type StoredPassword,
  type StoredReset,
} from '../src/access/mysql-accounts.ts';
import type { PasswordHash } from '../src/access/passwords.ts';
import { UserStoreError } from '../src/access/users.ts';
import type { AccountPort } from '../src/service/ports.ts';

interface MemorySession {
  user: string;
  opened: Date;
  expires: Date;
  scope: SessionScope;
  address: string;
  revoked: boolean;
}

/**
 * The accounts database in memory, with the rules of MysqlAccounts (test/mysql-accounts.test.ts checks
 * those against MySQL): the service's tests run without a database. `isActive` says which users count.
 */
export class MemoryAccounts implements AccountPort {
  readonly attempts: Array<{ name: string; address: string; success: boolean; at: Date }> = [];
  readonly sessions = new Map<string, MemorySession>();
  readonly resets = new Map<string, Omit<NewReset, 'hash'> & { used: boolean }>();
  private readonly passwords = new Map<string, StoredPassword>();
  private readonly history = new Map<string, PasswordHash[]>();
  private readonly factors = new Map<string, StoredFactor>();
  private readonly backupCodes = new Map<string, Array<{ hash: string; used: boolean }>>();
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
    this.attempts.push({ name: attemptedName(attempt.user), address: attemptAddress(attempt.address), success: attempt.success, at: now });
  }

  async failuresOf(user: string): Promise<Failure[]> {
    const mine = this.attempts.filter((attempt) => attempt.name === attemptedName(user));
    return mine
      .slice(mine.findLastIndex((attempt) => attempt.success) + 1)
      .map((attempt) => ({ at: attempt.at, address: attempt.address }))
      .reverse()
      .slice(0, FAILURES_READ);
  }

  async failuresFrom(address: string, since: Date): Promise<number> {
    return this.attempts.filter((attempt) => attempt.address === attemptAddress(address) && !attempt.success && attempt.at >= since).length;
  }

  async unlock(user: string, address: string, now = new Date()): Promise<void> {
    await this.recordAttempt({ user, address, channel: 'cuenta', factor: 'restablecimiento', success: true }, now);
  }

  /** In memory it always answers; a test that wants it down replaces it. */
  async ping(): Promise<void> {}

  /** As MysqlAccounts.purge; here the sessions keep no revocation date nor the links their use, so those go by expiry. */
  async purge(cutoffs: RetentionCutoffs): Promise<Purged> {
    const lastSuccess = new Map<string, number>();
    this.attempts.forEach((attempt, index) => {
      if (attempt.success) lastSuccess.set(attempt.name, index);
    });
    const kept = this.attempts.filter(
      (attempt, index) => attempt.at >= cutoffs.attempts || (!attempt.success && this.isActive(attempt.name) && index > (lastSuccess.get(attempt.name) ?? -1)),
    );
    const intentos = this.attempts.length - kept.length;
    this.attempts.splice(0, this.attempts.length, ...kept);
    let tokens = 0;
    for (const [hash, session] of this.sessions) {
      if (session.expires < cutoffs.tokens) {
        this.sessions.delete(hash);
        tokens += 1;
      }
    }
    let restablecimientos = 0;
    for (const [hash, reset] of this.resets) {
      if (reset.expires < cutoffs.resets) {
        this.resets.delete(hash);
        restablecimientos += 1;
      }
    }
    return { intentos, tokens, restablecimientos };
  }

  async createReset(reset: NewReset, _now?: Date): Promise<void> {
    this.requireActive(reset.user);
    this.requireActive(reset.issuedBy);
    for (const stored of this.resets.values()) if (stored.user === reset.user) stored.used = true;
    const { hash, ...rest } = reset;
    this.resets.set(hash.toString('hex'), { ...rest, used: false });
  }

  async reset(hash: Buffer, now = new Date()): Promise<StoredReset | undefined> {
    const stored = this.resets.get(hash.toString('hex'));
    if (!stored || stored.used || stored.expires <= now || !this.isActive(stored.user)) return undefined;
    return { user: stored.user, withSecondFactor: stored.withSecondFactor };
  }

  async useReset(hash: Buffer, now = new Date()): Promise<boolean> {
    if (!(await this.reset(hash, now))) return false;
    this.resets.get(hash.toString('hex'))!.used = true;
    return true;
  }

  async createSession(session: NewSession, now = new Date()): Promise<void> {
    this.requireActive(session.user);
    this.sessions.set(session.tokenHash.toString('hex'), {
      user: session.user,
      opened: now,
      expires: session.expires,
      scope: session.scope,
      address: attemptAddress(session.address),
      revoked: false,
    });
  }

  async session(tokenHash: Buffer, now = new Date()): Promise<PanelSession | undefined> {
    const session = this.sessions.get(tokenHash.toString('hex'));
    if (!session || session.revoked || session.expires <= now || !this.isActive(session.user)) return undefined;
    return { user: session.user, expires: session.expires.toISOString(), scope: session.scope };
  }

  async touchSession(tokenHash: Buffer, until: Date, maxHours: number, now = new Date()): Promise<void> {
    const session = this.sessions.get(tokenHash.toString('hex'));
    if (!session || session.revoked || session.expires <= now) return;
    session.expires = new Date(Math.min(until.getTime(), session.opened.getTime() + maxHours * 3_600_000));
  }

  async recentSessions(since: Date): Promise<Array<{ user: string; address: string; opened: string }>> {
    return [...this.sessions.values()]
      .filter((session) => session.opened >= since)
      .sort((a, b) => b.opened.getTime() - a.opened.getTime())
      .map((session) => ({ user: session.user, address: session.address, opened: session.opened.toISOString() }));
  }

  async openSessions(user: string, now = new Date()): Promise<OpenSession[]> {
    return [...this.sessions.entries()]
      .filter(([, session]) => session.user === user && !session.revoked && session.expires > now && this.isActive(user))
      .sort(([, a], [, b]) => b.opened.getTime() - a.opened.getTime())
      .map(([hash, session]) => ({ session: hash, address: session.address, opened: session.opened.toISOString(), expires: session.expires.toISOString() }));
  }

  async revokeSession(tokenHash: Buffer): Promise<boolean> {
    const session = this.sessions.get(tokenHash.toString('hex'));
    if (!session || session.revoked) return false;
    session.revoked = true;
    return true;
  }

  async secondFactor(user: string): Promise<StoredFactor | undefined> {
    const factor = this.factors.get(user);
    return this.isActive(user) && factor ? { ...factor } : undefined;
  }

  async startSecondFactor(user: string, sealed: Sealed, _now?: Date): Promise<void> {
    this.requireActive(user);
    if (this.factors.get(user)?.confirmed) throw new UserStoreError(`${user} ya tiene un segundo factor: quítelo antes de configurar otro`);
    this.factors.set(user, { sealed, confirmed: null, lastStep: null });
  }

  async confirmSecondFactor(user: string, step: number, backupCodes: readonly Buffer[], now = new Date()): Promise<void> {
    this.requireActive(user);
    const factor = this.factors.get(user);
    if (!factor || factor.confirmed) throw new UserStoreError(`${user} no tiene un segundo factor por confirmar`);
    this.factors.set(user, { ...factor, confirmed: now.toISOString(), lastStep: step });
    await this.renewBackupCodes(user, backupCodes);
  }

  async renewBackupCodes(user: string, backupCodes: readonly Buffer[], _now?: Date): Promise<void> {
    this.requireActive(user);
    this.backupCodes.set(
      user,
      backupCodes.map((code) => ({ hash: code.toString('hex'), used: false })),
    );
  }

  async useStep(user: string, step: number): Promise<boolean> {
    const factor = this.factors.get(user);
    if (!factor?.confirmed || (factor.lastStep !== null && factor.lastStep >= step)) return false;
    factor.lastStep = step;
    return true;
  }

  async useBackupCode(user: string, code: Buffer, _now?: Date): Promise<boolean> {
    const found = (this.backupCodes.get(user) ?? []).find((candidate) => candidate.hash === code.toString('hex') && !candidate.used);
    if (!found) return false;
    found.used = true;
    return true;
  }

  async backupCodesLeft(user: string): Promise<number> {
    return (this.backupCodes.get(user) ?? []).filter((code) => !code.used).length;
  }

  async removeSecondFactor(user: string): Promise<boolean> {
    this.requireActive(user);
    this.backupCodes.delete(user);
    return this.factors.delete(user);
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
