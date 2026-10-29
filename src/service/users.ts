import { isRole, type Actor, type Role } from '../access/roles.ts';
import { UserStoreError, type NewUser, type PublicUser, type UserPatch } from '../access/users.ts';
import { PROJECT_CODE, USER_NAME } from '../knowledge/ids.ts';
import { parseNote, serializeNote } from '../knowledge/note.ts';
import {
  assertValid,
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
import { KbError } from './errors.ts';
import { trackOperation } from './tracking.ts';

/**
 * User administration. Users and token hashes live in `usuarios.json`, outside the vault; each user
 * also has a USR note in the vault, so the links `creado_por`, `actualizado_por` and `responsable`
 * resolve. Every write is audited. A token is returned once and never stored or audited in clear.
 */

const DISPLAY_NAME = /^[^\u0000-\u001f<>]{3,120}$/;
const EMAIL = /^[^\s<>@]+@[^\s<>@]+$/;

function invalid(message: string): never {
  throw new KbError('INVALID_ARGUMENT', message);
}

function checkUser(user: string): string {
  if (!USER_NAME.test(user)) invalid('Usuario inválido: use de 2 a 40 minúsculas, números, punto, guion o guion bajo');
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

/** Project codes in upper case; `*` (or an empty list) means every project. */
function checkProjects(projects: string[]): string[] {
  const codes = [...new Set(projects.map((project) => project.trim().toUpperCase()).filter(Boolean))];
  if (codes.includes('*')) return ['*'];
  for (const code of codes) if (!PROJECT_CODE.test(code)) invalid(`Código de proyecto inválido: ${code}`);
  return codes;
}

function checkDays(days: number): number {
  if (!Number.isInteger(days) || days < 1) invalid('Los días de vigencia deben ser un número entero mayor que cero');
  return days;
}

function checkExpires(expires: string): string {
  const time = Date.parse(expires);
  if (Number.isNaN(time)) invalid(`Fecha de vencimiento inválida: ${expires}`);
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

/** What the subject's USR note needs: the note and its contributions view when missing, or its name and role brought up to date. */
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
  if (current['nombre'] === subject.name && current['rol'] === subject.role) return [];
  const next = structuredClone(current);
  next['nombre'] = subject.name;
  next['rol'] = subject.role;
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
  return writeAndCommit(ctx, actor, files, `kb(usuario): USR-${subject.user} ${subject.name}`, operation);
}

export function listUsers(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'listar_usuarios', 'read', async () => {
    requireRole(actor, 'admin');
    await ctx.deps.users.refresh();
    return { value: ctx.deps.users.list().sort((a, b) => a.user.localeCompare(b.user)) };
  });
}

/** Any user, active or revoked. */
export function getUser(ctx: ServiceContext, actor: Actor, user: string) {
  return trackOperation(ctx, actor, 'ver_usuario', 'read', async () => {
    requireRole(actor, 'admin');
    await ctx.deps.users.refresh();
    return { value: findUser(ctx, user, false) };
  });
}

/** Creates the user (or reactivates a revoked one) and returns its token once. */
export function createUser(ctx: ServiceContext, actor: Actor, input: NewUser) {
  return trackOperation(ctx, actor, 'crear_usuario', 'write', async () => {
    requireRole(actor, 'admin');
    const user = checkUser(input.user);
    const data: NewUser = {
      user,
      name: checkName(input.name),
      email: checkEmail(input.email),
      role: checkRole(input.role),
      projects: checkProjects(input.projects),
      validDays: checkDays(input.validDays),
    };
    return ctx.mutex.run(async () => {
      await ctx.deps.users.refresh();
      if (ctx.deps.users.list().some((record) => record.user === user && record.active)) {
        throw new KbError('POSSIBLE_DUPLICATE', `El usuario ${user} ya existe y está activo`);
      }
      const commit = await commitProfile(ctx, actor, { user, name: data.name, role: data.role }, 'crear-usuario');
      const token = await inStore(() => ctx.deps.users.create(data, now(ctx)));
      return { value: { usuario: findUser(ctx, user, true), token }, ids: [`USR-${user}`], commit };
    });
  });
}

/** Changes name, email, role, projects or expiry of an active user. An administrator cannot demote itself. */
export function updateUser(ctx: ServiceContext, actor: Actor, user: string, patch: UserPatch) {
  return trackOperation(ctx, actor, 'editar_usuario', 'write', async () => {
    requireRole(actor, 'admin');
    const changes: UserPatch = {
      ...(patch.name !== undefined ? { name: checkName(patch.name) } : {}),
      ...(patch.email !== undefined ? { email: checkEmail(patch.email) } : {}),
      ...(patch.role !== undefined ? { role: checkRole(patch.role) } : {}),
      ...(patch.projects !== undefined ? { projects: checkProjects(patch.projects) } : {}),
      ...(patch.expires !== undefined ? { expires: checkExpires(patch.expires) } : {}),
    };
    if (!Object.keys(changes).length) invalid('Indique al menos un dato para cambiar');
    if (user === actor.user && changes.role !== undefined && changes.role !== 'admin') {
      throw new KbError('FORBIDDEN', 'Un administrador no puede quitarse su propio rol');
    }
    return ctx.mutex.run(async () => {
      await ctx.deps.users.refresh();
      const current = findUser(ctx, user, true);
      const subject = { user, name: changes.name ?? current.name, role: changes.role ?? current.role };
      const commit = await commitProfile(ctx, actor, subject, 'editar-usuario');
      const usuario = await inStore(() => ctx.deps.users.update(user, changes));
      return { value: usuario, ids: [`USR-${user}`], commit };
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
      findUser(ctx, user, true);
      const token = await inStore(() => ctx.deps.users.renew(user, days, now(ctx)));
      return { value: { usuario: findUser(ctx, user, true), token }, ids: [`USR-${user}`] };
    });
  });
}

/** Revokes an active user; its USR note stays, as the author of what it wrote. An administrator cannot revoke itself. */
export function revokeUser(ctx: ServiceContext, actor: Actor, user: string) {
  return trackOperation(ctx, actor, 'revocar_usuario', 'write', async () => {
    requireRole(actor, 'admin');
    if (user === actor.user) throw new KbError('FORBIDDEN', 'Un administrador no puede revocar su propio usuario');
    return ctx.mutex.run(async () => {
      await ctx.deps.users.refresh();
      findUser(ctx, user, true);
      await inStore(() => ctx.deps.users.revoke(user));
      return { value: findUser(ctx, user, false), ids: [`USR-${user}`] };
    });
  });
}
