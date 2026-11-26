// @ts-check
import { api } from '../core/api.js';
import { describeError } from '../core/errors.js';
import { toCredentialBody, toCredentialChange } from '../core/graphs.js';
import { html, useState } from '../core/html.js';
import { ConfirmDialog } from '../components/molecules/ConfirmDialog.js';
import { showToast } from './useToast.js';

/**
 * @typedef {import('../core/types.js').GitlabCredential} GitlabCredential
 * @typedef {import('../core/graphs.js').CredentialValues} CredentialValues
 */

/**
 * The administrator's actions on the GitLab credentials of the builder (SC-2026-011): loading, replacing the token
 * and, after asking, removing. Each one reports whether it worked, so the form empties the token only then.
 * @param {() => void} done
 */
export function useCredentialActions(done) {
  const [busy, setBusy] = useState(/** @type {string | undefined} */ (undefined));
  const [removing, setRemoving] = useState(/** @type {GitlabCredential | null} */ (null));

  /** @param {string} key @param {() => Promise<unknown>} call @param {{ title: string, detail: string }} message */
  const attempt = async (key, call, message) => {
    setBusy(key);
    try {
      await call();
      showToast({ kind: 'ok', ...message });
      done();
      return true;
    } catch (failure) {
      const { title, detail, requestId } = describeError(failure);
      showToast({ kind: 'error', title, detail, reference: requestId });
      return false;
    } finally {
      setBusy(undefined);
    }
  };

  /** @param {CredentialValues} values */
  const add = (values) =>
    attempt('nueva', () => api.post('/graphs/credentials', toCredentialBody(values)), {
      title: 'Credencial cargada',
      detail: 'El constructor la recibe ahora y la prueba con GitLab en su próximo minuto.',
    });

  /** @param {GitlabCredential} credential @param {CredentialValues} values */
  const replace = (credential, values) =>
    attempt(credential.id, () => api.put(`/graphs/credentials/${encodeURIComponent(credential.id)}`, toCredentialChange(values)), {
      title: 'Token reemplazado',
      detail: `${credential.alcance}: el constructor usa el nuevo desde su próxima llamada a GitLab.`,
    });

  const remove = async () => {
    if (!removing) return;
    const credential = removing;
    if (
      await attempt(credential.id, () => api.del(`/graphs/credentials/${encodeURIComponent(credential.id)}`), {
        title: 'Credencial quitada',
        detail: `${credential.alcance}: sus repositorios no se traen hasta que otra credencial los cubra.`,
      })
    ) {
      setRemoving(null);
    }
  };

  const dialog = html`<${ConfirmDialog}
    id="quitar-credencial"
    open=${removing !== null}
    title="¿Quitar esta credencial?"
    description=${
      removing
        ? `Se borra la credencial de ${removing.alcance}. ${removing.repos.length} repositorio(s) dejan de traerse de GitLab hasta que otra los cubra. El token sigue vigente en GitLab: revóquelo ahí si ya no se usa.`
        : ''
    }
    confirmLabel="Quitar"
    tone="danger"
    busy=${removing !== null && busy === removing.id}
    onConfirm=${remove}
    onCancel=${() => setRemoving(null)}
  />`;

  return { busy, add, replace, askRemove: setRemoving, dialog };
}
