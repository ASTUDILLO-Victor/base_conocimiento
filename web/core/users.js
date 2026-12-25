// @ts-check
import { fromDateInput, toDateInput } from './format.js';

/**
 * The rules of a user, checked in the panel before sending it, and the bodies the API takes. They repeat
 * the server's (`USER_NAME` in src/knowledge/ids.ts, the checks of src/service/users.ts, the schemas
 * of src/http/admin/schemas.ts): the server has the last word.
 *
 * @typedef {import('./types.js').PanelUser} PanelUser
 * @typedef {'enlace' | 'token' | 'enlace_y_token'} Delivery How a new person gets in (SC-2026-026).
 * @typedef {'telefono' | 'cargo' | 'area' | 'responsable' | 'vinculo' | 'fin_acceso'} PersonField What is known about a person (SC-2026-049).
 * @typedef {{
 *   usuario: string, nombre: string, email: string, rol: string, todos: boolean, proyectos: string[], dias: string, vence: string,
 *   servicio?: boolean, entrega?: Delivery,
 *   telefono: string, cargo: string, area: string, responsable: string, vinculo: string, fin_acceso: string, solicitud: string,
 * }} UserValues
 * @typedef {Partial<Record<keyof UserValues, string>>} UserErrors
 * @typedef {{ mode: 'create' | 'edit', roles: string[], initial: UserValues, today: string, latest: string, self: boolean }} UserCheck
 * @typedef {Partial<Record<PersonField, string>>} PersonBody
 * @typedef {{ usuario: string, nombre: string, email: string, rol: string, proyectos: string[], dias: number, servicio?: boolean, entrega?: Delivery, datos?: PersonBody, solicitud?: string }} NewUserBody
 * @typedef {{ nombre?: string, email?: string, rol?: string, proyectos?: string[], vence?: string, datos?: PersonBody }} UserPatchBody
 */

/** What is known about a person, in the order the form shows it (SC-2026-049). @type {PersonField[]} */
export const PERSON_FIELDS = ['telefono', 'cargo', 'area', 'responsable', 'vinculo', 'fin_acceso'];
/** A phone to hand the access over: the server's `PHONE` (src/service/users.ts). */
const PHONE = /^[+\d][\d -]{6,19}$/;

/**
 * The user name a new person would usually get from their name: the first letter of the first name and the first
 * surname (the next to last word when there are more than two), without accents nor signs. «Victor Astudillo» is
 * `vastudillo`; a single word is itself.
 * @param {string} name
 */
export function suggestUser(name) {
  const words = name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.replace(/[^a-z0-9]/g, ''))
    .filter(Boolean);
  if (words.length < 2) return words[0] ?? '';
  return `${words[0]?.[0] ?? ''}${words.length > 2 ? words.at(-2) : words[1]}`;
}

/** A text as it is compared: without accents nor case. @param {string} text */
function plain(text) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

/**
 * The users of the role and the area chosen (any without one) whose user, name or email holds the text of the filter
 * (SC-2026-042; the area, SC-2026-049).
 * @template {{ user: string, name: string, email: string, role: string, datos?: { area?: string } }} U
 * @param {U[]} users
 * @param {{ text: string, role: string, area?: string }} filter
 * @returns {U[]}
 */
export function filterUsers(users, { text, role, area = '' }) {
  const wanted = plain(text.trim());
  return users.filter(
    (user) => (!role || user.role === role) && (!area || user.datos?.area === area) && plain(`${user.user} ${user.name} ${user.email}`).includes(wanted),
  );
}

export const USER_NAME = /^[a-z0-9][a-z0-9._-]{0,38}[a-z0-9]$/;
// biome-ignore lint/suspicious/noControlCharactersInRegex: control characters are exactly what this rejects.
const NOT_IN_NAMES = /[\u0000-\u001f<>]/;
const EMAIL = /^[^\s<>@]+@[^\s<>@]+$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;
/** The longest validity of a token, in days: the server's `MAX_TOKEN_DAYS` (src/access/users.ts), which rejects anything longer. */
export const MAX_DAYS = 365;
/**
 * Names the system signs with (`RESERVED_USER_NAMES` in src/access/users.ts) and the page of the panel a
 * user's page would collide with (`/usuarios/nuevo`): the server rejects them too.
 */
export const RESERVED_USER_NAMES = new Set(['servidor', 'administrador', 'desconocido', 'scheduler', 'nuevo']);

/** The roles a service account may have: a script never reviews nor administers (`SERVICE_MAX_ROLE` in src/service/users.ts). */
export const SERVICE_ROLES = ['lector', 'contribuidor'];

