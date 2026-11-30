// @ts-check

const DATE = new Intl.DateTimeFormat('es', { dateStyle: 'medium' });
const DATE_TIME = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeStyle: 'short' });
const TIMESTAMP = new Intl.DateTimeFormat('es', { dateStyle: 'short', timeStyle: 'medium' });
const MONTH = new Intl.DateTimeFormat('es', { month: 'long', year: 'numeric' });

const ROLES = { lector: 'Lector', contribuidor: 'Contribuidor', revisor: 'Revisor', admin: 'Administrador' };

/** @param {string | undefined} iso */
export function formatDate(iso) {
  return iso ? DATE.format(new Date(iso)) : '—';
}

/** @param {string | undefined} iso */
export function formatDateTime(iso) {
  return iso ? DATE_TIME.format(new Date(iso)) : '—';
}

/**
 * A day of the vault (`AAAA-MM-DD`, as notes write `creado` or `actualizado`): it is read as that local
 * day, not as midnight UTC, which west of Greenwich would show the day before.
 * @param {unknown} day
 */
export function formatDay(day) {
  const parts = typeof day === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(day) : null;
  if (!parts) return typeof day === 'string' && day ? day : '—';
  return DATE.format(new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])));
}

/** With seconds, as the audit trail needs. @param {string | undefined} iso */
export function formatTimestamp(iso) {
  return iso ? TIMESTAMP.format(new Date(iso)) : '—';
}

/** `2026-10` as «octubre de 2026». @param {string} month `AAAA-MM` */
export function formatMonth(month) {
  const [year, number] = month.split('-').map(Number);
  return year && number ? MONTH.format(new Date(year, number - 1, 1)) : month;
}

/** `1 entrada`, `3 entradas`. @param {number} count @param {string} one @param {string} many */
export function plural(count, one, many) {
  return `${count} ${count === 1 ? one : many}`;
}

/** The backup codes of the second factor still unused, as a sentence: «Le quedan 3 códigos de respaldo». @param {number} count */
export function backupCodesLeft(count) {
  return `Le ${count === 1 ? 'queda' : 'quedan'} ${plural(count, 'código de respaldo', 'códigos de respaldo')}`;
}

/** The first characters of a commit, enough to find it with `git show`. @param {string | undefined} sha */
export function shortSha(sha) {
  return sha ? sha.slice(0, 7) : '—';
}

/**
 * What code the server runs, in a line: its version, the commit its folder stood on when it started and,
 * when files there were not committed, that what runs is not exactly that commit.
 * @param {import('./types.js').CodeVersion | undefined} code Absent when the server does not say it.
 */
export function codeSummary(code) {
  if (!code) return '—';
  if (!code.commit) return `kb-mcp ${code.kb_mcp}, sin commit que mostrar${code.problema ? ` (${code.problema})` : ''}`;
  const pending = code.sin_confirmar
    ? `; ${plural(code.sin_confirmar, 'archivo sin confirmar', 'archivos sin confirmar')}: lo que corre no es exactamente ese commit`
    : '';
  return `kb-mcp ${code.kb_mcp}, commit ${shortSha(code.commit)} (${code.rama ? `rama ${code.rama}` : 'sin rama'})${pending}`;
}

/** @param {string} role */
export function roleLabel(role) {
  return ROLES[/** @type {keyof typeof ROLES} */ (role)] ?? role;
}

/**
 * The role of a user, and whether it is a service account (ADR-023): a script that enters only with its token.
 * @param {{ role: string, service?: boolean }} user
 */
export function accountRoleLabel(user) {
  return user.service ? `${roleLabel(user.role)} · cuenta de servicio` : roleLabel(user.role);
}

/** @param {string[]} projects Project codes, or `['*']` for every project. */
export function projectsLabel(projects) {
  return projects.includes('*') ? 'Todos' : projects.join(', ');
}

/** @param {number} value */
function twoDigits(value) {
  return String(value).padStart(2, '0');
}

/**
 * The local day of `iso` as `AAAA-MM-DD`, the value of an `<input type="date">`.
 * @param {string} iso
 */
export function toDateInput(iso) {
  const date = new Date(iso);
  return `${date.getFullYear()}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;
}

/**
 * The last second of a local day (`AAAA-MM-DD`) as ISO 8601: a token that expires "on the 26th" works
 * all that day.
 * @param {string} day
 */
export function fromDateInput(day) {
  return new Date(`${day}T23:59:59`).toISOString();
}
