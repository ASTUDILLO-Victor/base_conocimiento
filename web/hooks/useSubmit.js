// @ts-check
import { describeError, fieldErrors, similarEntries } from '../core/errors.js';
import { useState } from '../core/html.js';

/**
 * @typedef {{ error: ReturnType<typeof describeError>, fields: Record<string, string>, similar: Array<{ id: string, titulo: string }> }} Failure
 */

/**
 * Sending a form: `busy` while it runs, and if the server rejects it, `failure` keeps the error for
 * the form (its title, the problems by field and the similar entries it found), instead of a notice. `send` answers undefined then.
 * @template {unknown[]} A
 * @template R
 * @param {(...args: A) => Promise<R>} send
 * @param {(error: unknown, failure: Failure) => Failure} [explain] Adjusts the failure of this form (a title, a field).
 * @returns {{ busy: boolean, failure: Failure | null, clear: () => void, submit: (...args: A) => Promise<R | undefined> }}
 */
export function useSubmit(send, explain = (_error, failure) => failure) {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState(/** @type {Failure | null} */ (null));
  /** @param {A} args */
  const submit = async (...args) => {
    setBusy(true);
    setFailure(null);
    try {
      return await send(...args);
    } catch (error) {
      setFailure(explain(error, { error: describeError(error), fields: fieldErrors(error), similar: similarEntries(error) }));
      return undefined;
    } finally {
      setBusy(false);
    }
  };
  return { busy, failure, clear: () => setFailure(null), submit };
}
