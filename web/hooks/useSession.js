// @ts-check
import { request } from '../core/api.js';
import { navigate } from '../core/router.js';
import { isPasswordSession } from '../core/session.js';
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
 * How this server signs in to the panel: with user and password when the accounts live in the database
 * (ADR-023), with a pasted token otherwise. A server that does not say (older, or unreachable) takes the token.
 * @returns {Promise<'contrasena' | 'token'>}
 */
export async function signInMode() {
  try {
    const data = await request('GET', '/session', { anonymous: true });
    return data?.modo === 'contrasena' ? 'contrasena' : 'token';
  } catch {
    return 'token';
  }
}

/**
 * Opens a session with user and password and keeps its token for this tab. A temporary password opens
 * one that only changes it (`mustChange`).
 * @param {string} usuario
 * @param {string} contrasena
 * @returns {Promise<PanelUser>}
 */
export async function signInWithPassword(usuario, contrasena) {
  const opened = /** @type {{ token: string, debe_cambiar: boolean, usuario: PanelUser }} */ (
    await request('POST', '/session', { anonymous: true, json: { usuario, contrasena } })
  );
  withStorage((storage) => storage.setItem(TOKEN_KEY, opened.token));
  appStore.set({ session: { token: opened.token, user: opened.usuario, mustChange: opened.debe_cambiar } });
  return opened.usuario;
}

/**
 * Changes the password of the session's owner: the server closes every session of the user and opens
 * a new one, which the panel goes on with.
 * @param {string} actual
 * @param {string} nueva
 */
export async function changePassword(actual, nueva) {
  const opened = /** @type {{ token: string, usuario: PanelUser }} */ (await request('PUT', '/me/contrasena', { json: { actual, nueva } }));
  updateSession({ token: opened.token, user: opened.usuario, mustChange: false });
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

/**
 * «Salir»: on purpose, so nothing waits for the next session (neither the page nor what the forms held).
 * A session opened with a password is also closed on the server, without waiting for its answer.
 */
export function signOut() {
  const session = appStore.get().session;
  if (isPasswordSession(session)) request('DELETE', '/session', { token: session?.token }).catch(() => undefined);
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
