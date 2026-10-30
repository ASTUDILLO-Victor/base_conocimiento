// @ts-check
import { describeError } from '../core/errors.js';
import { useState } from '../core/html.js';
import { showToast } from './useToast.js';

/**
 * An action of the administrator, such as a button that writes: `busy` is true while it runs; if it
 * fails, the error appears as a notice (with its reference in the audit trail) and `run` answers
 * undefined.
 * @template {unknown[]} A
 * @template R
 * @param {(...args: A) => Promise<R>} action
 * @returns {{ busy: boolean, run: (...args: A) => Promise<R | undefined> }}
 */
export function useAction(action) {
  const [busy, setBusy] = useState(false);
  /** @param {A} args */
  const run = async (...args) => {
    setBusy(true);
    try {
      return await action(...args);
    } catch (failure) {
      const { title, detail, requestId } = describeError(failure);
      showToast({ kind: 'error', title, detail, reference: requestId });
      return undefined;
    } finally {
      setBusy(false);
    }
  };
  return { busy, run };
}
