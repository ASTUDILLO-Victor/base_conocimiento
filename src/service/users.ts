import { hasRole, isRole, type Actor, type Role } from '../access/roles.ts';
import { MAX_TOKEN_DAYS, RESERVED_USER_NAMES, UserStoreError, type NewUser, type PublicUser, type UserPatch } from '../access/users.ts';
import { PROJECT_CODE, USER_NAME } from '../knowledge/ids.ts';
import { parseNote, relink, serializeNote } from '../knowledge/note.ts';
import {
  assertValid,
  contributionsPath,
  now,
  profileFiles,
  profilePath,
  requireRole,
  touch,
  writeAndCommit,
  type ProfileSubject,
  type ServiceContext,
  type VaultWrite,
} from './context.ts';
import { createPasswordLink, linkBase } from './accounts.ts';
import { KbError } from './errors.ts';
import { isManageable, requireConfirmation, requireManageable, requireWithinScope } from './high-risk.ts';
import { addSecurityNotice } from './security-notices.ts';
import { trackOperation } from './tracking.ts';

/**
 * User administration. Users and token hashes live in `usuarios.json`, outside the vault; each user
 * also has a USR note in the vault, so the links `creado_por`, `actualizado_por` and `responsable`
 * resolve. Every write is audited. A token is returned once and never stored or audited in clear.
 */

// biome-ignore lint/suspicious/noControlCharactersInRegex: control characters are exactly what this rejects.
const DISPLAY_NAME = /^[^\u0000-\u001f<>]{3,120}$/;
const EMAIL = /^[^\s<>@]+@[^\s<>@]+$/;

function invalid(message: string): never {
  throw new KbError('INVALID_ARGUMENT', message);
}

function checkUser(user: string): string {
  if (!USER_NAME.test(user)) invalid('Usuario inválido: use de 2 a 40 minúsculas, números, punto, guion o guion bajo');
  return user;
}

/** A problem with one value of the request, named as the field the API and the panel take (`details.problemas`). */
function invalidField(campo: string, message: string, mensaje: string): never {
  throw new KbError('INVALID_ARGUMENT', message, { problemas: [{ campo, mensaje }] });
}

/** The name of a user to register: valid, and not one the system signs with (`kb reparar identidad` still takes those as the name to credit). */
function checkNewUser(user: string): string {
  checkUser(user);
  if (RESERVED_USER_NAMES.has(user))
    invalidField('usuario', `El nombre ${user} está reservado por el sistema`, 'Este nombre lo usa el sistema: elija otro usuario.');
  return user;
}

function checkName(name: string): string {
  const value = name.trim();
  if (!DISPLAY_NAME.test(value)) invalid('El nombre debe tener entre 3 y 120 caracteres, sin < ni >');
  return value;
}

function checkEmail(email: string): string {
  const value = email.trim();
  if (!EMAIL.test(value)) invalid(`Correo inválido: ${email}`);
  return value;
}

function checkRole(role: unknown): Role {
  if (!isRole(role)) invalid('Rol inválido: use lector, contribuidor, revisor o admin');
  return role;
}

/** The project codes as they are kept: upper case, without blanks or repeats. */
function projectCodes(projects: string[]): string[] {
  return [...new Set(projects.map((project) => project.trim().toUpperCase()).filter(Boolean))];
}

/**
 * Project codes in upper case: `*` means every project, any other must be a registered project. An
 * empty list is refused rather than read as "all": it would let the user into nothing.
 */
function checkProjects(ctx: ServiceContext, projects: string[]): string[] {
  const codes = projectCodes(projects);
  if (!codes.length) invalidField('proyectos', 'Indique al menos un proyecto, o * para todos', 'Elija al menos un proyecto, o * para todos.');
  if (codes.includes('*')) return ['*'];
  for (const code of codes) {
    if (!PROJECT_CODE.test(code)) invalidField('proyectos', `Código de proyecto inválido: ${code}`, `El código ${code} es inválido.`);
    if (!ctx.deps.index.projectEntry(code)) {
      invalidField('proyectos', `El proyecto ${code} no está registrado en la base de conocimiento`, `No hay un proyecto ${code}.`);
    }
  }
  return codes;
}

/** The validity of a new token, in whole days: at least one, at most a year. */
function checkDays(days: number): number {
  if (!Number.isInteger(days) || days < 1 || days > MAX_TOKEN_DAYS) {
    invalidField(
      'dias',
      `Los días de vigencia deben ser un número entero de 1 a ${MAX_TOKEN_DAYS}`,
      `Indique un número entero de días, de 1 a ${MAX_TOKEN_DAYS}.`,
    );
  }
  return days;
}

