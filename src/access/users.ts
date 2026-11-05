import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import * as z from 'zod/v4';
import { USER_NAME } from '../knowledge/ids.ts';
import { isRole, type Actor, type Role } from './roles.ts';

export interface UserRecord {
  user: string;
  name: string;
  email: string;
  role: Role;
  /** Project codes, or ["*"] for all projects; an empty list lets the user into none. */
  projects: string[];
  tokenSha256: string;
  created: string;
  expires: string;
  active: boolean;
}

/** A user as anyone outside this store sees it: never the token hash. */
export type PublicUser = Omit<UserRecord, 'tokenSha256'>;

export interface NewUser {
  user: string;
  name: string;
  email: string;
  role: Role;
  projects: string[];
  validDays: number;
}

/** Fields an administrator may change on an active user; `expires` is an ISO 8601 date or date-time. */
export interface UserPatch {
  name?: string;
  email?: string;
  role?: Role;
  projects?: string[];
  expires?: string;
}

function toPublic({ tokenSha256: _hidden, ...rest }: UserRecord): PublicUser {
  return rest;
}

function newToken(): { token: string; tokenSha256: string } {
  const token = `kb_${randomBytes(32).toString('base64url')}`;
  return { token, tokenSha256: hashToken(token) };
}

export class UserStoreError extends Error {}

/** The longest validity of a token, in days: a year, so every token gets renewed by hand at least that often. The panel repeats it in web/core/users.js. */
export const MAX_TOKEN_DAYS = 365;

/**
 * Names the system signs with, never a registered user: `servidor` confirms the manual edits,
 * `desconocido` is the rejected token and the migrated data, `scheduler` is the channel of the polling,
 * `administrador` is the signature the CLI used before it ran as a real administrator (ADR-005), and
 * `nuevo` is a page of the panel (`#/usuarios/nuevo`). The panel repeats the list in web/core/users.js.
 */
export const RESERVED_USER_NAMES: ReadonlySet<string> = new Set(['servidor', 'administrador', 'desconocido', 'scheduler', 'nuevo']);

