import { createHash, randomBytes, randomInt } from 'node:crypto';
import { ADDRESS_LIMIT, type AttemptChannel, accountLock, addressLimited, attemptedName, type Lock, strongestLock } from '../access/attempts.ts';
import { isLoopback, panelOnNetwork } from '../access/networks.ts';
import type { SessionScope, StoredFactor, StoredPassword } from '../access/mysql-accounts.ts';
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, PasswordBusyError, type PasswordHash, passwordProblem, temporaryPassword } from '../access/passwords.ts';
import { QR_QUIET_ZONE, qrModules, qrPath } from '../access/qr.ts';
import { type Actor, hasRole, secondFactorRequired } from '../access/roles.ts';
import { base32Encode, matchingStep, otpauthUri, TOTP } from '../access/totp.ts';
import { accessEnded, personDataForOwner, type PublicUser } from '../access/users.ts';
import { now, requireRole, type ServiceContext } from './context.ts';
import { KbError } from './errors.ts';
import type { AccountPort } from './ports.ts';
import { withRequest } from './request-context.ts';
import { CONFIRMATION_MINUTES, requireConfirmation, requireManageable } from './high-risk.ts';
import { addSecurityNotice } from './security-notices.ts';
import { trackOperation } from './tracking.ts';
import { secretsOf } from './secret-box.ts';

/**
 * Accounts with a password (ADR-023): signing in to the panel, the sessions it opens, and what the
 * owner and the administrator do with a password. Only with the accounts in the database; every
 * sign-in, good or bad, goes to the audit trail, and the attempts to the database, where the lock is
 * derived from. A password never reaches the audit trail, the database or a log: only its hash. The
 * second factor (TOTP) is required from reviewers up: its secret is sealed with the server's key
 * (`clave.key`), never stored in clear, and its backup codes are kept as MACs.
 */

/** How long a panel session lasts at most (U-D4): a working day, then the password again. */
export const SESSION_HOURS = 8;
/** How long a panel session lasts without use (SC-2026-016): each use moves it, never past `SESSION_HOURS`. */
export const SESSION_IDLE_MINUTES = 30;
/** A request counts as use when the person clicked or typed in the panel this recently: a page that asks again on its own does not. */
export const ACTIVE_SECONDS = 60;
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
  /** The code of the authenticator app, or a backup code, when the account has a second factor. */
  code?: string;
}

/** An open panel session: the token is shown to its owner once and only its hash is kept. */
export interface Session {
  token: string;
  vence: string;
  /** The password is temporary: the session only lets its owner change it. */
  debe_cambiar: boolean;
  /** The role requires a second factor the owner has not set up: the session only lets it set it up. */
  configurar_segundo_factor: boolean;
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
  /**
   * Absent when the account may sign in from everywhere; `hasta: null` waits for an administrator. It is the strongest
   * of the locks by address (SC-2026-016): from any other `direccion` the account goes on.
   */
  bloqueo?: { hasta: string | null; direccion: string };
  /** `pendiente`: started and not confirmed with a code yet; it does not count until then. */
  segundo_factor: 'ninguno' | 'pendiente' | 'activo';
  /** Its role requires one: without it, signing in only lets it set one up. */
  segundo_factor_obligatorio: boolean;
  /** Backup codes not used yet, with an active factor. */
  codigos_respaldo?: number;
}

/** What setting up a second factor shows its owner once: the key to type in the app, and the same as a link and a QR. */
export interface SecondFactorSetup {
  clave: string;
  enlace: string;
  emisor: string;
  cuenta: string;
  /** The link as a QR code: SVG path data of the dark modules on a square of `lado` modules, quiet zone included. */
  qr: { lado: number; trazo: string };
}

/** A link to set a new password, as the administrator hands it over (ADR-023). */
export interface IssuedReset {
  usuario: string;
  /** Shown once: whoever has it sets the password, so it goes by a private channel. */
  enlace: string;
  vence: string;
  /** Using it also removes the second factor. */
  reinicia_segundo_factor: boolean;
}

export interface ResetInput {
  /** The code of the link. */
  code: string;
  password: string;
  address: string;
}

/** Where the link to set a new password points, on the server's public address. */
export const RESET_PATH = '/cuenta/restablecer';
/** How long that link works: a day to hand it over and use it. */
export const RESET_HOURS = 24;
const REUSED_PASSWORD = 'La contraseña nueva no puede ser una de las últimas que usó';
const INVALID_LINK = 'El enlace no es válido, venció o ya se usó: pida otro al administrador';

function resetCodeHash(code: string): Buffer {
  return createHash('sha256').update(code, 'utf8').digest();
}

/**
 * The server's public address, where the links point (`publicUrl`, set from Sistema → Servidor since SC-2026-024):
 * without it there is no link to hand over.
 */
export function linkBase(ctx: ServiceContext): string {
  const base = ctx.deps.config.publicUrl;
  if (!base) {
    throw new KbError(
      'NO_PUBLIC_URL',
      'Falta "publicUrl" en kb.config.json: la dirección con que el equipo entra al servidor, como https://kb-murano.viamatica.com:8787, de donde sale el enlace; se fija en Sistema → Servidor',
    );
  }
  return base;
}

/**
 * A link for `user` to set its password: once and for a day, only its hash kept, and a new one cancels those not used
 * (SC-2026-016). The same for a forgotten password and for the first sign-in of a new person (SC-2026-026).
 */
