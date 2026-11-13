import { createHash, randomBytes } from 'node:crypto';
import { ADDRESS_LIMIT, accountLock, addressLimited, attemptedName, type Lock } from '../access/attempts.ts';
import type { SessionScope } from '../access/mysql-accounts.ts';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, PasswordBusyError, passwordProblem, temporaryPassword } from '../access/passwords.ts';
import type { Actor } from '../access/roles.ts';
import type { PublicUser } from '../access/users.ts';
import { now, requireRole, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import type { AccountPort } from './ports.ts';
import { withRequest } from './request-context.ts';
import { trackOperation } from './tracking.ts';

/**
 * Accounts with a password (ADR-023): signing in to the panel, the sessions it opens, and what the
 * owner and the administrator do with a password. Only with the accounts in the database; every
 * sign-in, good or bad, goes to the audit trail, and the attempts to the database, where the lock is
 * derived from. A password never reaches the audit trail, the database or a log: only its hash.
 */

/** How long a panel session lasts (U-D4): a working day, then the password again. */
export const SESSION_HOURS = 8;
const SESSION_PREFIX = 'kbp_';

/** SHA-256 of a session token: what the database keeps and looks up. */
export function sessionTokenHash(token: string): Buffer {
  return createHash('sha256').update(token, 'utf8').digest();
}

export interface SignInInput {
  user: string;
  password: string;
  /** Where the request came from: the lock counts addresses too. */
  address: string;
}

/** An open panel session: the token is shown to its owner once and only its hash is kept. */
export interface Session {
  token: string;
  vence: string;
  /** The password is temporary: the session only lets its owner change it. */
  debe_cambiar: boolean;
  usuario: PublicUser;
}

export interface PasswordChange {
  actual: string;
  nueva: string;
  address: string;
}

export interface AccountStatus {
  usuario: string;
  /** `ninguna`: never had one; `temporal`: set by an administrator, to change at the first sign-in. */
  contrasena: 'ninguna' | 'temporal' | 'propia';
  /** Failed sign-ins since the last success. */
  fallos: number;
  /** Absent when the account may sign in; `hasta: null` waits for an administrator. */
  bloqueo?: { hasta: string | null };
}

function accountsOf(ctx: ServiceContext): AccountPort {
  if (!ctx.deps.accounts) {
    throw new KbError('NOT_CONFIGURED', 'Las contraseñas existen solo con las cuentas en la base de datos ("auth.database" en la configuración)');
  }
  return ctx.deps.accounts;
}

/** A password check refused because too many run at once is the server's state, not the caller's mistake. */
async function checking<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    if (error instanceof PasswordBusyError) throw new KbError('BUSY', error.message);
    throw error;
  }
}

function invalidField(campo: string, mensaje: string): never {
  throw new KbError('INVALID_ARGUMENT', mensaje, { problemas: [{ campo, mensaje }] });
}

function lockError(lock: Lock, at: Date): KbError {
  if (!lock.until) {
    return new KbError('ACCOUNT_LOCKED', 'La cuenta quedó bloqueada por intentos fallidos: un administrador tiene que desbloquearla', {
      hasta: null,
      reintentar_en_segundos: null,
    });
  }
  const seconds = Math.ceil((lock.until.getTime() - at.getTime()) / 1000);
  return new KbError('ACCOUNT_LOCKED', `Demasiados intentos fallidos: espere ${Math.ceil(seconds / 60)} minuto(s) y vuelva a intentar`, {
    hasta: lock.until.toISOString(),
    reintentar_en_segundos: seconds,
  });
}

function activeUser(ctx: ServiceContext, user: string): PublicUser | undefined {
  return ctx.deps.users.list().find((record) => record.user === user && record.active);
}

/** Opens a session of `scope` for an active user: the token goes back once, its hash to the database. */
async function openSession(accounts: AccountPort, usuario: PublicUser, scope: SessionScope, address: string, at: Date): Promise<Session> {
  const token = `${SESSION_PREFIX}${randomBytes(32).toString('base64url')}`;
  const expires = new Date(at.getTime() + SESSION_HOURS * 3_600_000);
  await accounts.createSession({ user: usuario.user, tokenHash: sessionTokenHash(token), expires, address, scope }, at);
  return { token, vence: expires.toISOString(), debe_cambiar: scope === 'cambiar_contrasena', usuario };
}