/** A new expiry: a date still to come, within a year. To cut the access, the user is revoked, never dated in the past. */
function checkExpires(expires: string, at: Date): string {
  const time = Date.parse(expires);
  if (Number.isNaN(time)) invalidField('vence', `Fecha de vencimiento inválida: ${expires}`, 'Indique una fecha.');
  if (time <= at.getTime()) {
    invalidField(
      'vence',
      'La fecha de vencimiento ya pasó: para quitar el acceso, revoque el usuario',
      'La fecha ya pasó. Para quitarle el acceso, revoque el usuario.',
    );
  }
  if (time > at.getTime() + MAX_TOKEN_DAYS * 86_400_000) {
    invalidField(
      'vence',
      `La fecha de vencimiento supera el máximo de ${MAX_TOKEN_DAYS} días`,
      `Elija una fecha dentro de los próximos ${MAX_TOKEN_DAYS} días.`,
    );
  }
  return new Date(time).toISOString();
}

/** The store repeats some checks; a failure there (another process changed the file meanwhile) is still the caller's input. */
async function inStore<T>(write: () => Promise<T>): Promise<T> {
  try {
    return await write();
  } catch (error) {
    if (error instanceof UserStoreError) invalid(error.message);
    throw error;
  }
}

function findUser(ctx: ServiceContext, user: string, activeOnly: boolean): PublicUser {
  const found = ctx.deps.users.list().find((record) => record.user === user && (record.active || !activeOnly));
  if (!found) throw new KbError('NOT_FOUND', activeOnly ? `No hay un usuario activo ${user}` : `No existe el usuario ${user}`);
  return found;
}

/** What the subject's USR note needs: the note and its contributions view when missing, or its name, role and state brought up to date. */
async function profileChanges(ctx: ServiceContext, actor: Actor, subject: ProfileSubject): Promise<VaultWrite[]> {
  const path = profilePath(subject.user);
  const raw = await ctx.deps.repo.read(path);
  if (raw === undefined) {
    // A contributions view left behind (its note deleted by hand) is restored if the commit fails.
    return Promise.all(
      profileFiles(ctx, actor, subject).map(async (file) => {
        const before = await ctx.deps.repo.read(file.path);
        return before === undefined ? file : { ...file, before };
      }),
    );
  }
  const note = parseNote(raw);
  const current = note.frontmatter;
  const state = subject.active === false ? 'archivado' : 'vigente';
  if (current['nombre'] === subject.name && current['rol'] === subject.role && current['estado'] === state) return [];
  const next = structuredClone(current);
  next['nombre'] = subject.name;
  next['rol'] = subject.role;
  next['estado'] = state;
  if (current['titulo'] !== subject.name) {
    // The previous name stays as an alias, so searches and links by it still find the person.
    next['titulo'] = subject.name;
    next['aliases'] = [...new Set([subject.name, ...((current['aliases'] as string[] | undefined) ?? [])])];
  }
  touch(ctx, actor, next);
  assertValid(ctx, path, { frontmatter: next, body: note.body });
  return [{ path, raw: serializeNote(next, note.body), before: raw }];
}

/**
 * The vault goes first: if its commit fails, `usuarios.json` is untouched and nobody got a token, so
 * running the same command again is enough. If the store fails afterwards, the profile is already
 * there and the retry finds nothing to change in the vault.
 */
async function commitProfile(ctx: ServiceContext, actor: Actor, subject: ProfileSubject, operation: string): Promise<string | undefined> {
  const files = await profileChanges(ctx, actor, subject);
  if (!files.length) return undefined;
  const summary = subject.active === false ? `USR-${subject.user} revocado` : `USR-${subject.user} ${subject.name}`;
  return writeAndCommit(ctx, actor, files, `kb(usuario): ${summary}`, operation);
}

/** The users the administrator manages: all of them, or, for one limited to some projects, those within its projects (SC-2026-041). */
export function listUsers(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'listar_usuarios', 'audited', async () => {
    requireRole(actor, 'admin');
    await ctx.deps.users.refresh();
    const users = ctx.deps.users.list().filter((record) => record.user === actor.user || isManageable(actor, record));
    return { value: users.sort((a, b) => a.user.localeCompare(b.user)) };
  });
}