export async function createPasswordLink(
  ctx: ServiceContext,
  input: { user: string; issuedBy: string; withSecondFactor: boolean; at: Date },
): Promise<{ enlace: string; vence: string }> {
  const base = linkBase(ctx);
  const code = randomBytes(32).toString('base64url');
  const expires = new Date(input.at.getTime() + RESET_HOURS * 3_600_000);
  await accountsOf(ctx).createReset(
    { user: input.user, hash: resetCodeHash(code), issuedBy: input.issuedBy, withSecondFactor: input.withSecondFactor, expires },
    input.at,
  );
  return { enlace: `${base}${RESET_PATH}?codigo=${code}`, vence: expires.toISOString() };
}

/** Backup codes issued for a second factor: shown once, kept only as MACs. */
export const BACKUP_CODES = 10;
const BACKUP_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';

/** What the sealed secret of a user is bound to: moved to another user, it does not open. */
function sealContext(user: string): string {
  return `usuario:${user}`;
}

function newBackupCode(): string {
  let code = '';
  for (let index = 0; index < 8; index++) code += BACKUP_ALPHABET[randomInt(BACKUP_ALPHABET.length)];
  return `${code.slice(0, 4)}-${code.slice(4)}`;
}

/** A backup code as typed (any case, with or without the hyphen or spaces) in the form it was issued. */
function backupCodeOf(typed: string): string | undefined {
  const clean = typed.toLowerCase().replace(/[^a-z0-9]/g, '');
  return clean.length === 8 ? `${clean.slice(0, 4)}-${clean.slice(4)}` : undefined;
}

/** The key in groups of four, as it is easier to type in the app. */
function grouped(key: string): string {
  return key.replace(/(.{4})(?=.)/g, '$1 ');
}

export function accountsOf(ctx: ServiceContext): AccountPort {
  if (!ctx.deps.accounts) {
    throw new KbError('NOT_CONFIGURED', 'Las contraseñas existen solo con las cuentas en la base de datos ("auth.database" en la configuración)');
  }
  return ctx.deps.accounts;
}

/** How many days the sign-in attempts and the sessions that ended are kept when `auth.retentionDays` is absent (SC-2026-041). */
export const RETENTION_DAYS = 90;
/** How many days a link to set a password is kept once it was used or expired. */
export const RESET_KEPT_DAYS = 30;
const DAY_MS = 86_400_000;

/**
 * What the attempts of a name that is no account keep of it (SC-2026-041): an HMAC under the server's key, never the
 * text typed, which may be a password written in the wrong field. The lock by name counts it the same: the same text
 * gives the same mark. `#` and 63 hexadecimal digits, the 64 characters of the column.
 */
export async function attemptMark(ctx: ServiceContext, name: string): Promise<string> {
  return `#${(await secretsOf(ctx)).mac(`intento:${name}`).toString('hex').slice(0, 63)}`;
}

/**
 * Once a day (SC-2026-041): the sign-in attempts and the sessions and OAuth tokens that ended more than
 * `auth.retentionDays` ago, and the links to set a password used or expired more than 30 days ago, go. The audit trail of
 * the server is never purged. Nothing without the accounts in the database. Returns how many of each went.
 */
