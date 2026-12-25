import { hasRole, isRole, type Actor, type Role } from '../access/roles.ts';
import {
  ENGAGEMENTS,
  endOfDay,
  isCalendarDay,
  MAX_TOKEN_DAYS,
  PERSON_FIELDS,
  RESERVED_USER_NAMES,
  UserStoreError,
  type Engagement,
  type NewUser,
  type PersonData,
  personDataForOwner,
  type PublicUser,
  type UserPatch,
} from '../access/users.ts';
import { isoDate } from '../knowledge/ids.ts';
import { PROJECT_CODE, USER_NAME } from '../knowledge/ids.ts';
import { parseNote, relink, serializeNote } from '../knowledge/note.ts';
import {
  assertValid,
  contributionsPath,
  now,
  parseStoredNote,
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
import { absenceOf, handOverAssignments, reachesProject, unfitAssignee } from './assignments.ts';
import { notify } from './notices.ts';
import { linkTarget } from '../knowledge/note.ts';
import {
  CHARGE_GROUPS,
  type ChargeGroup,
  dueReviews,
  type InCharge,
  inChargeOf,
  inScope,
  keepReview,
  type ReviewDecision,
  reviewable,
  reviews,
  reviewState,
  reviewTarget,
} from './access-review.ts';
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

/**
 * What is known about a person, as the API takes it (SC-2026-049): each field a text, and an empty one (or null, in a
 * change) takes it away.
 */
export type PersonDataInput = { [K in (typeof PERSON_FIELDS)[number]]?: string | null };

/** A phone to hand the access over by a private channel: digits, plain blanks and dashes, as the panel checks it. */
const PHONE = /^[+\d][\d -]{6,19}$/;
/**
 * A free text of a person or an account: no control characters (C0 and C1), no line or paragraph separators, no marks that
 * turn the direction of the text or hide in it (zero width), and no < nor >.
 */
// biome-ignore lint/suspicious/noControlCharactersInRegex: control characters are exactly what this rejects.
const PLAIN_TEXT = /^[^\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069\ufeff<>]*$/;

/** One field of the person's data, checked; `undefined` takes it away. */
function checkPersonField(ctx: ServiceContext, field: (typeof PERSON_FIELDS)[number], raw: string, person: string | undefined): string | undefined {
  const value = raw.trim();
  if (!value) return undefined;
  switch (field) {
    case 'cargo':
      if (value.length > 80 || !PLAIN_TEXT.test(value))
        invalidField('cargo', 'El cargo tiene hasta 80 caracteres, sin < ni >', 'Escriba hasta 80 caracteres, sin < ni >.');
      return value;
    case 'area': {
      const areas = ctx.deps.config.areas;
      const known = areas.find((area) => area.toLowerCase() === value.toLowerCase());
      if (!known) invalidField('area', `Área desconocida: ${value}; las áreas son ${areas.join(', ')}`, `Elija un área de la lista: ${areas.join(', ')}.`);
      return known;
    }
    case 'telefono':
      if (!PHONE.test(value)) invalidField('telefono', `Teléfono inválido: ${value}`, 'Escriba solo números, espacios o guiones, como 099 555 0123.');
      return value;
    case 'responsable': {
      const other = ctx.deps.users.list().find((record) => record.user === value && record.active && !record.service);
      if (!other || value === person) {
        invalidField('responsable', `${value} no es una persona activa que pueda responder por este acceso`, 'Elija otra persona activa de la lista.');
      }
      return value;
    }
    case 'vinculo':
      if (!ENGAGEMENTS.includes(value as Engagement)) {
        invalidField('vinculo', `Vínculo inválido: use ${ENGAGEMENTS.join(', ')}`, 'Elija el vínculo de la lista.');
      }
      return value;
    case 'fin_acceso':
      if (!isCalendarDay(value)) invalidField('fin_acceso', `Fecha inválida: ${value}`, 'Indique una fecha.');
      return value;
  }
}

/**
 * The person's data after a change (SC-2026-049): `input` over `current` (only its fields are checked, so an area taken
 * out of the configuration later does not stop other edits), with `interno` as the tie by default and the last day of
 * access only for who is not on the staff, and required then. A last day that changed may not have passed: to cut the
 * access, the user is revoked.
 */
function checkPersonData(ctx: ServiceContext, input: PersonDataInput, current: PersonData | undefined, person: string | undefined, at: Date): PersonData {
  const next: Record<string, string | undefined> = { ...current };
  for (const field of PERSON_FIELDS) {
    if (!(field in input)) continue;
    const raw = input[field];
    next[field] = raw === null || raw === undefined ? undefined : checkPersonField(ctx, field, raw, person);
  }
  if (!next['vinculo'] || next['vinculo'] === 'interno') {
    // A last day given for someone of the staff would be dropped in silence, and whoever gave it would think the access
    // ends by itself: it is refused instead.
    if (input.fin_acceso?.trim()) {
      invalidField(
        'fin_acceso',
        'El último día que trabaja va solo con un vínculo de proveedor o temporal',
        'Elija primero el vínculo: el personal de la empresa no lleva último día.',
      );
    }
    delete next['vinculo'];
    delete next['fin_acceso'];
  } else if (!next['fin_acceso']) {
    invalidField(
      'fin_acceso',
      'Quien no es personal de la empresa lleva el último día que trabaja',
      'Indique hasta cuándo trabaja con la empresa: su acceso termina ese día.',
    );
  } else if (next['fin_acceso'] !== current?.fin_acceso && next['fin_acceso'] < isoDate(at)) {
    invalidField('fin_acceso', 'El último día que trabaja ya pasó: para quitar el acceso, revoque el usuario', 'Esa fecha ya pasó.');
  }
  return Object.fromEntries(Object.entries(next).filter(([, value]) => value !== undefined)) as PersonData;
}

/** The longest a request or reason for an account is, as the audit keeps it. */
export const MAX_REQUEST_TEXT = 200;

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

/**
 * The users the administrator manages: all of them, or, for one limited to some projects, those within its projects
 * (SC-2026-041), itself among them.
 */
/**
 * The accesses whose review is due that the actor makes (SC-2026-055): an administrator, those of its projects; who
 * answers for someone's access, those. `GET /users?por_revisar=true`.
 */
export function accessReviewsDue(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'accesos_por_revisar', 'read', async () => {
    requireRole(actor, 'revisor');
    await ctx.deps.users.refresh();
    return { value: await dueReviews(ctx, actor) };
  });
}

