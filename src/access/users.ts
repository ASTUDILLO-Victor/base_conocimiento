import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import * as z from 'zod/v4';
import { USER_NAME } from '../knowledge/ids.ts';
import { isRole, type Actor, type Role } from './roles.ts';

/** How a person is tied to the company (SC-2026-049): who is not on its staff works until a day. */
export const ENGAGEMENTS = ['interno', 'proveedor', 'temporal'] as const;
export type Engagement = (typeof ENGAGEMENTS)[number];

/**
 * What the administrator knows about a person beyond the account (SC-2026-049): the position, the area, a phone to
 * hand the access over, who answers for that access, the tie with the company and, for someone not on its staff, the
 * last day it works (`fin_acceso`, `AAAA-MM-DD`): its token never expires after that day. The phone, the position and
 * the area are personal data that only an administrator sees.
 */
export interface PersonData {
  cargo?: string;
  area?: string;
  telefono?: string;
  responsable?: string;
  vinculo?: Engagement;
  fin_acceso?: string;
}

/** The fields of `PersonData`, in the order the panel shows them. */
export const PERSON_FIELDS = ['cargo', 'area', 'telefono', 'responsable', 'vinculo', 'fin_acceso'] as const;

/** What only an administrator sees of a person (SC-2026-049). */
export const ADMIN_ONLY_PERSON_FIELDS = ['telefono', 'cargo', 'area'] as const;

const DAY_TEXT = /^\d{4}-\d{2}-\d{2}$/;