export async function purgeAccounts(ctx: ServiceContext) {
  const accounts = ctx.deps.accounts;
  if (!accounts) return undefined;
  const at = now(ctx);
  const before = (days: number) => new Date(at.getTime() - days * DAY_MS);
  const retention = ctx.deps.config.auth.retentionDays ?? RETENTION_DAYS;
  const purged = await accounts.purge({ attempts: before(retention), tokens: before(retention), resets: before(RESET_KEPT_DAYS) });
  await withRequest({ client: 'scheduler' }, (request) =>
    ctx.deps.audit.record(
      {
        user: 'servidor',
        role: 'admin',
        authenticated: true,
        client: request.client,
        request_id: request.requestId,
        tool: 'purgar_cuentas',
        ids: [],
        result: 'ok',
        counts: { ...purged, dias: retention },
      },
      at,
    ),
  );
  return purged;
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

function fieldError(campo: string, mensaje: string): KbError {
  return new KbError('INVALID_ARGUMENT', mensaje, { problemas: [{ campo, mensaje }] });
}

function invalidField(campo: string, mensaje: string): never {
  throw fieldError(campo, mensaje);
}

/** What the password policy finds in `password` for `user`, as a sentence; undefined when it passes. */
function policyProblem(ctx: ServiceContext, password: string, user: string): string | undefined {
  const problem = passwordProblem(password, user, ctx.deps.config.auth.passwordMinLength ?? PASSWORD_MIN_LENGTH);
  return problem ? `${problem[0]!.toUpperCase()}${problem.slice(1)}` : undefined;
}

/** Whether `password` is the current password of `user` or one of the last few. */
async function usedBefore(ctx: ServiceContext, accounts: AccountPort, user: string, password: string, current?: PasswordHash): Promise<boolean> {
  for (const previous of [...(current ? [current] : []), ...(await accounts.previousPasswords(user))]) {
    if (await checking(() => ctx.passwords.verify(password, previous))) return true;
  }
  return false;
}

function lockError(lock: Lock, at: Date): KbError {
  if (!lock.until) {
    return new KbError('ACCOUNT_LOCKED', 'La cuenta quedó bloqueada desde esta dirección por intentos fallidos: un administrador tiene que desbloquearla', {
      hasta: null,
      reintentar_en_segundos: null,
    });
  }
  const seconds = Math.ceil((lock.until.getTime() - at.getTime()) / 1000);
  return new KbError('ACCOUNT_LOCKED', `Demasiados intentos fallidos desde esta dirección: espere ${Math.ceil(seconds / 60)} minuto(s) y vuelva a intentar`, {
    hasta: lock.until.toISOString(),
    reintentar_en_segundos: seconds,
  });
}

/**
 * The person, while its account is active and its last day of work (SC-2026-049) is not over: every way in goes through
 * here (the password, the panel session of every request, OAuth and its renewals), so that day cuts them all.
 */
export function activeUser(ctx: ServiceContext, user: string): PublicUser | undefined {
  return ctx.deps.users.list().find((record) => record.user === user && record.active && !accessEnded(record.datos, now(ctx)));
}

/**
 * Whether `code` proves the second factor of `user`: the code of the app (never one already used) or an
 * unused backup code, which is spent.
 */
async function secondFactorMatches(ctx: ServiceContext, accounts: AccountPort, user: string, factor: StoredFactor, code: string, at: Date): Promise<boolean> {
  const box = await secretsOf(ctx);
  const step = matchingStep(box.open(factor.sealed, sealContext(user)), code, at, factor.lastStep);
  if (step !== undefined) return accounts.useStep(user, step);
  const backup = backupCodeOf(code);
  return backup !== undefined && accounts.useBackupCode(user, box.mac(backup), at);
}

/**
 * With the panel on the network (SC-2026-017), a role that needs a second factor and has none active gets no session
 * from another machine, not even one to change a temporary password: whoever had just the password would set up an
 * app of its own for that account. It sets the factor up first on the server itself.
 */
async function enrollmentProblem(ctx: ServiceContext, accounts: AccountPort, usuario: PublicUser, address: string): Promise<KbError | undefined> {
  if (!panelOnNetwork(ctx.deps.config.admin) || isLoopback(address) || !secondFactorRequired(usuario.role)) return undefined;
  if ((await accounts.secondFactor(usuario.user))?.confirmed) return undefined;
  return new KbError(
    'SECOND_FACTOR_ON_SERVER',
    'Su rol exige el segundo factor y el panel está en la red: actívelo primero desde el propio servidor, o pida ayuda al administrador',
  );
}

/** The scope of a new session: a temporary password first, then the second factor the role requires. */
async function scopeFor(accounts: AccountPort, usuario: PublicUser, mustChange: boolean): Promise<SessionScope> {
  if (mustChange) return 'cambiar_contrasena';
  if (secondFactorRequired(usuario.role) && !(await accounts.secondFactor(usuario.user))?.confirmed) return 'configurar_segundo_factor';
  return '';
}

/** An address that failed too often lately, with whatever names or links, waits before anything is checked. */
async function addressLockError(accounts: AccountPort, address: string, at: Date): Promise<KbError | undefined> {
  if (!addressLimited(await accounts.failuresFrom(address, new Date(at.getTime() - ADDRESS_LIMIT.windowMs)))) return undefined;
  return new KbError('ACCOUNT_LOCKED', 'Demasiados intentos fallidos desde esta dirección: espere unos minutos y vuelva a intentar', {
    hasta: new Date(at.getTime() + ADDRESS_LIMIT.windowMs).toISOString(),
    reintentar_en_segundos: ADDRESS_LIMIT.windowMs / 1000,
  });
}

/**
 * The audit line of an attempt made without a session (signing in, using a link), and the refusal that
 * writes it before it goes up. The line names the account only when it exists.
 */
export function attemptAudit(
  ctx: ServiceContext,
  attempt: { client: string; requestId: string; tool: string; known: PublicUser | undefined; address: string; at: Date },
) {
  const { known } = attempt;
  const audit = (result: 'ok' | 'error', code?: string) =>
    ctx.deps.audit.record(
      {
        user: known?.user ?? 'desconocido',
        role: known?.role ?? '',
        authenticated: result === 'ok',
        client: attempt.client,
        request_id: attempt.requestId,
        tool: attempt.tool,
        ids: known ? [`USR-${known.user}`] : [],
        result,
        ...(code ? { code } : {}),
        address: attempt.address,
        served: ctx.state.head,
      },
      attempt.at,
    );
  const refuse = async (error: KbError): Promise<never> => {
    await audit('error', error.code);
    throw error;
  };
  return { audit, refuse };
}

/** Opens a session of `scope` for an active user: the token goes back once, its hash to the database. */
async function openSession(accounts: AccountPort, usuario: PublicUser, scope: SessionScope, address: string, at: Date): Promise<Session> {
  const token = `${SESSION_PREFIX}${randomBytes(32).toString('base64url')}`;
  // It lasts while it is used (SC-2026-016): each use moves it, up to SESSION_HOURS from now.
  const expires = new Date(at.getTime() + Math.min(SESSION_IDLE_MINUTES * 60_000, SESSION_HOURS * 3_600_000));
  await accounts.createSession({ user: usuario.user, tokenHash: sessionTokenHash(token), expires, address, scope }, at);
  return {
    token,
    vence: expires.toISOString(),
    debe_cambiar: scope === 'cambiar_contrasena',
    configurar_segundo_factor: scope === 'configurar_segundo_factor',
    // Of what is known about the person, only what any role sees of itself (SC-2026-049).
    usuario: personDataForOwner(usuario),
  };
}

/**
 * Signs in with user and password and opens a panel session. A name or an address that failed too often
 * is refused before any password is checked; every other failure answers the same, whether the account
 * exists, has no password or the password is wrong (S6). The audit line names the account only when it
 * exists: what was typed as a name may be a password. With a second factor, the right password without
 * a code answers `TOTP_REQUIRED`; a wrong code counts as a failed sign-in.
 */
export async function signIn(ctx: ServiceContext, input: SignInInput): Promise<Session> {
  const accounts = accountsOf(ctx);
  const at = now(ctx);
  const client = 'panel';
  return withRequest({ client }, async (request) => {
    ctx.inflight.enter();
    try {
      await ctx.deps.users.refresh();
      const known = activeUser(ctx, attemptedName(input.user));
      const { audit, refuse } = attemptAudit(ctx, { client, requestId: request.requestId, tool: 'iniciar_sesion', known, address: input.address, at });
      const { usuario, stored } = await checkCredentials(ctx, accounts, { input, known, channel: 'panel', at, refuse });
      const enrollment = await enrollmentProblem(ctx, accounts, usuario, input.address);
      if (enrollment) await refuse(enrollment);
      const session = await openSession(accounts, usuario, await scopeFor(accounts, usuario, stored.mustChange), input.address, at);
      await audit('ok');
      return session;
    } finally {
      ctx.inflight.leave();
    }
  });
}

/**
 * The checks of signing in, on any channel: a name or an address that failed too often is refused before
 * any password is checked; a wrong password, a missing account or one without a password answer the same;
 * with a second factor, the code too. Every failure is recorded where the lock is derived from, and goes
 * up through `refuse`, which audits it. `known` is the active user of the name typed, if any.
 */
export async function checkCredentials(
  ctx: ServiceContext,
  accounts: AccountPort,
  check: { input: SignInInput; known: PublicUser | undefined; channel: AttemptChannel; at: Date; refuse: (error: KbError) => Promise<never> },
): Promise<{ usuario: PublicUser; stored: StoredPassword }> {
  const { input, known, channel, at, refuse } = check;
  const name = attemptedName(input.user);
  // A name that is no account is counted by its mark, never kept as typed (SC-2026-041); the lock works the same.
  const counted = known ? name : await attemptMark(ctx, name);
  const waiting = await addressLockError(accounts, input.address, at);
  if (waiting) await refuse(waiting);
  const lock = accountLock(await accounts.failuresOf(counted), at, input.address);
  if (lock) await refuse(lockError(lock, at));

  const stored = input.password.length <= PASSWORD_MAX_LENGTH * 4 ? await accounts.password(name) : undefined;
  const matches = await checking(() => ctx.passwords.verify(input.password, stored));
  // A service account never signs in, even with a password someone wrote into the database by hand.
  if (!matches || !stored || !known || known.service) {
    await accounts.recordAttempt({ user: counted, address: input.address, channel, factor: 'contrasena', success: false }, at);
    return refuse(new KbError('INVALID_CREDENTIALS', 'Usuario o contraseña incorrectos'));
  }
  const factor = await accounts.secondFactor(name);
  if (factor?.confirmed) {
    if (!input.code?.trim()) {
      await refuse(new KbError('TOTP_REQUIRED', 'Escriba el código de su aplicación de autenticación, o uno de sus códigos de respaldo', { factor: 'totp' }));
    }
    if (!(await secondFactorMatches(ctx, accounts, name, factor, input.code!, at))) {
      await accounts.recordAttempt({ user: name, address: input.address, channel, factor: 'totp', success: false }, at);
      await refuse(new KbError('INVALID_CREDENTIALS', 'El código no es correcto o ya se usó', { factor: 'totp' }));
    }
  }
  await accounts.recordAttempt({ user: name, address: input.address, channel, factor: 'contrasena', success: true }, at);
  if (ctx.passwords.needsRehash(stored)) await accounts.rehashPassword(name, await checking(() => ctx.passwords.hash(input.password)));
  return { usuario: known, stored };
}

/**
 * Closes every session of the user: the panel's and, with OAuth, Claude Code's, which has to sign in
 * again. What a new password, a used link or a lost phone call for (ADR-023).
 */
async function closeSessions(ctx: ServiceContext, accounts: AccountPort, user: string, at: Date): Promise<void> {
  await accounts.revokeSessions(user, at);
  await ctx.deps.oauth?.revokeUserTokens(user, at);
}

/**
 * The user and scope of an open panel session, and the hash of its token in hex (`sesion`, what a confirmation is
 * kept for); undefined for any other token or one that is closed.
 */
export async function panelSession(
  ctx: ServiceContext,
  token: string,
): Promise<{ usuario: PublicUser; scope: SessionScope; vence: string; sesion: string } | undefined> {
  if (!token.startsWith(SESSION_PREFIX) || !ctx.deps.accounts) return undefined;
  const hash = sessionTokenHash(token);
  const session = await ctx.deps.accounts.session(hash, now(ctx));
  if (!session) return undefined;
  await ctx.deps.users.refresh();
  const usuario = activeUser(ctx, session.user);
  return usuario ? { usuario, scope: session.scope, vence: session.expires, sesion: hash.toString('hex') } : undefined;
}

/**
 * A request of a panel session (SC-2026-016) moves its end to `SESSION_IDLE_MINUTES` from now when the person clicked
 * or typed in the panel within `ACTIVE_SECONDS` (`idle`, the seconds the panel says; without it, not), never past
 * `SESSION_HOURS` after the session opened: a page left open that asks again on its own does not keep it alive. At most
 * once a minute: `expires` is the end the session has now.
 */
export async function touchPanelSession(ctx: ServiceContext, token: string, expires: Date, idle: number | undefined): Promise<void> {
  if (!token.startsWith(SESSION_PREFIX) || !ctx.deps.accounts || idle === undefined || idle >= ACTIVE_SECONDS) return;
  const at = now(ctx);
  const until = new Date(at.getTime() + SESSION_IDLE_MINUTES * 60_000);
  if (until.getTime() - expires.getTime() < 60_000) return;
  await ctx.deps.accounts.touchSession(sessionTokenHash(token), until, SESSION_HOURS, at);
}

/**
 * The person confirms its panel session with a code of its second factor (SC-2026-016): for `CONFIRMATION_MINUTES` it
 * may do what is of high risk. A wrong code counts as a failed attempt from that address, as at signing in, and an
 * address or an account that waits there is refused before the code is checked.
 */
export function confirmSession(ctx: ServiceContext, actor: Actor, input: { codigo: string; address: string }) {
  return trackOperation(ctx, actor, 'confirmar_sesion', 'write', async () => {
    const accounts = accountsOf(ctx);
    if (!actor.session) throw new KbError('FORBIDDEN', 'Se confirma solo una sesión del panel abierta con contraseña');
    const at = now(ctx);
    const waiting = await addressLockError(accounts, input.address, at);
    if (waiting) throw waiting;
    const lock = accountLock(await accounts.failuresOf(actor.user), at, input.address);
    if (lock) throw lockError(lock, at);
    const factor = await accounts.secondFactor(actor.user);
    if (!factor?.confirmed) throw new KbError('FORBIDDEN', 'Active su segundo factor (Mi cuenta) antes de una operación de alto riesgo');
    if (!(await secondFactorMatches(ctx, accounts, actor.user, factor, input.codigo, at))) {
      await accounts.recordAttempt({ user: actor.user, address: input.address, channel: 'panel', factor: 'totp', success: false }, at);
      throw new KbError('INVALID_CREDENTIALS', 'El código no es correcto o ya se usó', { factor: 'totp' });
    }
    const until = at.getTime() + CONFIRMATION_MINUTES * 60_000;
    for (const [session, end] of ctx.confirmations) if (end <= at.getTime()) ctx.confirmations.delete(session);
    ctx.confirmations.set(actor.session, until);
    return { value: { confirmada_hasta: new Date(until).toISOString() }, ids: [`USR-${actor.user}`] };
  });
}

/** Closes the session of `token`, the one the request came with. */
export function signOut(ctx: ServiceContext, actor: Actor, token: string) {
  return trackOperation(ctx, actor, 'cerrar_sesion', 'write', async () => {
    const closed = await accountsOf(ctx).revokeSession(sessionTokenHash(token), now(ctx));
    return { value: { cerrada: closed }, ids: [`USR-${actor.user}`] };
  });
}

/** An open panel session as its owner sees it: never the hash of its token. */
export interface OwnSession {
  direccion: string;
  abierta: string;
  vence: string;
  /** The session the request came with. */
  actual: boolean;
}

/** The owner's open panel sessions, newest first, and which one is this (SC-2026-026). Every role, for its own. */
export function ownSessions(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'ver_sesiones', 'read', async () => {
    const open = await accountsOf(ctx).openSessions(actor.user, now(ctx));
    const sesiones: OwnSession[] = open.map((session) => ({
      direccion: session.address,
      abierta: session.opened,
      vence: session.expires,
      actual: session.session === actor.session,
    }));
    return { value: { sesiones } };
  });
}

