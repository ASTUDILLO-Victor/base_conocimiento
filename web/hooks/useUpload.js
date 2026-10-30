// @ts-check
import { api } from '../core/api.js';
import { ApiError, describeError } from '../core/errors.js';
import { useEffect, useRef, useState } from '../core/html.js';

/**
 * @typedef {{ id: string, titulo: string }} Similar
 * @typedef {{ error: ReturnType<typeof describeError>, similar: Similar[] }} UploadFailure
 */

/** The entries the server said are the same file (`details.similar`). @param {unknown} error */
function similarOf(error) {
  const details = error instanceof ApiError ? /** @type {{ similar?: unknown } | null | undefined} */ (error.details) : undefined;
  const items = Array.isArray(details?.similar) ? details.similar : [];
  return items.filter((item) => typeof item?.id === 'string').map((item) => ({ id: String(item.id), titulo: String(item.titulo ?? '') }));
}

/**
 * Sending a file to the API with its progress (`sent` of `total` bytes). If the server rejects it,
 * `failure` keeps the error for the form, with the documents that already hold the same file.
 * `abort` stops an upload on its way, and so does leaving the page; `send` answers undefined then.
 * @returns {{
 *   busy: boolean,
 *   progress: { sent: number, total: number } | null,
 *   failure: UploadFailure | null,
 *   clear: () => void,
 *   abort: () => void,
 *   send: (path: string, file: Blob) => Promise<any>,
 * }}
 */
export function useUpload() {
  const [progress, setProgress] = useState(/** @type {{ sent: number, total: number } | null} */ (null));
  const [failure, setFailure] = useState(/** @type {UploadFailure | null} */ (null));
  const controller = useRef(/** @type {AbortController | null} */ (null));
  const mounted = useRef(true);

  useEffect(
    () => () => {
      mounted.current = false;
      controller.current?.abort();
    },
    [],
  );

  /** @param {string} path @param {Blob} file */
  const send = async (path, file) => {
    const current = new AbortController();
    controller.current = current;
    setFailure(null);
    setProgress({ sent: 0, total: file.size });
    try {
      return await api.upload(path, file, (sent, total) => setProgress({ sent, total }), current.signal);
    } catch (error) {
      if (mounted.current && !current.signal.aborted) setFailure({ error: describeError(error), similar: similarOf(error) });
      return undefined;
    } finally {
      controller.current = null;
      if (mounted.current) setProgress(null);
    }
  };

  return { busy: progress !== null, progress, failure, clear: () => setFailure(null), abort: () => controller.current?.abort(), send };
}