/**
 * Any user, active or revoked, that the administrator manages. Everyone may see their own record: the panel's session
 * starts there (ADR-018).
 */
export function getUser(ctx: ServiceContext, actor: Actor, user: string) {
  return trackOperation(ctx, actor, 'ver_usuario', 'read', async () => {
    if (user !== actor.user) requireRole(actor, 'admin');
    await ctx.deps.users.refresh();
    const found = findUser(ctx, user, false);
    if (user !== actor.user) requireManageable(actor, found);
    return { value: found };
  });
}

/**
 * How a new person gets in (SC-2026-026): a link to choose its password (the one of SC-2026-016, once and for a day),
 * its token, or both. A service account gets only its token. The account always has its token, which carries when it
 * expires: with `enlace` alone nobody sees it, and «Renovar el token» gives one if it is needed later.
 */
export const DELIVERIES = ['enlace', 'token', 'enlace_y_token'] as const;
export type Delivery = (typeof DELIVERIES)[number];
export type NewAccount = NewUser & { delivery?: Delivery };

/** The user, and what the administrator hands over once: the token, the link of the first sign-in, or both. */
export interface CreatedUser {
  usuario: PublicUser;
  token?: string;
  enlace?: string;
  vence?: string;
}

/**
 * Creates the user (or reactivates a revoked one, whose note comes back as current) and returns, once, its token
 * (by default, as the CLI and the API always did) or the link of its first sign-in. A link needs the accounts in the
 * database and the server's address: without them nothing is created.
 */
export function createUser(ctx: ServiceContext, actor: Actor, input: NewAccount) {
  return trackOperation(ctx, actor, 'crear_usuario', 'write', async () => {
    requireRole(actor, 'admin');
    // A limited administrator hears «not yours» before whether a project exists (SC-2026-016).
    requireWithinScope(actor, projectCodes(input.projects));
    const user = checkNewUser(input.user);
    const data: NewUser = {
      user,
      name: checkName(input.name),
      email: checkEmail(input.email),
      role: checkRole(input.role),
      projects: checkProjects(ctx, input.projects),
      validDays: checkDays(input.validDays),
      ...(input.service ? { service: true } : {}),
    };
    if (data.service) {
      if (!ctx.deps.accounts) {
        throw new KbError('NOT_CONFIGURED', 'Las cuentas de servicio existen solo con las cuentas en la base de datos ("auth.database")');
      }
      checkServiceRole(data.role);
    }
    const delivery = input.delivery ?? 'token';
    const link = delivery !== 'token';
    if (link) {
      if (data.service)
        invalidField('entrega', 'Una cuenta de servicio entra solo con su token: no tiene contraseña', 'Una cuenta de servicio recibe solo su token.');
      if (!ctx.deps.accounts) {
        throw new KbError('NOT_CONFIGURED', 'El enlace de primer ingreso existe solo con las cuentas en la base de datos ("auth.database"): entregue el token');
      }
      linkBase(ctx);
    }
    // Who reviews or administers is created with a confirmed session (SC-2026-016).
    const confirmed = hasRole(data.role, 'revisor') && requireConfirmation(ctx, actor);
    return ctx.mutex.run(async () => {
      await ctx.deps.users.refresh();
      if (ctx.deps.users.list().some((record) => record.user === user && record.active)) {
        throw new KbError('POSSIBLE_DUPLICATE', `El usuario ${user} ya existe y está activo`);
      }
      const commit = await commitProfile(ctx, actor, { user, name: data.name, role: data.role }, 'crear-usuario');
      const at = now(ctx);
      const token = await inStore(() => ctx.deps.users.create(data, at));
      const firstSignIn = link ? await createPasswordLink(ctx, { user, issuedBy: actor.user, withSecondFactor: false, at }) : undefined;
      if (data.role === 'admin') await addSecurityNotice(ctx, actor, `${actor.user} creó el administrador ${user}`);
      const value: CreatedUser = { usuario: findUser(ctx, user, true), ...(delivery !== 'enlace' ? { token } : {}), ...firstSignIn };
      // The audit line says what kind of account it is and what was handed over, never the token nor the link.
      const counts = data.service || link ? { servicio: data.service ? 1 : 0, enlace: link ? 1 : 0, token: value.token ? 1 : 0 } : undefined;
      return { value, ids: [`USR-${user}`], commit, confirmed, ...(counts ? { counts } : {}) };
    });
  });
}

