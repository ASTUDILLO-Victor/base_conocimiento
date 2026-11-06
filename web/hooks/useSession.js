// @ts-check
import { request } from '../core/api.js';
import { navigate } from '../core/router.js';
import { appStore, TOKEN_KEY } from '../core/state.js';
import { useStore } from '../core/store.js';
import { discardDrafts } from './useDraft.js';

/** @typedef {import('../core/state.js').PanelUser} PanelUser */

/** @param {(storage: Storage) => void} action */
function withStorage(action) {
  try {
    action(sessionStorage);
  } catch {
    // Without storage (private window) the session lives only in memory.
  }
}

/**
 * Checks a token against the server (`GET /me`) and, if it belongs to an administrator, keeps it for
 * this tab. The server decides: a token of another role answers 403.
 * @param {string} token
 * @returns {Promise<PanelUser>}
 */
export async function signIn(token) {
  const user = /** @type {PanelUser} */ (await request('GET', '/me', { token }));
  withStorage((storage) => storage.setItem(TOKEN_KEY, token));
  appStore.set({ session: { token, user } });
  return user;
}

/**
 * Brings the session up to date after the administrator changed its own user in the panel: its data,
 * or a renewed token (the previous one stopped working at once, so the session goes on with the new one).
 * @param {Partial<import('../core/state.js').Session>} changes
 */
export function updateSession(changes) {
  const session = appStore.get().session;
  if (!session) return;
  const next = { ...session, ...changes };
  if (changes.token) withStorage((storage) => storage.setItem(TOKEN_KEY, next.token));
  appStore.set({ session: next });
}

/** «Salir»: on purpose, so nothing waits for the next session (neither the page nor what the forms held). */
export function signOut() {
  withStorage((storage) => storage.removeItem(TOKEN_KEY));
  appStore.set({ session: null, signIn: null });
  discardDrafts();
  navigate('/login');
}

/** The token saved in this tab, if any: the panel checks it again when it loads. */
export function savedToken() {
  let token = '';
  withStorage((storage) => {
    token = storage.getItem(TOKEN_KEY) ?? '';
  });
  return token;
}

export function useSession() {
  return useStore(appStore, (state) => state.session);
}

/** Why the login is on screen, when the previous session ended on its own (a 401). */
export function useSignIn() {
  return useStore(appStore, (state) => state.signIn);
}
