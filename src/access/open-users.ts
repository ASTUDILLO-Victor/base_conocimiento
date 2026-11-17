import { access, rename } from 'node:fs/promises';
import path from 'node:path';
import type { DatabaseConfig, KbConfig } from '../config.ts';
import { DATABASE_PASSWORD_VARIABLE, type Database, openDatabase } from './db.ts';
import { MysqlAccounts } from './mysql-accounts.ts';
import { MysqlOAuth } from './mysql-oauth.ts';
import { MysqlUserBackend } from './mysql-users.ts';
import { checkSchema } from './schema.ts';
import { FileUserBackend, readRecords, type UserRecord, UserStore, UserStoreError } from './users.ts';

async function exists(file: string): Promise<boolean> {
  return access(file).then(
    () => true,
    () => false,
  );
}

/** The database the configuration names, checked: the tables and the version this server needs (ADR-023). */
async function openChecked(database: DatabaseConfig, env: NodeJS.ProcessEnv): Promise<Database> {
  const db = openDatabase(database, env[DATABASE_PASSWORD_VARIABLE]);
  try {
    await checkSchema(db);
    return db;
  } catch (error) {
    await db.close();
    throw error;
  }
}

/**
 * The users of this server: in the accounts database when the configuration names one (ADR-023), in
 * `usuarios.json` otherwise. A database together with a `usuarios.json` not yet migrated stops the
 * start: the users would be read from an empty database and nobody could get in.
 */
export async function openUserStore(config: KbConfig, env: NodeJS.ProcessEnv = process.env): Promise<UserStore> {
  const database = config.auth.database;
  if (!database) {
    const users = new UserStore(config.configDir);
    await users.load();
    return users;
  }
  const pending = new FileUserBackend(config.configDir).where;
  if (await exists(pending)) {
    throw new UserStoreError(`${pending} todavía tiene los usuarios y "auth.database" dice que viven en la base: páselos con "kb usuarios migrar"`);
  }
  const db = await openChecked(database, env);
  const users = new UserStore(new MysqlUserBackend(db));
  try {
    await users.load();
  } catch (error) {
    await users.close();
    throw error;
  }
  ACCOUNTS.set(users, { accounts: new MysqlAccounts(db), oauth: new MysqlOAuth(db) });
  return users;
}

/** The passwords, panel sessions and OAuth of each store opened on the database, over its same connection. */
const ACCOUNTS = new WeakMap<UserStore, { accounts: MysqlAccounts; oauth: MysqlOAuth }>();

/** The passwords and panel sessions next to the users of `users`; none when they live in `usuarios.json`. */
export function accountsOf(users: UserStore): MysqlAccounts | undefined {
  return ACCOUNTS.get(users)?.accounts;
}

/** The OAuth clients and tokens next to the users of `users`; none when they live in `usuarios.json`. */
export function oauthOf(users: UserStore): MysqlOAuth | undefined {
  return ACCOUNTS.get(users)?.oauth;
}

/**
 * The users of the accounts database as `usuarios.json` holds them, with the hash of each one's token:
 * what a backup carries so that access can come back if the database is lost. `kb usuarios migrar`
 * reads it back.
 */
export async function exportUsers(database: DatabaseConfig, env: NodeJS.ProcessEnv = process.env): Promise<unknown[]> {
  const db = await openChecked(database, env);
  try {
    return await new MysqlUserBackend(db, 0).read();
  } finally {
    await db.close();
  }
}

export interface MigrationResult {
  /** Users written to the database. */
  migrated: string[];
  /** Users the database already had, the same: a migration cut halfway is run again. */
  unchanged: string[];
  /** Where `usuarios.json` was left, renamed, so that the server no longer reads it. */
  renamedTo: string;
}

/** Two records say the same, whatever order the projects came in and however the dates were written. */
function same(a: UserRecord, b: UserRecord): boolean {
  const comparable = (record: UserRecord) =>
    JSON.stringify([
      record.user,
      record.name,
      record.email,
      record.role,
      [...record.projects].sort(),
      record.tokenSha256,
      new Date(record.created).toISOString(),
      new Date(record.expires).toISOString(),
      record.active,
    ]);
  return comparable(a) === comparable(b);
}

/** `usuarios.json.migrado-AAAAMMDD`, or with `-2`, `-3`… if one from that day is already there. */
async function migratedName(file: string, now: Date): Promise<string> {
  const base = `${file}.migrado-${now.toISOString().slice(0, 10).replaceAll('-', '')}`;
  for (let attempt = 1; ; attempt++) {
    const candidate = attempt === 1 ? base : `${base}-${attempt}`;
    if (!(await exists(candidate))) return candidate;
  }
}

/**
 * Moves the users of `usuarios.json`, with their tokens, to the accounts database in one transaction,
 * and renames the file: the tokens the team already has keep working. It writes nothing if the file
 * has records it cannot read, two users with the same email, or a user the database has with other
 * data. Run again, it writes only what is missing.
 */
export async function migrateUsers(config: KbConfig, env: NodeJS.ProcessEnv = process.env, now = new Date()): Promise<MigrationResult> {
  const database = config.auth.database;
  if (!database) throw new UserStoreError('falta "auth.database" en kb.config.json: indique primero en qué base viven las cuentas');
  const source = new FileUserBackend(config.configDir);
  if (!(await exists(source.where))) throw new UserStoreError(`no hay ${source.where} que migrar; si ya se migró, quedó como usuarios.json.migrado-AAAAMMDD`);
  const { users, unreadable } = readRecords(await source.read());
  if (unreadable.length) throw new UserStoreError(`${source.where} tiene ${unreadable.length} registro(s) ilegible(s): corríjalos a mano antes de migrar`);
  const byEmail = new Map<string, string[]>();
  for (const { user, email } of users) byEmail.set(email.toLowerCase(), [...(byEmail.get(email.toLowerCase()) ?? []), user]);
  const repeated = [...byEmail.values()].filter((names) => names.length > 1).map((names) => names.join(' y '));
  if (repeated.length) throw new UserStoreError(`en la base cada correo es de un solo usuario, y comparten correo: ${repeated.join('; ')}`);

  const db = await openChecked(database, env);
  try {
    const target = new MysqlUserBackend(db, 0);
    const stored = readRecords(await target.read());
    const migrated: UserRecord[] = [];
    const unchanged: string[] = [];
    const conflicts: string[] = [];
    for (const record of users) {
      const there = stored.users.find((candidate) => candidate.user === record.user);
      if (!there) {
        if (stored.unreadable.some((item) => (item as { user?: unknown }).user === record.user)) conflicts.push(record.user);
        else migrated.push(record);
      } else if (same(there, record)) unchanged.push(record.user);
      else conflicts.push(record.user);
    }
    if (conflicts.length) throw new UserStoreError(`la base ya tiene a ${conflicts.join(', ')} con otros datos: no se migró nada`);
    await target.saveAll(migrated);
    const renamedTo = await migratedName(source.where, now);
    await rename(source.where, renamedTo);
    return { migrated: migrated.map((record) => record.user), unchanged, renamedTo: path.basename(renamedTo) };
  } finally {
    await db.close();
  }
}