/** Whether the user administers every project: what the server must never run out of (SC-2026-026). */
function administersAll(record: Pick<PublicUser, 'role' | 'projects'>): boolean {
  return record.role === 'admin' && record.projects.includes('*');
}

/**
 * The last active administrator of every project keeps the role, every project and its access, from the panel and the
 * API (SC-2026-026): 409 `LAST_ADMIN`. The console stays the way out, as for a lost password and phone.
 */
function requireAnotherAdministrator(ctx: ServiceContext, actor: Actor, current: PublicUser): void {
  if (actor.client === 'cli' || !administersAll(current)) return;
  if (ctx.deps.users.list().some((record) => record.active && record.user !== current.user && administersAll(record))) return;
  throw new KbError(
    'LAST_ADMIN',
    `${current.user} es el último administrador activo de todos los proyectos: antes de quitarle el rol, proyectos o el acceso, cree otro`,
  );
}

/** The most a service account may be: a token kept by a script never reviews nor administers (ADR-023). */
const SERVICE_MAX_ROLE: Role = 'contribuidor';

function checkServiceRole(role: Role): void {
  if (role !== SERVICE_MAX_ROLE && hasRole(role, SERVICE_MAX_ROLE)) {
    invalid(`Una cuenta de servicio llega como mucho a ${SERVICE_MAX_ROLE}: un script no revisa ni administra`);
  }
}

/** Changes name, email, role, projects or expiry of an active user. An administrator cannot demote itself. */
export function updateUser(ctx: ServiceContext, actor: Actor, user: string, patch: UserPatch) {
  return trackOperation(ctx, actor, 'editar_usuario', 'write', async () => {
    requireRole(actor, 'admin');
    if (patch.projects !== undefined) requireWithinScope(actor, projectCodes(patch.projects));
    const changes: UserPatch = {
      ...(patch.name !== undefined ? { name: checkName(patch.name) } : {}),
      ...(patch.email !== undefined ? { email: checkEmail(patch.email) } : {}),
      ...(patch.role !== undefined ? { role: checkRole(patch.role) } : {}),
      ...(patch.projects !== undefined ? { projects: checkProjects(ctx, patch.projects) } : {}),
      ...(patch.expires !== undefined ? { expires: checkExpires(patch.expires, now(ctx)) } : {}),
    };
    if (!Object.keys(changes).length) invalid('Indique al menos un dato para cambiar');
    if (user === actor.user && changes.role !== undefined && changes.role !== 'admin') {
      throw new KbError('FORBIDDEN', 'Un administrador no puede quitarse su propio rol');
    }
    return ctx.mutex.run(async () => {
      await ctx.deps.users.refresh();
      const current = findUser(ctx, user, true);
      if (current.service && changes.role !== undefined) checkServiceRole(changes.role);
      requireWithinScope(actor, current.projects);
      if (!administersAll({ role: changes.role ?? current.role, projects: changes.projects ?? current.projects }))
        requireAnotherAdministrator(ctx, actor, current);
      // Promoting to reviewer or administrator needs a confirmed session (SC-2026-016).
      const promoted = changes.role !== undefined && hasRole(changes.role, 'revisor') && !hasRole(current.role, changes.role);
      const confirmed = promoted && requireConfirmation(ctx, actor);
      const subject = { user, name: changes.name ?? current.name, role: changes.role ?? current.role };
      const commit = await commitProfile(ctx, actor, subject, 'editar-usuario');
      const usuario = await inStore(() => ctx.deps.users.update(user, changes));
      if (promoted && changes.role === 'admin') await addSecurityNotice(ctx, actor, `${actor.user} hizo administrador a ${user}`);
      // What the access was and is (SC-2026-041): the role and the projects, before and after, always; never the email.
      const access = [
        { clave: 'rol', antes: current.role, despues: usuario.role },
        { clave: 'proyectos', antes: current.projects, despues: usuario.projects },
      ];
      return { value: usuario, ids: [`USR-${user}`], commit, confirmed, changes: access };
    });
  });
}

/** Issues a new token for an active user; the previous one stops working at once. */
export function renewToken(ctx: ServiceContext, actor: Actor, user: string, validDays: number) {
  return trackOperation(ctx, actor, 'renovar_token', 'write', async () => {
    requireRole(actor, 'admin');
    const days = checkDays(validDays);
    return ctx.mutex.run(async () => {
      await ctx.deps.users.refresh();
      const current = findUser(ctx, user, true);
      // Another's token, within the administrator's projects and with a confirmed session (SC-2026-016).
      if (user !== actor.user) requireWithinScope(actor, current.projects);
      const confirmed = user !== actor.user && requireConfirmation(ctx, actor);
      const token = await inStore(() => ctx.deps.users.renew(user, days, now(ctx)));
      return { value: { usuario: findUser(ctx, user, true), token }, ids: [`USR-${user}`], confirmed };
    });
  });
}

