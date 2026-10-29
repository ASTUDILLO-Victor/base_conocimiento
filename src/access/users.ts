import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { USER_NAME } from '../knowledge/ids.ts';
import { isRole, type Actor, type Role } from './roles.ts';

export interface UserRecord {
  user: string;
  name: string;
  email: string;
  role: Role;
  /** Project codes, or ["*"] for all projects. */
  projects: string[];
  tokenSha256: string;
  created: string;
  expires: string;
  active: boolean;
}

export interface NewUser {
  user: string;
  name: string;
  email: string;
  role: Role;
  projects: string[];
  validDays: number;
}

export class UserStoreError extends Error {}

function hashToken(token: string): string {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

function sameHash(a: string, b: string): boolean {
  const left = Buffer.from(a, 'hex');
  const right = Buffer.from(b, 'hex');
  return left.length === right.length && timingSafeEqual(left, right);
}

/** Users and token hashes live outside the vault, in the server configuration folder. */
export class UserStore {
  private readonly file: string;
  private users: UserRecord[] = [];
  private stamp = '';

  constructor(configDir: string) {
    this.file = path.join(configDir, 'usuarios.json');
  }

  async load(): Promise<void> {
    this.stamp = await this.fileStamp();
    try {
      const data = JSON.parse(await readFile(this.file, 'utf8')) as UserRecord[];
      this.users = data.filter((record) => USER_NAME.test(record.user) && isRole(record.role));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      this.users = [];
    }
  }

  /**
   * Reloads when the file changed: the administrator creates and revokes users with the CLI while the
   * server runs, and a revoked token must stop working at once, not at the next restart.
   */
  async refresh(): Promise<void> {
    if ((await this.fileStamp()) !== this.stamp) await this.load();
  }

  private async fileStamp(): Promise<string> {
    try {
      const { mtimeMs, size } = await stat(this.file);
      return `${mtimeMs}:${size}`;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      return 'missing';
    }
  }

  private async save(): Promise<void> {
    await mkdir(path.dirname(this.file), { recursive: true });
    const temporary = `${this.file}.${randomBytes(4).toString('hex')}.tmp`;
    await writeFile(temporary, JSON.stringify(this.users, null, 2), { encoding: 'utf8', mode: 0o600 });
    await rename(temporary, this.file);
  }

  /** Returns the plaintext token once; only its hash is stored. */
  async create(input: NewUser, now = new Date()): Promise<string> {
    if (!USER_NAME.test(input.user)) throw new UserStoreError('usuario inválido: use minúsculas, números, punto, guion o guion bajo');
    if (!isRole(input.role)) throw new UserStoreError(`rol inválido: ${String(input.role)}`);
    if (this.users.some((record) => record.user === input.user && record.active)) {
      throw new UserStoreError(`el usuario ${input.user} ya existe y está activo`);
    }
    const token = `kb_${randomBytes(32).toString('base64url')}`;
    const expires = new Date(now.getTime() + input.validDays * 86_400_000);
    this.users = this.users.filter((record) => record.user !== input.user);
    this.users.push({
      user: input.user,
      name: input.name,
      email: input.email,
      role: input.role,
      projects: input.projects.length ? input.projects : ['*'],
      tokenSha256: hashToken(token),
      created: now.toISOString(),
      expires: expires.toISOString(),
      active: true,
    });
    await this.save();
    return token;
  }

  async revoke(user: string): Promise<boolean> {
    const record = this.users.find((candidate) => candidate.user === user && candidate.active);
    if (!record) return false;
    record.active = false;
    await this.save();
    return true;
  }

  list(): Array<Omit<UserRecord, 'tokenSha256'>> {
    return this.users.map(({ tokenSha256: _hidden, ...rest }) => rest);
  }

  find(user: string): UserRecord | undefined {
    return this.users.find((record) => record.user === user && record.active);
  }

  verify(token: string, now = new Date()): UserRecord | undefined {
    if (!token.startsWith('kb_')) return undefined;
    const hash = hashToken(token);
    const record = this.users.find((candidate) => sameHash(candidate.tokenSha256, hash));
    if (!record || !record.active || Date.parse(record.expires) <= now.getTime()) return undefined;
    return record;
  }

  static toActor(record: UserRecord, authenticated: boolean, client?: string, agent = false): Actor {
    return {
      user: record.user,
      name: record.name,
      email: record.email,
      role: record.role,
      projects: record.projects.includes('*') ? 'all' : new Set(record.projects),
      authenticated,
      client,
      agent,
    };
  }
}