export function listUsers(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'listar_usuarios', 'audited', async () => {
    requireRole(actor, 'admin');
    await ctx.deps.users.refresh();
    const users = ctx.deps.users.list().filter((record) => isManageable(actor, record));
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
    // The phone, the position and the area only an administrator sees, even of oneself (SC-2026-049).
    const shown = hasRole(actor.role, 'admin') ? found : personDataForOwner(found);
    // Until when a reviewer is away (SC-2026-052).
    const away = await absenceOf(ctx, user);
    // When its access was reviewed and when it is due (SC-2026-055), for an administrator.
    const review = hasRole(actor.role, 'admin') && reviewable(found) ? reviewState(ctx, found, (await reviews(ctx))[user]) : undefined;
    return { value: { ...shown, ...(away ? { ausente_hasta: away } : {}), ...(review ? { revision: review } : {}) } };
  });
}

/**
 * How a new person gets in (SC-2026-026): a link to choose its password (the one of SC-2026-016, once and for a day),
 * its token, or both. A service account gets only its token. The account always has its token, which carries when it
 * expires: with `enlace` alone nobody sees it, and «Renovar el token» gives one if it is needed later.
 */
export const DELIVERIES = ['enlace', 'token', 'enlace_y_token'] as const;
export type Delivery = (typeof DELIVERIES)[number];
/**
 * A new account as the API and the CLI give it: what is known about the person, unchecked, and the request or reason
 * of the account, which the audit line of the creation keeps (SC-2026-049).
 */