/** The notes that link to USR-<from>, with those links pointing to USR-<to>; nothing else in them changes. */
async function relinkedNotes(ctx: ServiceContext, from: string, to: string): Promise<Array<VaultWrite & { id: string }>> {
  const notes: Array<VaultWrite & { id: string }> = [];
  for (const id of ctx.deps.index.incoming(`USR-${from}`).sort()) {
    const path = ctx.deps.index.get(id)!.path;
    const raw = await ctx.deps.repo.read(path);
    if (raw !== undefined) notes.push({ id, path, raw: relink(raw, `USR-${from}`, `USR-${to}`), before: raw });
  }
  return notes;
}

/** The USR note of `user` and its contributions view, to remove. */
async function profileRemovals(ctx: ServiceContext, user: string): Promise<VaultWrite[]> {
  const removals: VaultWrite[] = [];
  for (const path of [profilePath(user), contributionsPath(user)]) {
    const before = await ctx.deps.repo.read(path);
    if (before !== undefined) removals.push({ path, before });
  }
  return removals;
}

/**
 * Credits to `to` what was signed as `from`, a name that was never a registered user (before it ran
 * as a real administrator, the CLI signed every write as "administrador"). In one commit, every link
 * to USR-<from> points to USR-<to> (dates and the rest of each note stay as they were), and the note
 * of USR-<from> and its contributions view are removed. The audit lines already written keep the old
 * name: the chain is never rewritten.
 */
export function repairIdentity(ctx: ServiceContext, actor: Actor, from: string, to: string) {
  return trackOperation(ctx, actor, 'reparar_identidad', 'write', async () => {
    requireRole(actor, 'admin');
    checkUser(from);
    checkUser(to);
    if (from === to) invalid('Indique dos usuarios distintos');
    return ctx.mutex.run(async () => {
      await ctx.deps.users.refresh();
      if (ctx.deps.users.list().some((record) => record.user === from)) {
        throw new KbError('FORBIDDEN', `${from} es un usuario registrado: su autoría no se reasigna`);
      }
      findUser(ctx, to, false);
      if (!ctx.deps.index.get(`USR-${to}`)) throw new KbError('NOT_FOUND', `El usuario ${to} no tiene la ficha USR-${to} en el vault`);
      const relinked = await relinkedNotes(ctx, from, to);
      const removals = await profileRemovals(ctx, from);
      if (!relinked.length && !removals.length) throw new KbError('NOT_FOUND', `Nada en el vault menciona a USR-${from}`);
      const commit = await writeAndCommit(
        ctx,
        actor,
        [...relinked, ...removals],
        `kb(reparar): la autoría de USR-${from} pasa a USR-${to}`,
        'reparar-identidad',
      );
      const ids = relinked.map((note) => note.id);
      return { value: { ids, commit }, ids: removals.length ? [...ids, `USR-${from}`] : ids, commit };
    });
  });
}

/**
 * Revokes an active user: its token stops working and its USR note stays, archived, as the author of
 * what it wrote. The vault goes first, as when creating. An administrator cannot revoke itself.
 */
export function revokeUser(ctx: ServiceContext, actor: Actor, user: string) {
  return trackOperation(ctx, actor, 'revocar_usuario', 'write', async () => {
    requireRole(actor, 'admin');
    if (user === actor.user) throw new KbError('FORBIDDEN', 'Un administrador no puede revocar su propio usuario');
    return ctx.mutex.run(async () => {
      await ctx.deps.users.refresh();
      const current = findUser(ctx, user, true);
      // A limited administrator revokes only users of its projects, as it edits only those (SC-2026-016; found with SC-2026-026).
      requireWithinScope(actor, current.projects);
      requireAnotherAdministrator(ctx, actor, current);
      const commit = await commitProfile(ctx, actor, { user, name: current.name, role: current.role, active: false }, 'revocar-usuario');
      await inStore(() => ctx.deps.users.revoke(user));
      return { value: findUser(ctx, user, false), ids: [`USR-${user}`], commit };
    });
  });
}