/**
 * Signs in with user and password and opens a panel session. A name or an address that failed too often
 * is refused before any password is checked; every other failure answers the same, whether the account
 * exists, has no password or the password is wrong (S6). The audit line names the account only when it
 * exists: what was typed as a name may be a password.
 */
export async function signIn(ctx: ServiceContext, input: SignInInput): Promise<Session> {
  const accounts = accountsOf(ctx);
  const at = now(ctx);
  const client = 'panel';
  return withRequest({ client }, async (request) => {
    ctx.inflight.enter();
    try {
      await ctx.deps.users.refresh();
      const name = attemptedName(input.user);
      const known = activeUser(ctx, name);
      const audit = (result: 'ok' | 'error', code?: string) =>
        ctx.deps.audit.record(
          {
            user: known?.user ?? 'desconocido',
            role: known?.role ?? '',
            authenticated: result === 'ok',
            client,
            request_id: request.requestId,
            tool: 'iniciar_sesion',
            ids: known ? [`USR-${known.user}`] : [],
            result,
            ...(code ? { code } : {}),
            address: input.address,
            served: ctx.state.head,
          },
          at,
        );
      const refuse = async (error: KbError): Promise<never> => {
        await audit('error', error.code);
        throw error;
      };

      if (addressLimited(await accounts.failuresFrom(input.address, new Date(at.getTime() - ADDRESS_LIMIT.windowMs)))) {
        await refuse(
          new KbError('ACCOUNT_LOCKED', 'Demasiados intentos fallidos desde esta dirección: espere unos minutos y vuelva a intentar', {
            hasta: new Date(at.getTime() + ADDRESS_LIMIT.windowMs).toISOString(),
            reintentar_en_segundos: ADDRESS_LIMIT.windowMs / 1000,
          }),
        );
      }
      const lock = accountLock(await accounts.failuresOf(name), at);
      if (lock) await refuse(lockError(lock, at));

      const stored = input.password.length <= PASSWORD_MAX_LENGTH * 4 ? await accounts.password(name) : undefined;
      const matches = await checking(() => ctx.passwords.verify(input.password, stored));
      if (!matches || !stored || !known) {
        await accounts.recordAttempt({ user: input.user, address: input.address, channel: 'panel', factor: 'contrasena', success: false }, at);
        await refuse(new KbError('INVALID_CREDENTIALS', 'Usuario o contraseña incorrectos'));
      }
      await accounts.recordAttempt({ user: name, address: input.address, channel: 'panel', factor: 'contrasena', success: true }, at);
      if (ctx.passwords.needsRehash(stored!)) await accounts.rehashPassword(name, await checking(() => ctx.passwords.hash(input.password)));
      const session = await openSession(accounts, known!, stored!.mustChange ? 'cambiar_contrasena' : '', input.address, at);
      await audit('ok');
      return session;
    } finally {
      ctx.inflight.leave();
    }
  });
}

/** The user and scope of an open panel session; undefined for any other token or one that is closed. */
export async function panelSession(ctx: ServiceContext, token: string): Promise<{ usuario: PublicUser; scope: SessionScope; vence: string } | undefined> {
  if (!token.startsWith(SESSION_PREFIX) || !ctx.deps.accounts) return undefined;
  const session = await ctx.deps.accounts.session(sessionTokenHash(token), now(ctx));
  if (!session) return undefined;
  await ctx.deps.users.refresh();
  const usuario = activeUser(ctx, session.user);
  return usuario ? { usuario, scope: session.scope, vence: session.expires } : undefined;
}

/** Closes the session of `token`, the one the request came with. */
export function signOut(ctx: ServiceContext, actor: Actor, token: string) {
  return trackOperation(ctx, actor, 'cerrar_sesion', 'write', async () => {
    const closed = await accountsOf(ctx).revokeSession(sessionTokenHash(token), now(ctx));
    return { value: { cerrada: closed }, ids: [`USR-${actor.user}`] };
  });
}

/**
 * The owner changes its password, giving the current one (a session left open is not enough). The new one
 * follows the policy and is none of the last few. Every session of the owner closes, and a new one opens
 * for whoever made the change. A wrong current password counts as a failed sign-in.
 */