/**
 * The owner closes its other panel sessions (SC-2026-026): a computer where it forgot to sign out. Claude Code's
 * sign-in is not a panel session and stays; a new password closes that one too.
 */
export function closeOtherSessions(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'cerrar_sesiones', 'write', async () => {
    if (!actor.session) throw new KbError('INVALID_ARGUMENT', 'Solo una sesión abierta con contraseña cierra las demás');
    const cerradas = await accountsOf(ctx).revokeSessions(actor.user, now(ctx), Buffer.from(actor.session, 'hex'));
    return { value: { cerradas }, ids: [`USR-${actor.user}`], counts: { cerradas } };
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
    const lock = accountLock(await accounts.failuresOf(actor.user), at, change.address);
    if (lock) throw lockError(lock, at);
    const problem = policyProblem(ctx, change.nueva, actor.user);
    if (problem) invalidField('nueva', problem);
    const stored = await accounts.password(actor.user);
    if (!(await checking(() => ctx.passwords.verify(change.actual, stored)))) {
      await accounts.recordAttempt({ user: actor.user, address: change.address, channel: 'cuenta', factor: 'contrasena', success: false }, at);
      throw new KbError('INVALID_CREDENTIALS', 'La contraseña actual no es correcta', {
        problemas: [{ campo: 'actual', mensaje: 'No es la contraseña actual.' }],
      });
    }
    if (await usedBefore(ctx, accounts, actor.user, change.nueva, stored)) invalidField('nueva', REUSED_PASSWORD);
    await accounts.setPassword(actor.user, await checking(() => ctx.passwords.hash(change.nueva)), false, at);
    await accounts.recordAttempt({ user: actor.user, address: change.address, channel: 'cuenta', factor: 'contrasena', success: true }, at);
    await closeSessions(ctx, accounts, actor.user, at);
    await ctx.deps.users.refresh();
    const usuario = activeUser(ctx, actor.user);
    if (!usuario) throw new KbError('NOT_FOUND', `No hay un usuario activo ${actor.user}`);
    return { value: await openSession(accounts, usuario, await scopeFor(accounts, usuario, false), change.address, at), ids: [`USR-${actor.user}`] };
  });
}