/** How a new person gets in, with the accounts in the database (SC-2026-026): the link first, the token only if asked for. */
export const DELIVERIES = /** @type {const} */ ([
  { value: 'enlace', label: 'Un enlace para elegir su contraseña (recomendado)' },
  { value: 'enlace_y_token', label: 'El enlace y además un token personal' },
  { value: 'token', label: 'Solo un token personal' },
]);

/**
 * The values of the form: empty for a new user (180 days, as the CLI does; the role and the projects
 * have no default, they are chosen), or those of `user` to edit it.
 * @param {PanelUser} [user]
 * @returns {UserValues}
 */
export function userValues(user) {
  const person = { telefono: '', cargo: '', area: '', responsable: '', vinculo: 'interno', fin_acceso: '', solicitud: '' };
  if (!user) return { usuario: '', nombre: '', email: '', rol: '', todos: false, proyectos: [], dias: '180', vence: '', ...person };
  const todos = user.projects.includes('*');
  const datos = user.datos ?? {};
  return {
    usuario: user.user,
    nombre: user.name,
    email: user.email,
    rol: user.role,
    todos,
    proyectos: todos ? [] : [...user.projects],
    dias: '180',
    vence: toDateInput(user.expires),
    ...person,
    ...Object.fromEntries(PERSON_FIELDS.flatMap((field) => (datos[field] ? [[field, datos[field]]] : []))),
  };
}

/** Today and the latest day a token may expire, as `AAAA-MM-DD` in local time. @param {Date} now */
export function expiryLimits(now) {
  return { today: toDateInput(now.toISOString()), latest: toDateInput(new Date(now.getTime() + MAX_DAYS * DAY_MS).toISOString()) };
}

/** What is wrong with a number of days of validity, if anything. @param {string} text */
export function daysProblem(text) {
  const days = Number(text);
  return Number.isInteger(days) && days >= 1 && days <= MAX_DAYS ? undefined : `Indique un número entero de días, de 1 a ${MAX_DAYS}.`;
}

/** @param {UserValues} values @param {UserCheck} check */
function expiryProblem(values, { initial, today, latest, self }) {
  if (values.vence === initial.vence) return undefined; // An expired user can still be renamed.
  if (!DAY.test(values.vence) || Number.isNaN(Date.parse(values.vence))) return 'Indique una fecha.';
  if (values.vence < today) return 'La fecha ya pasó. Para quitarle el acceso, revoque el usuario.';
  if (values.vence > latest) return `Elija una fecha dentro de los próximos ${MAX_DAYS} días.`;
  if (self && values.vence < initial.vence) {
    return 'No puede adelantar el vencimiento de su propio token: el panel dejaría de funcionar antes de lo previsto. Si necesita otro token, renuévelo.';
  }
  return undefined;
}

/**
 * What is wrong in the form, by field.
 * @param {UserValues} values
 * @param {UserCheck} check
 * @returns {UserErrors}
 */
export function validateUser(values, check) {
  /** @type {UserErrors} */
  const errors = {};
  if (check.mode === 'create') {
    if (!USER_NAME.test(values.usuario)) {
      errors.usuario = 'Use de 2 a 40 caracteres: minúsculas, números, punto, guion o guion bajo, con una letra o un número al principio y al final.';
    } else if (RESERVED_USER_NAMES.has(values.usuario)) {
      errors.usuario = `«${values.usuario}» está reservado por el sistema: elija otro usuario.`;
    }
  }
  const name = values.nombre.trim();
  if (name.length < 3 || name.length > 120 || NOT_IN_NAMES.test(name)) errors.nombre = 'Escriba entre 3 y 120 caracteres, sin < ni >.';
  if (!EMAIL.test(values.email.trim())) errors.email = 'Escriba un correo válido, como jperez@empresa.com.';
  if (!values.servicio) Object.assign(errors, personProblems(values, check));
  if (!check.roles.includes(values.rol)) errors.rol = 'Elija un rol.';
  else if (check.mode === 'create' && values.servicio && !SERVICE_ROLES.includes(values.rol)) {
    errors.rol = 'Una cuenta de servicio llega como mucho a contribuidor: un script no revisa ni administra.';
  }
  if (!values.todos && values.proyectos.length === 0) errors.proyectos = 'Elija al menos un proyecto o marque «Todos los proyectos».';
  const problem = check.mode === 'create' ? daysProblem(values.dias) : expiryProblem(values, check);
  if (problem) errors[check.mode === 'create' ? 'dias' : 'vence'] = problem;
  else if (!errors.fin_acceso && worksUntil(values)) {
    // The token never outlives the last day the person works (SC-2026-049): the server would cut it there.
    const left = Math.ceil((Date.parse(`${values.fin_acceso}T23:59:59`) - Date.parse(`${check.today}T00:00:00`)) / DAY_MS);
    if (check.mode === 'create' && Number(values.dias) > left) errors.dias = `Su acceso termina antes: ponga ${left} días o menos.`;
    if (check.mode === 'edit' && values.vence !== check.initial.vence && values.vence > values.fin_acceso) {
      errors.vence = `Trabaja hasta el ${values.fin_acceso}: elija esa fecha o una anterior.`;
    }
  }
  return errors;
}

