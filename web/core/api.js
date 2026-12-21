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
 * When the person last clicked or typed in the panel (SC-2026-016). Every request says how long ago it was, so the
 * server keeps a session alive while someone uses it, and not because a page left open asks again on its own.
 */
let lastInteraction = Date.now();

/** Notes the clicks and keys of the person; the panel calls it once, when it starts. @param {EventTarget} target */
export function watchInteraction(target) {
  const note = () => {
    lastInteraction = Date.now();
  };
  target.addEventListener('pointerdown', note, true);
  target.addEventListener('keydown', note, true);
}

/** Seconds since the person last clicked or typed. */
export function idleSeconds(now = Date.now()) {
  return Math.max(0, Math.floor((now - lastInteraction) / 1000));
}

/**
 * Who asks the person for the code of the second factor when an operation of high risk needs a recent
 * confirmation (SC-2026-016): it answers true once the session is confirmed, false when the person gives up.
 * @type {(() => Promise<boolean>) | undefined}
 */
let confirmer;

/** @param {(() => Promise<boolean>) | undefined} ask */
export function setConfirmer(ask) {
  confirmer = ask;
}

/** Confirms the session with the code of the second factor (SC-2026-016): for five minutes, it may do what is of high risk. @param {string} code */
export function confirmSession(code) {
  return request('POST', '/me/confirmar', { json: { codigo: code.trim() } });
}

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
 * A request to the API. An operation of high risk that answers `CONFIRMATION_REQUIRED` (SC-2026-016) asks the person
 * for the code of the second factor and, once the session is confirmed, goes again with the same body; if the person
 * gives up, the refusal stays.
 * @param {string} method
 * @param {string} path
 * @param {{ json?: unknown, token?: string, anonymous?: boolean, timeoutMs?: number }} [options] `token` replaces the session's (the login checks one before keeping it); `anonymous` sends none (signing in); `timeoutMs`, a wait other than 30 s.
 * @returns {Promise<any>}
 */
export async function request(method, path, options = {}) {
  try {
    return await send(method, path, options);
  } catch (error) {
    const confirmable = error instanceof ApiError && error.code === 'CONFIRMATION_REQUIRED' && !options.anonymous && !options.token;
    if (!confirmable || !confirmer || !(await confirmer())) throw error;
    return send(method, path, options);
  }
}

/** How long the panel waits for an answer (SC-2026-041), unless a request says another time. */
export const REQUEST_TIMEOUT_MS = 30_000;
/** For what reads the whole vault again (Salud's «Actualizar», a sync or a reload asked by hand): five minutes. */
export const LONG_WAIT_MS = 5 * 60_000;

/**
 * @param {string} method
 * @param {string} path
 * @param {{ json?: unknown, token?: string, anonymous?: boolean, timeoutMs?: number }} options
 * @returns {Promise<any>}
 */
async function send(method, path, options) {
  /** @type {Record<string, string>} */
  const headers = options.anonymous ? {} : { authorization: bearer(options.token), 'x-kb-inactivo': String(idleSeconds()) };
  if (options.json !== undefined) headers['content-type'] = 'application/json';
  const timeout = options.timeoutMs ?? REQUEST_TIMEOUT_MS;
  /** @type {Response} */
  let response;
  try {
    response = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: options.json === undefined ? undefined : JSON.stringify(options.json),
      signal: AbortSignal.timeout(timeout),
    });
  } catch (error) {
    // A server that does not answer is said as such: the page stops waiting instead of spinning for good.
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new ApiError(
        0,
        'TIMEOUT',
        `El servidor no respondió en ${Math.round(timeout / 1000)} s: se dejó de esperar. Vuelva a intentarlo; si sigue, avise al administrador.`,
      );
    }
    throw new ApiError(0, 'NETWORK', error instanceof Error ? error.message : String(error));
  }
  const payload = await response.json().catch(() => undefined);
  return settle(response.status, response.statusText, payload, !options.token && !options.anonymous);
}

/**
 * Sends a file as the raw body (`application/octet-stream`); the API takes the rest in the query. An upload of high
 * risk that answers `CONFIRMATION_REQUIRED` (importing the map of the database, SC-2026-030) asks for the code of the
 * second factor, as `request` does, and sends the file again.
 * @param {string} path
 * @param {Blob} file
 * @param {(sent: number, total: number) => void} onProgress
 * @param {AbortSignal} [signal] Aborting it cancels the upload.
 * @returns {Promise<any>}
 */
export async function upload(path, file, onProgress, signal) {
  try {
    return await sendFile(path, file, onProgress, signal);
  } catch (error) {
    const confirmable = error instanceof ApiError && error.code === 'CONFIRMATION_REQUIRED';
    if (!confirmable || !confirmer || !(await confirmer())) throw error;
    return sendFile(path, file, onProgress, signal);
  }
}

/**
 * It uses XMLHttpRequest, the only way a browser tells how much of a body went out.
 * @param {string} path
 * @param {Blob} file
 * @param {(sent: number, total: number) => void} onProgress
 * @param {AbortSignal} [signal]
 * @returns {Promise<any>}
 */
function sendFile(path, file, onProgress, signal) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${BASE}${path}`);
    xhr.setRequestHeader('authorization', bearer());
    xhr.setRequestHeader('x-kb-inactivo', String(idleSeconds()));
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
    response = await fetch(`${BASE}${path}`, { headers: { authorization: bearer(), 'x-kb-inactivo': String(idleSeconds()) } });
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
  /** @param {string} path @param {{ timeoutMs?: number }} [options] A longer wait, where the server waits for another process. */
  get: (path, options = {}) => request('GET', path, options),
  /** @param {string} path @param {unknown} [json] @param {{ timeoutMs?: number }} [options] */
  post: (path, json, options = {}) => request('POST', path, { json: json ?? {}, ...options }),
  /** @param {string} path @param {unknown} json */
  patch: (path, json) => request('PATCH', path, { json }),
  /** @param {string} path @param {unknown} json */
  put: (path, json) => request('PUT', path, { json }),
  /** @param {string} path */
  del: (path) => request('DELETE', path),
  upload,
  download,
};
