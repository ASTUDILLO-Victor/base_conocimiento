// @ts-check
import { ApiError } from './errors.js';
import { navigate } from './router.js';
import { appStore, TOKEN_KEY } from './state.js';

/** The administration API: every request carries the token of the session, and answers `{ ok, data }`. */

const BASE = '/api/admin';

/** A 401 means the token stopped being valid: the session ends and the panel goes back to the login. */
function endSession() {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // Storage may be unavailable (private window); the session in memory is enough.
  }
  appStore.set({ session: null });
  navigate('/login');
}

/**
 * @param {string} method
 * @param {string} path
 * @param {{ json?: unknown, token?: string }} [options] `token` replaces the session's (the login checks one before keeping it).
 * @returns {Promise<any>}
 */
export async function request(method, path, options = {}) {
  const token = options.token ?? appStore.get().session?.token ?? '';
  /** @type {Record<string, string>} */
  const headers = { authorization: `Bearer ${token}` };
  if (options.json !== undefined) headers['content-type'] = 'application/json';
  /** @type {Response} */
  let response;
  try {
    response = await fetch(`${BASE}${path}`, { method, headers, body: options.json === undefined ? undefined : JSON.stringify(options.json) });
  } catch (error) {
    throw new ApiError(0, 'NETWORK', error instanceof Error ? error.message : String(error));
  }
  const payload = await response.json().catch(() => undefined);
  if (response.status === 401) {
    if (!options.token) endSession();
    throw new ApiError(401, 'UNAUTHORIZED', 'El token no es válido, venció o fue revocado');
  }
  if (!response.ok || !payload?.ok) {
    const error = payload?.error ?? {};
    throw new ApiError(response.status, error.code ?? 'INTERNAL', error.message ?? response.statusText, error.details, error.request_id);
  }
  return payload.data;
}

export const api = {
  /** @param {string} path */
  get: (path) => request('GET', path),
  /** @param {string} path @param {unknown} [json] */
  post: (path, json) => request('POST', path, { json: json ?? {} }),
  /** @param {string} path @param {unknown} json */
  patch: (path, json) => request('PATCH', path, { json }),
  /** @param {string} path */
  del: (path) => request('DELETE', path),
};