function hashToken(token: string): string {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

function sameHash(a: string, b: string): boolean {
  const left = Buffer.from(a, 'hex');
  const right = Buffer.from(b, 'hex');
  return left.length === right.length && timingSafeEqual(left, right);
}

/**
 * A record the store can trust, with room for keys of other versions. An `expires` that does not parse
 * would never expire (`NaN <= now` is false), so such a record is kept aside and never authenticates.
 */
const recordSchema = z.looseObject({
  user: z.string().regex(USER_NAME),
  name: z.string(),
  email: z.string(),
  role: z.string().refine(isRole),
  projects: z.array(z.string()),
  tokenSha256: z.string().regex(/^[0-9a-f]{64}$/),
  created: z.string(),
  expires: z.string().refine((value) => !Number.isNaN(Date.parse(value))),
  active: z.boolean(),
});

function userOf(item: unknown): string | undefined {
  return typeof item === 'object' && item !== null && typeof (item as { user?: unknown }).user === 'string' ? (item as { user: string }).user : undefined;
}

/** Users and token hashes live outside the vault, in the server configuration folder. */
export class UserStore {
  private readonly file: string;
  private users: UserRecord[] = [];
  /** Records the file holds that the store cannot trust; written back untouched, so nothing is lost. */
  private unreadable: unknown[] = [];
  private stamp = '';
  private problem: string | undefined;

  constructor(configDir: string) {
    this.file = path.join(configDir, 'usuarios.json');
  }

  /** Reads the file; one it cannot read is an error that names it, never an empty list of users. */
  async load(): Promise<void> {
    this.stamp = await this.fileStamp();
    let data: unknown;
    try {
      data = JSON.parse(await readFile(this.file, 'utf8'));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        this.users = [];
        this.unreadable = [];
        return;
      }
      throw new UserStoreError(`${this.file} no se puede leer: ${(error as Error).message}`);
    }
    if (!Array.isArray(data)) throw new UserStoreError(`${this.file} no se puede leer: debe ser una lista de usuarios`);
    const users: UserRecord[] = [];
    const unreadable: unknown[] = [];
    for (const item of data) {
      const parsed = recordSchema.safeParse(item);
      if (parsed.success) users.push(parsed.data as UserRecord);
      else unreadable.push(item);
    }
    this.users = users;
    this.unreadable = unreadable;
  }

  /**
   * Reloads when the file changed: the administrator creates and revokes users with the CLI while the
   * server runs, and a revoked token must stop working at once, not at the next restart. A file that
   * changed into something unreadable keeps the users known so far, and is read again only when it changes.
   */
  async refresh(): Promise<void> {
    if ((await this.fileStamp()) === this.stamp) return;
    try {
      await this.load();
      this.problem = undefined;
    } catch (error) {
      this.problem = (error as Error).message;
    }
  }

  /** The file cannot be read as it is now; the users loaded before it broke keep working. */
  problems(): string[] {
    return this.problem ? [this.problem] : [];
  }

  /** Records kept aside because the store cannot trust them, and active users no project lets in; the administrator fixes them by hand. */
  warnings(): string[] {
    const warnings: string[] = [];
    if (this.unreadable.length) warnings.push(`${this.file}: ${this.unreadable.length} registro(s) ilegible(s), conservados sin cargar`);
    const lockedOut = this.users.filter((record) => record.active && record.projects.length === 0);
    if (lockedOut.length) {
      warnings.push(
        `${this.file}: ${lockedOut.length} usuario(s) activo(s) sin proyectos, que no acceden a ninguno: ${lockedOut.map((record) => record.user).join(', ')}`,
      );
    }
    return warnings;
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
    await writeFile(temporary, JSON.stringify([...this.users, ...this.unreadable], null, 2), { encoding: 'utf8', mode: 0o600 });
    await rename(temporary, this.file);
    this.stamp = await this.fileStamp();
  }

  /** The active record, after rereading the file: another process (the CLI, the server) may have changed it. */
  private async activeForWrite(user: string): Promise<UserRecord | undefined> {
    await this.refresh();
    return this.users.find((candidate) => candidate.user === user && candidate.active);
  }

  /** Returns the plaintext token once; only its hash is stored. */
  async create(input: NewUser, now = new Date()): Promise<string> {
    if (!USER_NAME.test(input.user)) throw new UserStoreError('usuario inválido: use minúsculas, números, punto, guion o guion bajo');
    if (RESERVED_USER_NAMES.has(input.user)) throw new UserStoreError(`el nombre ${input.user} está reservado por el sistema`);
    if (!isRole(input.role)) throw new UserStoreError(`rol inválido: ${String(input.role)}`);
    if (await this.activeForWrite(input.user)) throw new UserStoreError(`el usuario ${input.user} ya existe y está activo`);
    if (this.unreadable.some((item) => userOf(item) === input.user)) {
      throw new UserStoreError(`el usuario ${input.user} figura en un registro ilegible de ${this.file}: corríjalo a mano`);
    }
    const { token, tokenSha256 } = newToken();
    const expires = new Date(now.getTime() + input.validDays * 86_400_000);
    this.users = this.users.filter((record) => record.user !== input.user);
    this.users.push({
      user: input.user,
      name: input.name,
      email: input.email,
      role: input.role,
      projects: input.projects,
      tokenSha256,
      created: now.toISOString(),
      expires: expires.toISOString(),
      active: true,
    });
    await this.save();
    return token;
  }

  async update(user: string, patch: UserPatch): Promise<PublicUser> {
    const record = await this.activeForWrite(user);
    if (!record) throw new UserStoreError(`no hay un usuario activo ${user}`);
    if (patch.role !== undefined && !isRole(patch.role)) throw new UserStoreError(`rol inválido: ${String(patch.role)}`);
    if (patch.name !== undefined) record.name = patch.name;
    if (patch.email !== undefined) record.email = patch.email;
    if (patch.role !== undefined) record.role = patch.role;
    if (patch.projects !== undefined) record.projects = patch.projects;
    if (patch.expires !== undefined) record.expires = new Date(patch.expires).toISOString();
    await this.save();
    return toPublic(record);
  }

  /** Replaces the token of an active user: the old one stops working at once. Returns the new token once. */
  async renew(user: string, validDays: number, now = new Date()): Promise<string> {
    const record = await this.activeForWrite(user);
    if (!record) throw new UserStoreError(`no hay un usuario activo ${user}`);
    const { token, tokenSha256 } = newToken();
    record.tokenSha256 = tokenSha256;
    record.expires = new Date(now.getTime() + validDays * 86_400_000).toISOString();
    await this.save();
    return token;
  }

  async revoke(user: string): Promise<boolean> {
    const record = await this.activeForWrite(user);
    if (!record) return false;
    record.active = false;
    await this.save();
    return true;
  }

  list(): PublicUser[] {
    return this.users.map(toPublic);
  }

  /** Active users whose token expires within `days`: the administrator renews them before anyone is cut off. */
  expiringSoon(days = 14, now = new Date()): PublicUser[] {
    const limit = now.getTime() + days * 86_400_000;
    return this.users.filter((record) => record.active && Date.parse(record.expires) > now.getTime() && Date.parse(record.expires) <= limit).map(toPublic);
  }

  find(user: string): UserRecord | undefined {
    return this.users.find((record) => record.user === user && record.active);
  }

  verify(token: string, now = new Date()): UserRecord | undefined {
    if (!token.startsWith('kb_')) return undefined;
    const hash = hashToken(token);
    const record = this.users.find((candidate) => sameHash(candidate.tokenSha256, hash));
    if (!record?.active || Date.parse(record.expires) <= now.getTime()) return undefined;
    return record;
  }

  static toActor(record: PublicUser, authenticated: boolean, client?: string, agent = false): Actor {
    return {
      user: record.user,
      name: record.name,
      email: record.email,
      role: record.role,
      projects: record.projects.includes('*') ? 'all' : new Set(record.projects),
      authenticated,
      expires: record.expires,
      client,
      agent,
    };
  }
}
