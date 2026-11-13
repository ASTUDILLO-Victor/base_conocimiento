// @ts-check
import { currentPath, navigate, setLeaveGuard } from './router.js';
import { appStore, TOKEN_KEY } from './state.js';

/** Days before its expiry from which the panel warns about the token of the session, as the server does for the MCP (`TOKEN_NOTICE_DAYS`). */
export const TOKEN_NOTICE_DAYS = 14;
const DAY_MS = 86_400_000;

/**
 * The token stopped working (a 401: it expired, was renewed or was revoked): the session ends and the
 * panel goes back to the login without asking first, since nothing can go on without a session. It
 * remembers the page and the person, so that signing in again as the same person goes back there, with
 * what the forms held (`useDraft`).
 */
export function expireSession() {
  const user = appStore.get().session?.user.user;
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage may be unavailable (private window); the session in memory is enough.
  }
  setLeaveGuard(null);
  appStore.set({ session: null, signIn: { reason: 'expired', returnTo: currentPath(), user } });
  navigate('/login');
}

/** The token of a session opened with user and password (ADR-023), not a pasted personal token. */
export const PASSWORD_SESSION_PREFIX = 'kbp_';

/**
 * Whether the session was opened with a password: then the accounts live in the database, there is a
 * «Mi cuenta» page, and a renewed personal token never becomes the panel's.
 * @param {{ token: string } | null | undefined} session
 */
export function isPasswordSession(session) {
  return Boolean(session?.token.startsWith(PASSWORD_SESSION_PREFIX));
}

/** The server said the session holds a temporary password: nothing else goes on until it is changed. */
export function requirePasswordChange() {
  const session = appStore.get().session;
  if (session && !session.mustChange) appStore.set({ session: { ...session, mustChange: true } });
  navigate('/cuenta');
}

/** The server said the role of the session needs a second factor it does not have: it is set up before anything else. */
export function requireSecondFactor() {
  const session = appStore.get().session;
  if (session && !session.mustEnroll) appStore.set({ session: { ...session, mustEnroll: true } });
  navigate('/cuenta');
}

/**
 * What the panel says about the token of the session near its end: the same whole days the server
 * counts for the MCP (`tokenNotice` of `src/service/health.ts`), from `TOKEN_NOTICE_DAYS` on.
 * @param {string | undefined} expires
 * @param {number} now
 * @returns {string | undefined}
 */
export function tokenNotice(expires, now) {
  if (!expires) return undefined;
  const days = Math.floor((Date.parse(expires) - now) / DAY_MS);
  if (days > TOKEN_NOTICE_DAYS) return undefined;
  return `Su token vence ${days <= 0 ? 'hoy' : `en ${days} día(s)`}`;
}
