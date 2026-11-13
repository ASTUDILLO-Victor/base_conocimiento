// @ts-check
import { ApiError } from './errors.js';
import { expireSession, requirePasswordChange, requireSecondFactor } from './session.js';
import { appStore } from './state.js';

/** The administration API: every request carries the token of the session, and answers `{ ok, data }`. */

const BASE = '/api/admin';

/** @param {string} [token] */
function bearer(token) {
  return `Bearer ${token ?? appStore.get().session?.token ?? ''}`;
}

/** 401s about what was sent (a password, a code), not about the token: the session goes on. */
const SENT_CREDENTIALS = new Set(['INVALID_CREDENTIALS', 'TOTP_REQUIRED']);

/**
 * The data of an answer of the API, or the error it carries. A 401 about the token ends the session
 * (`expireSession`), unless the token was the caller's own (the login checks one before keeping it); a
 * 401 `INVALID_CREDENTIALS` or `TOTP_REQUIRED` is about the password or the code that was sent and
 * the session goes on. A session opened with a temporary password goes to change it
 * (`requirePasswordChange`), and one without the second factor its role requires, to set it up.
 * @param {number} status
 * @param {string} statusText
 * @param {any} payload
 * @param {boolean} sessionToken
 */
function settle(status, statusText, payload, sessionToken) {
  if (status === 401 && !SENT_CREDENTIALS.has(payload?.error?.code)) {
    if (sessionToken) expireSession();
    throw new ApiError(401, 'UNAUTHORIZED', 'El token no es válido, venció o fue revocado');
  }
  if (status === 403 && payload?.error?.code === 'PASSWORD_CHANGE_REQUIRED' && sessionToken) requirePasswordChange();
  if (status === 403 && payload?.error?.code === 'SECOND_FACTOR_REQUIRED' && sessionToken) requireSecondFactor();
  // Node refuses a request line over 16 KB before the API sees it, without a body of its own.
  if (status === 431) throw new ApiError(431, 'TOO_LARGE', 'La dirección de la solicitud es demasiado larga: acorte los textos que la acompañan');
  if (status < 200 || status > 299 || !payload?.ok) {
    const error = payload?.error ?? {};
    throw new ApiError(status, error.code ?? 'INTERNAL', error.message ?? statusText, error.details, error.request_id, error.sugerencia);
  }
  return payload.data;
}

/**
 * @param {string} method
 * @param {string} path
 * @param {{ json?: unknown, token?: string, anonymous?: boolean }} [options] `token` replaces the session's (the login checks one before keeping it); `anonymous` sends none (signing in).
 * @returns {Promise<any>}
 */
export async function request(method, path, options = {}) {
  /** @type {Record<string, string>} */
  const headers = options.anonymous ? {} : { authorization: bearer(options.token) };
  if (options.json !== undefined) headers['content-type'] = 'application/json';
  /** @type {Response} */
  let response;
  try {
    response = await fetch(`${BASE}${path}`, { method, headers, body: options.json === undefined ? undefined : JSON.stringify(options.json) });
  } catch (error) {
    throw new ApiError(0, 'NETWORK', error instanceof Error ? error.message : String(error));
  }
  const payload = await response.json().catch(() => undefined);
  return settle(response.status, response.statusText, payload, !options.token && !options.anonymous);
}

/**
 * Sends a file as the raw body (`application/octet-stream`); the API takes the rest in the query.
 * It uses XMLHttpRequest, the only way a browser tells how much of a body went out.
 * @param {string} path
 * @param {Blob} file
 * @param {(sent: number, total: number) => void} onProgress
 * @param {AbortSignal} [signal] Aborting it cancels the upload.
 * @returns {Promise<any>}
 */
export function upload(path, file, onProgress, signal) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${BASE}${path}`);
    xhr.setRequestHeader('authorization', bearer());
    xhr.setRequestHeader('content-type', 'application/octet-stream');
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded, event.total);
    };
    xhr.onload = () => {
      let payload;
      try {
        payload = JSON.parse(xhr.responseText);
      } catch {
        payload = undefined;
      }
      try {
        resolve(settle(xhr.status, xhr.statusText, payload, true));
      } catch (error) {
        reject(error);
      }
    };
    xhr.onerror = () => reject(new ApiError(0, 'NETWORK', 'Se cortó la conexión mientras se enviaba el archivo'));
    xhr.onabort = () => reject(new ApiError(0, 'ABORTED', 'Se canceló el envío del archivo'));
    signal?.addEventListener('abort', () => xhr.abort());
    xhr.send(file);
  });
}

/**
 * A file the API serves (the original of a document): its bytes, the name it had and whether it still
 * matches the fingerprint recorded when it was registered (`X-Kb-Integro`).
 * @param {string} path
 * @returns {Promise<{ blob: Blob, disposition: string, integro: boolean }>}
 */
export async function download(path) {
  /** @type {Response} */
  let response;
  try {
    response = await fetch(`${BASE}${path}`, { headers: { authorization: bearer() } });
  } catch (error) {
    throw new ApiError(0, 'NETWORK', error instanceof Error ? error.message : String(error));
  }
  if (!response.ok) settle(response.status, response.statusText, await response.json().catch(() => undefined), true);
  return {
    blob: await response.blob(),
    disposition: response.headers.get('content-disposition') ?? '',
    integro: response.headers.get('x-kb-integro') !== 'false',
  };
}

export const api = {
  /** @param {string} path */
  get: (path) => request('GET', path),
  /** @param {string} path @param {unknown} [json] */
  post: (path, json) => request('POST', path, { json: json ?? {} }),
  /** @param {string} path @param {unknown} json */
  patch: (path, json) => request('PATCH', path, { json }),
  /** @param {string} path @param {unknown} json */
  put: (path, json) => request('PUT', path, { json }),
  /** @param {string} path */
  del: (path) => request('DELETE', path),
  upload,
  download,
};