/**
 * The administrator gives an active user a temporary password, shown once: its owner changes it at the
 * first sign-in. It replaces the one the user had, closes the user's sessions and opens the account if it
 * was locked: this is also how an account comes back when its owner forgot the password.
 */
/** A service account enters only with its token (ADR-023): it never gets a password, nor a link to choose one. */
function refuseServiceAccount(usuario: PublicUser): void {
  if (usuario.service) {
    throw new KbError('INVALID_ARGUMENT', `${usuario.user} es una cuenta de servicio: entra solo con su token y no tiene contraseña`);
  }
}

export function setTemporaryPassword(ctx: ServiceContext, actor: Actor, user: string, address: string) {
  return trackOperation(ctx, actor, 'fijar_contrasena_temporal', 'write', async () => {
    requireRole(actor, 'admin');
    const accounts = accountsOf(ctx);
    const at = now(ctx);
    await ctx.deps.users.refresh();
    const usuario = activeUser(ctx, user);
    if (!usuario) throw new KbError('NOT_FOUND', `No hay un usuario activo ${user}`);
    refuseServiceAccount(usuario);
    requireManageable(actor, usuario);
    const confirmed = requireConfirmation(ctx, actor);
    const password = temporaryPassword();
    await accounts.setPassword(user, await checking(() => ctx.passwords.hash(password)), true, at);
    await closeSessions(ctx, accounts, user, at);
    await accounts.unlock(user, address, at);
    return { value: { usuario, contrasena: password }, ids: [`USR-${user}`], confirmed };
  });
}