/** Whether the person is not on the staff and has a last day (SC-2026-049). @param {UserValues} values */
function worksUntil(values) {
  return !values.servicio && (values.vinculo ?? 'interno') !== 'interno' && DAY.test(values.fin_acceso ?? '');
}

/**
 * What is wrong in what is known about the person (SC-2026-049): the phone, the request and, for who is not on the staff,
 * its last day, which may not have passed when it is new.
 * @param {UserValues} values
 * @param {UserCheck} check
 * @returns {UserErrors}
 */
function personProblems(values, check) {
  /** @type {UserErrors} */
  const errors = {};
  const phone = (values.telefono ?? '').trim();
  if (phone && !PHONE.test(phone)) errors.telefono = 'Escriba solo números, espacios o guiones, como 099 555 0123.';
  if (NOT_IN_NAMES.test(values.cargo ?? '')) errors.cargo = 'Escriba hasta 80 caracteres, sin < ni >.';
  if (NOT_IN_NAMES.test(values.solicitud ?? '')) errors.solicitud = 'Escriba hasta 200 caracteres, sin < ni >.';
  if ((values.vinculo ?? 'interno') !== 'interno') {
    if (!values.fin_acceso) errors.fin_acceso = 'Indique hasta cuándo trabaja con la empresa: su acceso termina ese día.';
    else if (values.fin_acceso !== check.initial.fin_acceso && values.fin_acceso < check.today) errors.fin_acceso = 'Esa fecha ya pasó.';
  }
  return errors;
}

/**
 * What is known about the person as the API takes it: every field, trimmed, without the last day for who is on the
 * staff. A service account has none.
 * @param {UserValues} values
 * @returns {PersonBody}
 */
function personData(values) {
  if (values.servicio) return {};
  const staff = (values.vinculo ?? 'interno') === 'interno';
  return Object.fromEntries(
    PERSON_FIELDS.map((field) => [field, field === 'fin_acceso' && staff ? '' : String(values[field] ?? (field === 'vinculo' ? 'interno' : '')).trim()]),
  );
}

/** @param {UserValues} values */
function chosenProjects(values) {
  return values.todos ? ['*'] : values.proyectos;
}

/**
 * The body of `POST /users`: a service account gets only its token; a person, how it was chosen to get in (without a
 * choice, the token, as the server does).
 * @param {UserValues} values
 * @returns {NewUserBody}
 */
export function toNewUser(values) {
  return {
    usuario: values.usuario,
    nombre: values.nombre.trim(),
    email: values.email.trim(),
    rol: values.rol,
    proyectos: chosenProjects(values),
    dias: Number(values.dias),
    ...(values.servicio ? { servicio: true } : values.entrega ? { entrega: values.entrega } : {}),
    ...newPersonData(values),
    ...(!values.servicio && (values.solicitud ?? '').trim() ? { solicitud: (values.solicitud ?? '').trim() } : {}),
  };
}

/**
 * What is known about a new person, only what was filled in: the tie with the staff is the one by default and does not
 * travel. Without anything, no `datos`: the account is created as before SC-2026-049.
 * @param {UserValues} values
 * @returns {{ datos?: PersonBody }}
 */
function newPersonData(values) {
  const filled = Object.entries(personData(values)).filter(([field, value]) => value && !(field === 'vinculo' && value === 'interno'));
  return filled.length ? { datos: Object.fromEntries(filled) } : {};
}

/**
 * The body of `PATCH /users/:user`, with only what changed. A new expiry is the end of the chosen day.
 * @param {UserValues} values
 * @param {PanelUser} user
 * @returns {UserPatchBody}
 */
export function toUserPatch(values, user) {
  /** @type {UserPatchBody} */
  const patch = {};
  const name = values.nombre.trim();
  const email = values.email.trim();
  const projects = chosenProjects(values);
  if (name !== user.name) patch.nombre = name;
  if (email !== user.email) patch.email = email;
  if (values.rol !== user.role) patch.rol = values.rol;
  if ([...projects].sort().join(',') !== [...user.projects].sort().join(',')) patch.proyectos = projects;
  if (values.vence !== toDateInput(user.expires)) patch.vence = fromDateInput(values.vence);
  // Only what changed of what is known about the person (SC-2026-049); an empty field takes it away.
  const before = personData(userValues(user));
  const changed = Object.entries(personData(values)).filter(([field, value]) => value !== before[/** @type {PersonField} */ (field)]);
  if (!user.service && changed.length) patch.datos = Object.fromEntries(changed);
  return patch;
}
