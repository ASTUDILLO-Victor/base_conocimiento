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