/** Whether the user has a password, how many failures it carries and whether it waits. Its owner or an administrator. */
export function accountStatus(ctx: ServiceContext, actor: Actor, user: string) {
  return trackOperation(ctx, actor, 'ver_cuenta', 'read', async () => {
    if (user !== actor.user) requireRole(actor, 'admin');
    await ctx.deps.users.refresh();
    const usuario = activeUser(ctx, user);
    // An administrator of some projects sees the accounts of the users it manages (SC-2026-041).
    if (usuario && user !== actor.user) requireManageable(actor, usuario);
    const accounts = accountsOf(ctx);
    if (!usuario) throw new KbError('NOT_FOUND', `No hay un usuario activo ${user}`);
    const stored = await accounts.password(user);
    const failures = await accounts.failuresOf(user);
    const lock = strongestLock(failures, now(ctx));
    const factor = await accounts.secondFactor(user);
    const status: AccountStatus = {
      usuario: user,
      contrasena: !stored ? 'ninguna' : stored.mustChange ? 'temporal' : 'propia',
      fallos: failures.length,
      ...(lock ? { bloqueo: { hasta: lock.until?.toISOString() ?? null, direccion: lock.address } } : {}),
      segundo_factor: !factor ? 'ninguno' : factor.confirmed ? 'activo' : 'pendiente',
      segundo_factor_obligatorio: secondFactorRequired(usuario.role),
      ...(factor?.confirmed ? { codigos_respaldo: await accounts.backupCodesLeft(user) } : {}),
    };
    return { value: status };
  });
}

/** The administrator opens an account locked by failed sign-ins: the count starts again. */
export function unlockUser(ctx: ServiceContext, actor: Actor, user: string, address: string) {
  return trackOperation(ctx, actor, 'desbloquear_usuario', 'write', async () => {
    requireRole(actor, 'admin');
    await ctx.deps.users.refresh();
    const usuario = activeUser(ctx, user);
    if (usuario) requireManageable(actor, usuario);
    const accounts = accountsOf(ctx);
    if (!usuario) throw new KbError('NOT_FOUND', `No hay un usuario activo ${user}`);
    await accounts.unlock(user, address, now(ctx));
    return { value: { usuario: user, desbloqueado: true }, ids: [`USR-${user}`] };
  });
}

/**
 * The administrator issues a link for an active user to set a new password: its owner forgot it, or has
 * none yet. It works once and for a day, only its hash is kept, and a new one cancels those not used.
 * `withSecondFactor` also removes the second factor when the link is used: the phone was lost with the
 * backup codes. The administrator hands it over by a private channel, after making sure who asks: there
 * is no public "forgot my password" (S5).
 */
export function issueReset(ctx: ServiceContext, actor: Actor, user: string, input: { withSecondFactor: boolean }) {
  return trackOperation(ctx, actor, 'emitir_restablecimiento', 'write', async () => {
    requireRole(actor, 'admin');
    accountsOf(ctx);
    linkBase(ctx);
    const at = now(ctx);
    await ctx.deps.users.refresh();
    const usuario = activeUser(ctx, user);
    if (!usuario) throw new KbError('NOT_FOUND', `No hay un usuario activo ${user}`);
    refuseServiceAccount(usuario);
    requireManageable(actor, usuario);
    const confirmed = requireConfirmation(ctx, actor);
    const link = await createPasswordLink(ctx, { user, issuedBy: actor.user, withSecondFactor: input.withSecondFactor, at });
    // A link that takes off an administrator's second factor is as serious as taking it off (SC-2026-041): the others hear of it.
    if (input.withSecondFactor && hasRole(usuario.role, 'admin')) {
      await addSecurityNotice(ctx, actor, `${actor.user} emitió un enlace que quita el segundo factor de ${user}`);
    }
    const issued: IssuedReset = { usuario: user, ...link, reinicia_segundo_factor: input.withSecondFactor };
    return { value: issued, ids: [`USR-${user}`], confirmed };
  });
}

