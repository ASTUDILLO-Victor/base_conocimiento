// @ts-check
import { api } from '../core/api.js';
import { describeError } from '../core/errors.js';
import { useCallback, useEffect, useState } from '../core/html.js';

/**
 * @template T
 * @typedef {{ data: T | undefined, error: ReturnType<typeof describeError> | null, loading: boolean }} Loaded
 */

/**
 * @template T
 * @typedef {Loaded<T> & { reload: () => void }} ApiState
 */

/**
 * Reads `path` from the administration API when the page appears and every time `path` changes or
 * `reload` is called. While the new answer arrives, the previous data stays on screen; an answer that
 * arrives after `path` changed is discarded. If the answer is an error, the previous data goes away
 * with it: a check that failed must not keep showing the earlier result, nor a table the rows of
 * another filter. With `null` it waits without asking for anything.
 * @template T
 * @param {string | null} path
 * @returns {ApiState<T>}
 */
export function useApi(path) {
  const [state, setState] = useState(/** @type {Loaded<T>} */ ({ data: undefined, error: null, loading: path !== null }));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (path === null) {
      setState((previous) => (previous.loading ? { ...previous, loading: false } : previous));
      return undefined;
    }
    let current = true;
    setState((previous) => ({ ...previous, error: null, loading: true }));
    api.get(path).then(
      (data) => {
        if (current) setState({ data, error: null, loading: false });
      },
      (failure) => {
        if (current) setState({ data: undefined, error: describeError(failure), loading: false });
      },
    );
    return () => {
      current = false;
    };
  }, [path, attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  return { ...state, reload };
}