export type NewAccount = Omit<NewUser, 'datos'> & { delivery?: Delivery; datos?: PersonDataInput; solicitud?: string };
/** A change to a user as the API gives it: what is known about the person changes field by field (SC-2026-049). */
export type UserChange = Omit<UserPatch, 'datos'> & { datos?: PersonDataInput };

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
    const datos = input.datos && !input.service ? checkPersonData(ctx, input.datos, undefined, user, now(ctx)) : undefined;
    const request = input.solicitud?.trim();
    if (request && (request.length > MAX_REQUEST_TEXT || !PLAIN_TEXT.test(request))) {
      invalidField(
        'solicitud',
        `La solicitud o motivo tiene hasta ${MAX_REQUEST_TEXT} caracteres, sin < ni >`,
        `Escriba hasta ${MAX_REQUEST_TEXT} caracteres.`,
      );
    }
    const data: NewUser = {
      user,
      name: checkName(input.name),
      email: checkEmail(input.email),
      role: checkRole(input.role),
      projects: checkProjects(ctx, input.projects),
      validDays: checkDays(input.validDays),
      ...(input.service ? { service: true } : {}),
      ...(datos && Object.keys(datos).length ? { datos } : {}),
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
      // The request or reason of the account goes in the audit line of its creation, not in the account (SC-2026-049).
      const changes = request ? [{ clave: 'solicitud', antes: null, despues: request }] : undefined;
      return { value, ids: [`USR-${user}`], commit, confirmed, ...(counts ? { counts } : {}), ...(changes ? { changes } : {}) };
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

/**
 * A new expiry within the last day the person works (SC-2026-049): asked by hand, it is refused rather than moved, so the
 * administrator sees why.
 */
function checkWithinLastDay(expires: string | undefined, datos: PersonData | undefined): void {
  if (!expires || !datos?.fin_acceso || Date.parse(expires) <= endOfDay(datos.fin_acceso).getTime()) return;
  invalidField(
    'vence',
    `La cuenta no puede vencer después del ${datos.fin_acceso}, el último día que trabaja`,
    `Trabaja hasta el ${datos.fin_acceso}: elija esa fecha o una anterior.`,
  );
}

/** Changes name, email, role, projects, expiry or what is known of an active user. An administrator cannot demote itself. */
export function updateUser(ctx: ServiceContext, actor: Actor, user: string, patch: UserChange) {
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
    if (!Object.keys(changes).length && !(patch.datos && Object.keys(patch.datos).length)) invalid('Indique al menos un dato para cambiar');
    if (user === actor.user && changes.role !== undefined && changes.role !== 'admin') {
      throw new KbError('FORBIDDEN', 'Un administrador no puede quitarse su propio rol');
    }
    return ctx.mutex.run(async () => {
      await ctx.deps.users.refresh();
      const current = findUser(ctx, user, true);
      if (current.service && changes.role !== undefined) checkServiceRole(changes.role);
      requireWithinScope(actor, current.projects);
      if (patch.datos && Object.keys(patch.datos).length) {
        if (current.service)
          invalidField('datos', 'Una cuenta de servicio no es una persona: no lleva sus datos', 'Una cuenta de servicio no lleva estos datos.');
        changes.datos = checkPersonData(ctx, patch.datos, current.datos, user, now(ctx));
      }
      checkWithinLastDay(changes.expires, changes.datos ?? current.datos);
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
      // The last day of access too when it changed (SC-2026-049); never the phone, the position nor the area.
      const access = [
        { clave: 'rol', antes: current.role, despues: usuario.role },
        { clave: 'proyectos', antes: current.projects, despues: usuario.projects },
        ...(current.datos?.fin_acceso !== usuario.datos?.fin_acceso
          ? [{ clave: 'fin_acceso', antes: current.datos?.fin_acceso ?? null, despues: usuario.datos?.fin_acceso ?? null }]
          : []),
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
      // A token renewed after the last day the person works would be born expired (SC-2026-049).
      const last = current.datos?.fin_acceso;
      if (last && endOfDay(last).getTime() <= now(ctx).getTime()) {
        invalidField(
          'dias',
          `El acceso de ${user} terminó el ${last}, el último día que trabaja: cámbielo antes de renovar el token`,
          `Su acceso terminó el ${last}. Cambie «Trabaja hasta» antes de renovar el token.`,
        );
      }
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
/** Where each group of what a revoked person had in charge goes: another person, or `null` to leave it without one. */
export type Destinations = Partial<Record<ChargeGroup, string | null>>;

/** What each group is called when a destination is missing. */
const GROUP_NAMES: Record<ChargeGroup, string> = {
  cambios: 'los fix y funcionalidades abiertos',
  proyectos_y_modulos: 'los proyectos y módulos',
  asignaciones: 'las asignaciones',
};

/**
 * A destination for every group with something in charge (SC-2026-055, recommendation 4): another active person, or
 * `null`, said explicitly. Without one, nothing changes.
 */
function checkDestinations(ctx: ServiceContext, user: string, charge: InCharge, destinos: Destinations): Destinations {
  const missing = CHARGE_GROUPS.filter((group) => charge[group].length && !(group in destinos));
  if (missing.length) {
    throw new KbError(
      'INVALID_ARGUMENT',
      `Diga a quién pasan ${missing.map((group) => GROUP_NAMES[group]).join(', ')} de ${user}, o que quedan sin responsable`,
      { problemas: missing.map((group) => ({ campo: `destinos.${group}`, mensaje: 'Elija una persona o «Dejar sin responsable».' })), a_cargo: charge },
    );
  }
  const chosen: Destinations = {};
  const problems: Array<{ campo: string; mensaje: string }> = [];
  for (const group of CHARGE_GROUPS) {
    if (!charge[group].length) continue;
    const to = destinos[group] ?? null;
    if (to !== null) {
      const record = ctx.deps.users.list().find((candidate) => candidate.user === to && candidate.active && !candidate.service);
      if (!record || to === user) invalid(`${to} no es una persona activa a quien pasar ${GROUP_NAMES[group]}`);
      // Each element, to someone who may take it (security review, SEC-1): as reassigning one by one.
      for (const item of charge[group]) {
        const entry = ctx.deps.index.get(item.id);
        if (!entry) continue;
        const why =
          group === 'asignaciones'
            ? unfitAssignee(ctx, entry, to)
            : reachesProject(ctx, to, entry.projectCode)
              ? undefined
              : `${to} no es una persona activa del proyecto de ${item.id}`;
        if (why) problems.push({ campo: `destinos.${group}`, mensaje: why });
      }
    }
    chosen[group] = to;
  }
  if (problems.length) {
    throw new KbError('INVALID_ARGUMENT', `Ese destino no puede recibir todo: ${problems.map((one) => one.mensaje).join('; ')}`, { problemas: problems });
  }
  return chosen;
}

/**
 * The notes whose `responsable` or `responsables` name the revoked person, with the destination chosen. A note that
 * does not pass the rules of any write for a reason of its own stays as it is and is told back (security review, SEC-2):
 * a broken note never stops cutting an account.
 */
async function handOverWrites(
  ctx: ServiceContext,
  actor: Actor,
  user: string,
  charge: InCharge,
  chosen: Destinations,
): Promise<{ files: VaultWrite[]; skipped: Array<{ id: string; motivo: string }> }> {
  const files: VaultWrite[] = [];
  const skipped: Array<{ id: string; motivo: string }> = [];
  const pick = (group: ChargeGroup) => chosen[group] ?? null;
  for (const group of ['cambios', 'proyectos_y_modulos'] as const) {
    for (const { id } of charge[group]) {
      const entry = ctx.deps.index.get(id);
      if (!entry) continue;
      const raw = await ctx.deps.repo.read(entry.path);
      if (raw === undefined) continue;
      const note = parseStoredNote(id, raw);
      const to = pick(group);
      if (group === 'cambios') {
        // A change keeps a `responsable` (the schema asks for it): nobody is `desconocido`.
        if (to === null) note.frontmatter['responsable'] = 'desconocido';
        else note.frontmatter['responsable'] = `[[USR-${to}]]`;
      } else {
        const people = (Array.isArray(note.frontmatter['responsables']) ? note.frontmatter['responsables'] : []).filter(
          // Any link to the person, with an alias or a heading too.
          (one) => linkTarget(one) !== `USR-${user}`,
        );
        note.frontmatter['responsables'] = to === null || people.includes(`[[USR-${to}]]`) ? people : [...people, `[[USR-${to}]]`];
      }
      touch(ctx, actor, note.frontmatter);
      try {
        assertValid(ctx, entry.path, note);
      } catch (error) {
        skipped.push({ id, motivo: error instanceof Error ? error.message : String(error) });
        continue;
      }
      files.push({ path: entry.path, raw: serializeNote(note.frontmatter, note.body), before: raw });
    }
  }
  return { files, skipped };
}

/**
 * Revokes a person (SC-2026-055): what it had in charge goes to the destinations chosen, group by group, in the same
 * commit as its archived note, with who asked for it in the trailer. Its proposals keep waiting with their author, and
 * the authorship of what it wrote never changes.
 */
export function revokeUser(ctx: ServiceContext, actor: Actor, user: string, destinos?: Destinations) {
  return trackOperation(ctx, actor, 'revocar_usuario', 'write', async () => {
    requireRole(actor, 'admin');
    if (user === actor.user) throw new KbError('FORBIDDEN', 'Un administrador no puede revocar su propio usuario');
    return ctx.mutex.run(async () => {
      await ctx.deps.users.refresh();
      const current = findUser(ctx, user, true);
      // A limited administrator revokes only users of its projects, as it edits only those (SC-2026-016; found with SC-2026-026).
      requireWithinScope(actor, current.projects);
      requireAnotherAdministrator(ctx, actor, current);
      const charge = await inChargeOf(ctx, user);
      // A limited administrator hands over only what is of its projects: with anything else, an administrator of every
      // project revokes the person (security review, SEC-1).
      const outside = CHARGE_GROUPS.flatMap((group) => charge[group]).filter((item) => !inScope(ctx, actor, item.id));
      if (outside.length) {
        throw new KbError('FORBIDDEN', `${user} tiene a cargo cosas de proyectos que usted no administra: lo revoca un administrador de todos los proyectos`);
      }
      const chosen = checkDestinations(ctx, user, charge, destinos ?? {});
      const handOver = await handOverWrites(ctx, actor, user, charge, chosen);
      const files = [...handOver.files, ...(await profileChanges(ctx, actor, { user, name: current.name, role: current.role, active: false }))];
      const commit = files.length
        ? await writeAndCommit(ctx, actor, files, `kb(usuario): USR-${user} revocado`, 'revocar-usuario', { 'KB-Pedido-por': actor.user })
        : undefined;
      // The token is cut right after the commit; the assignments, kept apart, never stand in its way (SEC-3).
      await inStore(() => ctx.deps.users.revoke(user));
      if (charge.asignaciones.length) {
        const to = chosen.asignaciones ?? null;
        try {
          const moved = await handOverAssignments(ctx, actor, user, to);
          if (to) {
            await notify(
              ctx,
              actor,
              moved.map((id) => ({ para: to, tipo: 'asignada' as const, texto: `Se le asignó ${id}, que tenía ${user} (revocado)`, entrada: id })),
            );
          }
        } catch (error) {
          handOver.skipped.push({ id: 'asignaciones', motivo: error instanceof Error ? error.message : String(error) });
        }
      }
      const moved = [...charge.cambios, ...charge.proyectos_y_modulos, ...charge.asignaciones].map((item) => item.id);
      return {
        value: { ...findUser(ctx, user, false), ...(handOver.skipped.length ? { sin_reasignar: handOver.skipped } : {}) },
        ids: [`USR-${user}`, ...moved],
        ...(commit ? { commit } : {}),
        // Where each group went, in the audit line.
        changes: CHARGE_GROUPS.filter((group) => group in chosen).map((group) => ({ clave: `destino.${group}`, antes: user, despues: chosen[group] ?? null })),
      };
    });
  });
}

/**
 * The review of an access (SC-2026-055): who answers for it, or an administrator of its projects, confirms it as it is,
 * changes its role or projects (the edit of always, an administrator's), or revokes it with the destinations of what it
 * had in charge. Kept with who made it and when, and in the audit trail as `revisar_acceso`.
 */
export function reviewAccess(
  ctx: ServiceContext,
  actor: Actor,
  user: string,
  input: { decision: ReviewDecision; role?: Role | undefined; projects?: string[] | undefined; destinos?: Destinations | undefined },
) {
  return trackOperation(ctx, actor, 'revisar_acceso', 'audited', async () => {
    await ctx.deps.users.refresh();
    const record = reviewTarget(ctx, actor, user);
    if (input.decision === 'sigue') {
      const sameProjects = (seen: string[]) => [...seen].sort().join(',') === [...record.projects].sort().join(',');
      if ((input.role && input.role !== record.role) || (input.projects && !sameProjects(input.projects))) {
        throw new KbError('VERSION_CONFLICT', `El acceso de ${user} cambió mientras lo revisaba: vuelva a mirarlo`, {
          rol: record.role,
          proyectos: record.projects,
        });
      }
    }
    if (input.decision === 'cambiar') {
      if (!input.role && !input.projects) invalid('Diga el rol o los proyectos nuevos');
      await updateUser(ctx, actor, user, { ...(input.role ? { role: input.role } : {}), ...(input.projects ? { projects: input.projects } : {}) });
    } else if (input.decision === 'revocar') {
      await revokeUser(ctx, actor, user, input.destinos);
    }
    const at = await keepReview(ctx, actor, user);
    return {
      value: { usuario: user, decision: input.decision, revisado_en: at, revisado_por: actor.user },
      ids: [`USR-${user}`],
      changes: [{ clave: 'decision', antes: null, despues: input.decision }],
    };
  });
}