/**
 * Whoever has a link sets the new password with it, without a session. A link that does not exist,
 * expired, was used or is of a user no longer active answers the same (S5), and counts against the
 * address. The new password follows the policy and is none of the last few, checked before the link is
 * spent: a refused one does not cost it. Then every session of the user closes, the account opens if it
 * was locked and, when the link says so, the second factor goes: whoever needs one by role sets up a new
 * one at the next sign-in.
 */
export async function redeemReset(ctx: ServiceContext, input: ResetInput): Promise<{ usuario: string; segundo_factor_quitado: boolean }> {
  const accounts = accountsOf(ctx);
  const at = now(ctx);
  const client = 'cuenta';
  return withRequest({ client }, async (request) => {
    ctx.inflight.enter();
    try {
      const hash = resetCodeHash(input.code);
      const stored = await accounts.reset(hash, at);
      await ctx.deps.users.refresh();
      const known = stored ? activeUser(ctx, stored.user) : undefined;
      const { audit, refuse } = attemptAudit(ctx, { client, requestId: request.requestId, tool: 'restablecer_contrasena', known, address: input.address, at });

      const waiting = await addressLockError(accounts, input.address, at);
      if (waiting) await refuse(waiting);
      if (!stored || !known) {
        await accounts.recordAttempt({ user: '', address: input.address, channel: 'cuenta', factor: 'restablecimiento', success: false }, at);
        return await refuse(new KbError('INVALID_CREDENTIALS', INVALID_LINK));
      }
      const problem = policyProblem(ctx, input.password, known.user);
      if (problem) await refuse(fieldError('nueva', problem));
      if (await usedBefore(ctx, accounts, known.user, input.password, await accounts.password(known.user))) await refuse(fieldError('nueva', REUSED_PASSWORD));
      const password = await checking(() => ctx.passwords.hash(input.password));
      // Spent now, not when it was read: two requests with the same link cannot both set a password.
      if (!(await accounts.useReset(hash, at))) await refuse(new KbError('INVALID_CREDENTIALS', INVALID_LINK));
      await accounts.setPassword(known.user, password, false, at);
      await closeSessions(ctx, accounts, known.user, at);
      const removed = stored.withSecondFactor && (await accounts.removeSecondFactor(known.user));
      await accounts.unlock(known.user, input.address, at);
      await audit('ok');
      return { usuario: known.user, segundo_factor_quitado: removed };
    } finally {
      ctx.inflight.leave();
    }
  });
}

/**
 * The owner starts setting up its second factor: a new secret, shown once as the key to type in the app,
 * as an otpauth link and as its QR code. It does not count until it is confirmed with a code.
 */
export function startSecondFactor(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'configurar_segundo_factor', 'write', async () => {
    const accounts = accountsOf(ctx);
    if ((await accounts.secondFactor(actor.user))?.confirmed) {
      throw new KbError('INVALID_ARGUMENT', 'Ya tiene un segundo factor: quítelo antes de configurar otro');
    }
    const secret = randomBytes(TOTP.secretBytes);
    await accounts.startSecondFactor(actor.user, (await secretsOf(ctx)).seal(secret, sealContext(actor.user)), now(ctx));
    const enlace = otpauthUri(secret, actor.user);
    const modules = qrModules(enlace);
    const setup: SecondFactorSetup = {
      clave: grouped(base32Encode(secret)),
      enlace,
      emisor: TOTP.issuer,
      cuenta: actor.user,
      qr: { lado: modules.length + 2 * QR_QUIET_ZONE, trazo: qrPath(modules) },
    };
    return { value: setup, ids: [`USR-${actor.user}`] };
  });
}

/**
 * The owner proves the app with the code it shows: the factor counts from now and ten backup codes are
 * shown once. Every session of the owner closes and a new one opens, with what its role allows.
 */
export function confirmSecondFactor(ctx: ServiceContext, actor: Actor, input: { codigo: string; address: string }) {
  return trackOperation(ctx, actor, 'confirmar_segundo_factor', 'write', async () => {
    const accounts = accountsOf(ctx);
    const at = now(ctx);
    const factor = await accounts.secondFactor(actor.user);
    if (!factor || factor.confirmed) throw new KbError('INVALID_ARGUMENT', 'No hay un segundo factor por confirmar: empiece de nuevo la configuración');
    const box = await secretsOf(ctx);
    const step = matchingStep(box.open(factor.sealed, sealContext(actor.user)), input.codigo, at);
    if (step === undefined) {
      invalidField('codigo', 'El código no coincide: revise que la hora del teléfono sea la correcta y escriba el código que muestra ahora');
    }
    const codes = Array.from({ length: BACKUP_CODES }, newBackupCode);
    await accounts.confirmSecondFactor(
      actor.user,
      step,
      codes.map((code) => box.mac(code)),
      at,
    );
    await accounts.revokeSessions(actor.user, at);
    await ctx.deps.users.refresh();
    const usuario = activeUser(ctx, actor.user);
    if (!usuario) throw new KbError('NOT_FOUND', `No hay un usuario activo ${actor.user}`);
    const mustChange = (await accounts.password(actor.user))?.mustChange ?? false;
    const session = await openSession(accounts, usuario, await scopeFor(accounts, usuario, mustChange), input.address, at);
    return { value: { ...session, codigos_respaldo: codes }, ids: [`USR-${actor.user}`] };
  });
}