export function changePassword(ctx: ServiceContext, actor: Actor, change: PasswordChange) {
  return trackOperation(ctx, actor, 'cambiar_contrasena', 'write', async () => {
    const accounts = accountsOf(ctx);
    const at = now(ctx);
    const lock = accountLock(await accounts.failuresOf(actor.user), at);
    if (lock) throw lockError(lock, at);
    const problem = passwordProblem(change.nueva, actor.user, ctx.deps.config.auth.passwordMinLength ?? PASSWORD_MIN_LENGTH);
    if (problem) invalidField('nueva', `${problem[0]!.toUpperCase()}${problem.slice(1)}`);
    const stored = await accounts.password(actor.user);
    if (!(await checking(() => ctx.passwords.verify(change.actual, stored)))) {
      await accounts.recordAttempt({ user: actor.user, address: change.address, channel: 'cuenta', factor: 'contrasena', success: false }, at);
      throw new KbError('INVALID_CREDENTIALS', 'La contraseña actual no es correcta', {
        problemas: [{ campo: 'actual', mensaje: 'No es la contraseña actual.' }],
      });
    }
    for (const previous of [stored!, ...(await accounts.previousPasswords(actor.user))]) {
      if (await checking(() => ctx.passwords.verify(change.nueva, previous)))
        invalidField('nueva', 'La contraseña nueva no puede ser una de las últimas que usó');
    }
    await accounts.setPassword(actor.user, await checking(() => ctx.passwords.hash(change.nueva)), false, at);
    await accounts.recordAttempt({ user: actor.user, address: change.address, channel: 'cuenta', factor: 'contrasena', success: true }, at);
    await accounts.revokeSessions(actor.user, at);
    await ctx.deps.users.refresh();
    const usuario = activeUser(ctx, actor.user);
    if (!usuario) throw new KbError('NOT_FOUND', `No hay un usuario activo ${actor.user}`);
    return { value: await openSession(accounts, usuario, '', change.address, at), ids: [`USR-${actor.user}`] };
  });
}

/**
 * The administrator gives an active user a temporary password, shown once: its owner changes it at the
 * first sign-in. It replaces the one the user had, closes the user's sessions and opens the account if it
 * was locked: this is also how an account comes back when its owner forgot the password.
 */
export function setTemporaryPassword(ctx: ServiceContext, actor: Actor, user: string, address: string) {
  return trackOperation(ctx, actor, 'fijar_contrasena_temporal', 'write', async () => {
    requireRole(actor, 'admin');
    const accounts = accountsOf(ctx);
    const at = now(ctx);
    await ctx.deps.users.refresh();
    const usuario = activeUser(ctx, user);
    if (!usuario) throw new KbError('NOT_FOUND', `No hay un usuario activo ${user}`);
    const password = temporaryPassword();
    await accounts.setPassword(user, await checking(() => ctx.passwords.hash(password)), true, at);
    await accounts.revokeSessions(user, at);
    await accounts.unlock(user, address, at);
    return { value: { usuario, contrasena: password }, ids: [`USR-${user}`] };
  });
}

/** Whether the user has a password, how many failures it carries and whether it waits. Its owner or an administrator. */
export function accountStatus(ctx: ServiceContext, actor: Actor, user: string) {
  return trackOperation(ctx, actor, 'ver_cuenta', 'read', async () => {
    if (user !== actor.user) requireRole(actor, 'admin');
    const accounts = accountsOf(ctx);
    await ctx.deps.users.refresh();
    if (!activeUser(ctx, user)) throw new KbError('NOT_FOUND', `No hay un usuario activo ${user}`);
    const stored = await accounts.password(user);
    const failures = await accounts.failuresOf(user);
    const lock = accountLock(failures, now(ctx));
    const status: AccountStatus = {
      usuario: user,
      contrasena: !stored ? 'ninguna' : stored.mustChange ? 'temporal' : 'propia',
      fallos: failures.length,
      ...(lock ? { bloqueo: { hasta: lock.until?.toISOString() ?? null } } : {}),
    };
    return { value: status };
  });
}

/** The administrator opens an account locked by failed sign-ins: the count starts again. */
export function unlockUser(ctx: ServiceContext, actor: Actor, user: string, address: string) {
  return trackOperation(ctx, actor, 'desbloquear_usuario', 'write', async () => {
    requireRole(actor, 'admin');
    const accounts = accountsOf(ctx);
    await ctx.deps.users.refresh();
    if (!activeUser(ctx, user)) throw new KbError('NOT_FOUND', `No hay un usuario activo ${user}`);
    await accounts.unlock(user, address, now(ctx));
    return { value: { usuario: user, desbloqueado: true }, ids: [`USR-${user}`] };
  });
}