/** Whether `day` is a calendar date that exists, `AAAA-MM-DD` (`2026-02-30` and `2099-13-45` are not). */
export function isCalendarDay(day: string): boolean {
  if (!DAY_TEXT.test(day)) return false;
  const time = Date.parse(`${day}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(day);
}

/** The last instant of `day` (`AAAA-MM-DD`) on the server's clock: a person who works until the 26th has all that day. */
export function endOfDay(day: string): Date {
  return new Date(`${day}T23:59:59.000`);
}

/**
 * The last instant the person may get in (SC-2026-049): the end of its last day of work; the beginning of time when that
 * day is not a date (written by hand), so a broken value cuts the access rather than lifting the limit. Undefined
 * without a last day.
 */
function lastInstant(data: PersonData | undefined): Date | undefined {
  if (data?.fin_acceso === undefined) return undefined;
  return isCalendarDay(data.fin_acceso) ? endOfDay(data.fin_acceso) : new Date(0);
}

/**
 * Whether the last day the person works is over (SC-2026-049): from then on no token, password, panel session nor OAuth
 * access of it works, whatever their own expiry says.
 */
export function accessEnded(data: PersonData | undefined, at: Date): boolean {
  const last = lastInstant(data);
  return last !== undefined && last.getTime() < at.getTime();
}

/**
 * The expiry a token may have: `wanted`, or the end of the last day the person works when that comes first
 * (SC-2026-049). Creating, renewing and changing the expiry all go through here, the CLI included.
 */
export function cappedExpiry(wanted: Date, data: PersonData | undefined): Date {
  const last = lastInstant(data);
  return last === undefined || last.getTime() >= wanted.getTime() ? wanted : last;
}

/**
 * What a person who is not an administrator receives of what is known about itself (SC-2026-049): who answers for its
 * access, the tie and the last day. A list of what may go, never of what may not: a key written by hand stays home.
 */
export function personDataForOwner<T extends { datos?: PersonData }>(record: T): T {
  if (!record.datos) return record;
  const { datos, ...rest } = record;
  const kept = compactPersonData({
    ...(datos.responsable ? { responsable: datos.responsable } : {}),
    ...(datos.vinculo ? { vinculo: datos.vinculo } : {}),
    ...(datos.fin_acceso ? { fin_acceso: datos.fin_acceso } : {}),
  });
  return (kept ? { ...rest, datos: kept } : rest) as T;
}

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
  /**
   * A service account (ADR-023): a script or a pipeline, never a person. It enters only with its token,
   * has no password, second factor nor OAuth, and keeps its token when the personal ones are cut. Absent
   * for a person.
   */
  service?: true;
  /** What the administrator knows about the person (SC-2026-049); absent while nothing is known. */
  datos?: PersonData;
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
  /** A service account instead of a person; only with the accounts in the database. */
  service?: boolean;
  /** What is known about the person (SC-2026-049); a service account has none. */
  datos?: PersonData;
}

/**
 * Fields an administrator may change on an active user; `expires` is an ISO 8601 date or date-time. `datos` replaces
 * what is known about the person, whole: the service merges a partial change before it gets here.
 */
export interface UserPatch {
  name?: string;
  email?: string;
  role?: Role;
  projects?: string[];
  expires?: string;
  datos?: PersonData;
}

/** The person's data without the empty fields; undefined when nothing is left. */
export function compactPersonData(data: PersonData | undefined): PersonData | undefined {
  if (!data) return undefined;
  const kept = Object.fromEntries(PERSON_FIELDS.filter((field) => data[field] !== undefined && data[field] !== '').map((field) => [field, data[field]]));
  return Object.keys(kept).length ? (kept as PersonData) : undefined;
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
  service: z.literal(true).optional(),
  // What is known about the person (SC-2026-049). A broken value keeps the record aside, as a broken expiry does: the
  // last day of work limits the access, and dropping it would lift the limit.
  datos: z
    .looseObject({
      cargo: z.string().optional(),
      area: z.string().optional(),
      telefono: z.string().optional(),
      responsable: z.string().optional(),
      vinculo: z.enum(ENGAGEMENTS).optional(),
      fin_acceso: z.string().refine(isCalendarDay).optional(),
    })
    .optional(),
});

/** The records the store can trust, and the rest as they came. */
export function readRecords(items: readonly unknown[]): { users: UserRecord[]; unreadable: unknown[] } {
  const users: UserRecord[] = [];
  const unreadable: unknown[] = [];
  for (const item of items) {
    const parsed = recordSchema.safeParse(item);
    if (parsed.success) users.push(parsed.data as UserRecord);
    else unreadable.push(item);
  }
  return { users, unreadable };
}

function userOf(item: unknown): string | undefined {
  return typeof item === 'object' && item !== null && typeof (item as { user?: unknown }).user === 'string' ? (item as { user: string }).user : undefined;
}

/**
 * Where the users live: `usuarios.json` in the configuration folder, or the accounts database
 * (ADR-023). The store keeps them in memory and checks every token there; a backend only reads and
 * writes them.
 */
export interface UserBackend {
  /** For messages: the file, or the database and its server. */
  readonly where: string;
  /** Whether the users may have changed since the last `read`: the CLI writes them while the server runs. */
  changed(): Promise<boolean>;
  /** Every record as stored, readable or not. One that cannot be read at all is an error that names it, never an empty list. */
  read(): Promise<unknown[]>;
  /**
   * Stores `record`: new, replacing a revoked user of the same name, or changed. `all` is every record
   * the store holds, readable or not, for a backend that writes them together.
   */
  save(record: UserRecord, all: readonly unknown[]): Promise<void>;
  close(): Promise<void>;
}

/** `usuarios.json`: written whole, atomically, and only for the account that runs the server (0o600). */
export class FileUserBackend implements UserBackend {
  readonly where: string;
  private stamp = '';

  constructor(configDir: string) {
    this.where = path.join(configDir, 'usuarios.json');
  }

  async changed(): Promise<boolean> {
    return (await this.fileStamp()) !== this.stamp;
  }

  /** A file that does not exist yet has no users; one that changed into something unreadable is read again only when it changes. */
  async read(): Promise<unknown[]> {
    this.stamp = await this.fileStamp();
    let data: unknown;
    try {
      data = JSON.parse(await readFile(this.where, 'utf8'));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
      throw new UserStoreError(`${this.where} no se puede leer: ${(error as Error).message}`);
    }
    if (!Array.isArray(data)) throw new UserStoreError(`${this.where} no se puede leer: debe ser una lista de usuarios`);
    return data;
  }

  async save(_record: UserRecord, all: readonly unknown[]): Promise<void> {
    await mkdir(path.dirname(this.where), { recursive: true });
    const temporary = `${this.where}.${randomBytes(4).toString('hex')}.tmp`;
    await writeFile(temporary, JSON.stringify(all, null, 2), { encoding: 'utf8', mode: 0o600 });
    await rename(temporary, this.where);
    this.stamp = await this.fileStamp();
  }

  async close(): Promise<void> {}

  private async fileStamp(): Promise<string> {
    try {
      const { mtimeMs, size } = await stat(this.where);
      return `${mtimeMs}:${size}`;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      return 'missing';
    }
  }
}

/** Users and token hashes live outside the vault: in the server configuration folder, or in the accounts database. */
export class UserStore {
  private readonly backend: UserBackend;
  private users: UserRecord[] = [];
  /** Records the backend holds that the store cannot trust; written back untouched, so nothing is lost. */
  private unreadable: unknown[] = [];
  private problem: string | undefined;
  private checking: Promise<void> | undefined;

  /** A configuration folder (its `usuarios.json`) or a backend. */
  constructor(where: string | UserBackend) {
    this.backend = typeof where === 'string' ? new FileUserBackend(where) : where;
  }

  /** Reads the users; a backend it cannot read is an error that names it, never an empty list of users. */
  async load(): Promise<void> {
    const { users, unreadable } = readRecords(await this.backend.read());
    this.users = users;
    this.unreadable = unreadable;
  }

  /**
   * Reloads when the users changed (`force`: always): the administrator creates and revokes users with
   * the CLI while the server runs, and a revoked token must stop working at once, not at the next
   * restart. A backend that cannot be read keeps the users known so far. Requests that arrive while a
   * check is under way wait for that one: a slow database is asked once, not once per request.
   */
  async refresh(force = false): Promise<void> {
    if (force) return this.reload();
    this.checking ??= (async () => {
      if (await this.backend.changed()) await this.reload();
    })().finally(() => {
      this.checking = undefined;
    });
    return this.checking;
  }

  private async reload(): Promise<void> {
    try {
      await this.load();
      this.problem = undefined;
    } catch (error) {
      this.problem = (error as Error).message;
    }
  }

  /** The users cannot be read as they are now; the ones loaded before it broke keep working. */
  problems(): string[] {
    return this.problem ? [this.problem] : [];
  }

  /** Records kept aside because the store cannot trust them, and active users no project lets in; the administrator fixes them by hand. */
  warnings(): string[] {
    const warnings: string[] = [];
    const where = this.backend.where;
    if (this.unreadable.length) warnings.push(`${where}: ${this.unreadable.length} registro(s) ilegible(s), conservados sin cargar`);
    const lockedOut = this.users.filter((record) => record.active && record.projects.length === 0);
    if (lockedOut.length) {
      warnings.push(
        `${where}: ${lockedOut.length} usuario(s) activo(s) sin proyectos, que no acceden a ninguno: ${lockedOut.map((record) => record.user).join(', ')}`,
      );
    }
    return warnings;
  }

  /** Stores the changed record; if that fails, the users are read again, so memory never holds what was not saved. */
  private async save(record: UserRecord): Promise<void> {
    try {
      await this.backend.save(record, [...this.users, ...this.unreadable]);
    } catch (error) {
      await this.refresh(true);
      throw error;
    }
  }

  /** The active record, after reading the users again: another process (the CLI, the server) may have changed them. */
  private async activeForWrite(user: string): Promise<UserRecord | undefined> {
    await this.refresh(true);
    return this.users.find((candidate) => candidate.user === user && candidate.active);
  }

  /** Closes the connection to the database, if there is one: a command ends only when nothing is left open. */
  async close(): Promise<void> {
    await this.backend.close();
  }

  /** Returns the plaintext token once; only its hash is stored. */
  async create(input: NewUser, now = new Date()): Promise<string> {
    if (!USER_NAME.test(input.user)) throw new UserStoreError('usuario inválido: use minúsculas, números, punto, guion o guion bajo');
    if (RESERVED_USER_NAMES.has(input.user)) throw new UserStoreError(`el nombre ${input.user} está reservado por el sistema`);
    if (!isRole(input.role)) throw new UserStoreError(`rol inválido: ${String(input.role)}`);
    if (await this.activeForWrite(input.user)) throw new UserStoreError(`el usuario ${input.user} ya existe y está activo`);
    if (this.unreadable.some((item) => userOf(item) === input.user)) {
      throw new UserStoreError(`el usuario ${input.user} figura en un registro ilegible de ${this.backend.where}: corríjalo a mano`);
    }
    const { token, tokenSha256 } = newToken();
    const datos = input.service ? undefined : compactPersonData(input.datos);
    const expires = cappedExpiry(new Date(now.getTime() + input.validDays * 86_400_000), datos);
    const record: UserRecord = {
      user: input.user,
      name: input.name,
      email: input.email,
      role: input.role,
      projects: input.projects,
      tokenSha256,
      created: now.toISOString(),
      expires: expires.toISOString(),
      active: true,
      ...(input.service ? { service: true as const } : {}),
      ...(datos ? { datos } : {}),
    };
    this.users = this.users.filter((candidate) => candidate.user !== input.user);
    this.users.push(record);
    await this.save(record);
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
    if (patch.datos !== undefined && !record.service) {
      const datos = compactPersonData(patch.datos);
      if (datos) record.datos = datos;
      else delete record.datos;
    }
    if (patch.expires !== undefined) record.expires = new Date(patch.expires).toISOString();
    // The last day the person works bounds the token, whatever changed (SC-2026-049).
    record.expires = cappedExpiry(new Date(record.expires), record.datos).toISOString();
    await this.save(record);
    return toPublic(record);
  }

  /** Replaces the token of an active user: the old one stops working at once. Returns the new token once. */
  async renew(user: string, validDays: number, now = new Date()): Promise<string> {
    const record = await this.activeForWrite(user);
    if (!record) throw new UserStoreError(`no hay un usuario activo ${user}`);
    const { token, tokenSha256 } = newToken();
    record.tokenSha256 = tokenSha256;
    record.expires = cappedExpiry(new Date(now.getTime() + validDays * 86_400_000), record.datos).toISOString();
    await this.save(record);
    return token;
  }

  async revoke(user: string): Promise<boolean> {
    const record = await this.activeForWrite(user);
    if (!record) return false;
    record.active = false;
    // The phone was there to hand the access over (SC-2026-049): with the access gone, it goes too.
    if (record.datos?.telefono) {
      const { telefono: _gone, ...rest } = record.datos;
      const datos = compactPersonData(rest);
      if (datos) record.datos = datos;
      else delete record.datos;
    }
    await this.save(record);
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
    // Its last day of work bounds every token already issued too, also one changed by hand in the store (SC-2026-049).
    if (accessEnded(record.datos, now)) return undefined;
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
      ...(record.service ? { service: true } : {}),
    };
  }
}