/**
 * The owner's password, checked as at signing in: a wrong one counts as a failed attempt, and an account
 * that waits is refused before anything is checked.
 */
async function requireOwnPassword(
  ctx: ServiceContext,
  accounts: AccountPort,
  user: string,
  password: string | undefined,
  address: string,
  at: Date,
): Promise<void> {
  const lock = accountLock(await accounts.failuresOf(user), at, address);
  if (lock) throw lockError(lock, at);
  const stored = await accounts.password(user);
  if (!password || !(await checking(() => ctx.passwords.verify(password, stored)))) {
    await accounts.recordAttempt({ user, address, channel: 'cuenta', factor: 'contrasena', success: false }, at);
    throw new KbError('INVALID_CREDENTIALS', 'La contraseña no es correcta', { problemas: [{ campo: 'contrasena', mensaje: 'No es su contraseña.' }] });
  }
}

/**
 * The owner asks for new backup codes, giving its password and a code of the second factor (SC-2026-016: a session
 * left open and the password are not enough): shown once, and the previous ones stop working.
 */
export function renewBackupCodes(ctx: ServiceContext, actor: Actor, input: { contrasena: string; codigo: string; address: string }) {
  return trackOperation(ctx, actor, 'renovar_codigos_respaldo', 'write', async () => {
    const accounts = accountsOf(ctx);
    const at = now(ctx);
    await requireOwnPassword(ctx, accounts, actor.user, input.contrasena, input.address, at);
    const factor = await accounts.secondFactor(actor.user);
    if (!factor?.confirmed) throw new KbError('INVALID_ARGUMENT', 'No tiene un segundo factor activo');
    if (!(await secondFactorMatches(ctx, accounts, actor.user, factor, input.codigo, at))) {
      await accounts.recordAttempt({ user: actor.user, address: input.address, channel: 'cuenta', factor: 'totp', success: false }, at);
      throw new KbError('INVALID_CREDENTIALS', 'El código no es correcto o ya se usó', {
        factor: 'totp',
        problemas: [{ campo: 'codigo', mensaje: 'No es un código válido.' }],
      });
    }
    const box = await secretsOf(ctx);
    const codes = Array.from({ length: BACKUP_CODES }, newBackupCode);
    await accounts.renewBackupCodes(
      actor.user,
      codes.map((code) => box.mac(code)),
      at,
    );
    return { value: { codigos_respaldo: codes }, ids: [`USR-${actor.user}`] };
  });
}

/**
 * Removes a second factor. Its owner gives the password and a code (of the app or a backup one). An
 * administrator removes another user's without them (a lost phone), and that user's sessions close;
 * through the CLI, whoever runs the server removes even its own: the way back for an administrator who
 * lost the phone. Whoever needs one by role sets up a new one at the next sign-in. Its own, asked by the
 * route of another's (`ofAnother`, without password nor code), is refused before anything is checked: it is
 * not a failed attempt (SC-2026-026).
 */
export function removeSecondFactor(
  ctx: ServiceContext,
  actor: Actor,
  user: string,
  input: { contrasena?: string; codigo?: string; address: string; ofAnother?: boolean },
) {
  return trackOperation(ctx, actor, 'quitar_segundo_factor', 'write', async () => {
    const owner = user === actor.user && actor.client !== 'cli';
    if (owner && input.ofAnother) {
      throw new KbError('INVALID_ARGUMENT', 'Su propio segundo factor se quita desde «Mi cuenta», con su contraseña y un código de la aplicación');
    }
    if (!owner) requireRole(actor, 'admin');
    const accounts = accountsOf(ctx);
    const at = now(ctx);
    await ctx.deps.users.refresh();
    const usuario = activeUser(ctx, user);
    if (!usuario) throw new KbError('NOT_FOUND', `No hay un usuario activo ${user}`);
    // Another's, from the panel (SC-2026-016): within the administrator's projects, with a confirmed session.
    if (!owner) requireManageable(actor, usuario);
    const confirmed = !owner && requireConfirmation(ctx, actor);
    const factor = await accounts.secondFactor(user);
    if (!factor) throw new KbError('NOT_FOUND', `${user} no tiene segundo factor`);
    if (owner) {
      await requireOwnPassword(ctx, accounts, user, input.contrasena, input.address, at);
      if (factor.confirmed && !(input.codigo && (await secondFactorMatches(ctx, accounts, user, factor, input.codigo, at)))) {
        await accounts.recordAttempt({ user, address: input.address, channel: 'cuenta', factor: 'totp', success: false }, at);
        throw new KbError('INVALID_CREDENTIALS', 'El código no es correcto o ya se usó', {
          problemas: [{ campo: 'codigo', mensaje: 'No es un código válido.' }],
        });
      }
    }
    await accounts.removeSecondFactor(user);
    if (!owner) await closeSessions(ctx, accounts, user, at);
    // Every administrator sees it in Inicio for a week (SC-2026-016).
    if (!owner && hasRole(usuario.role, 'admin')) await addSecurityNotice(ctx, actor, `${actor.user} quitó el segundo factor de ${user}`);
    return { value: { usuario: user, quitado: true }, ids: [`USR-${user}`], confirmed };
  });
}
