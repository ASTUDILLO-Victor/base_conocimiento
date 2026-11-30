// @ts-check
import { confirmSession } from '../../core/api.js';
import { describeError } from '../../core/errors.js';
import { html, useState } from '../../core/html.js';
import { appStore } from '../../core/state.js';
import { useStore } from '../../core/store.js';
import { Input } from '../atoms/Input.js';
import { ConfirmDialog } from '../molecules/ConfirmDialog.js';
import { Field } from '../molecules/Field.js';

/**
 * Opens the dialog that asks for the code of the second factor and answers whether the session got confirmed. The
 * panel hands it to the API (`setConfirmer`): an operation of high risk that answers `CONFIRMATION_REQUIRED` waits for
 * it and, once confirmed, goes again (SC-2026-016).
 * @returns {Promise<boolean>}
 */
export function askConfirmation() {
  return new Promise((resolve) => appStore.set({ confirmation: { resolve } }));
}

/**
 * The dialog of `askConfirmation`. A wrong code, or one already used, shows here and the person tries again; the
 * confirmation lasts five minutes. Cancelling leaves the operation refused.
 */
export function SessionConfirmation() {
  const pending = useStore(appStore, (state) => state.confirmation);
  const [code, setCode] = useState('');
  const [error, setError] = useState(/** @type {string | undefined} */ (undefined));
  const [busy, setBusy] = useState(false);

  /** @param {boolean} confirmed */
  const close = (confirmed) => {
    pending?.resolve(confirmed);
    appStore.set({ confirmation: null });
    setCode('');
    setError(undefined);
  };
  const confirm = async () => {
    if (!code.trim()) {
      setError('Escriba el código.');
      return;
    }
    setBusy(true);
    try {
      await confirmSession(code);
      close(true);
    } catch (failure) {
      const { title, detail } = describeError(failure);
      setError(detail ? `${title}: ${detail}` : title);
    } finally {
      setBusy(false);
    }
  };

  return html`<${ConfirmDialog}
    id="confirmar-sesion"
    open=${pending !== null}
    title="Confirme que es usted"
    description="Esta operación es de alto riesgo: escriba el código de su segundo factor. La confirmación vale 5 minutos."
    confirmLabel="Confirmar"
    busy=${busy}
    onConfirm=${confirm}
    onCancel=${() => close(false)}
  >
    <${Field}
      id="confirmar-codigo"
      label="Código de verificación"
      hint="Los 6 números de su aplicación de autenticación, o uno de sus códigos de respaldo."
      error=${error}
    >
      <${Input} id="confirmar-codigo" value=${code} onInput=${setCode} autocomplete="one-time-code" maxLength=${12} describedBy="confirmar-codigo-hint" required autofocus />
    <//>
  <//>`;
}
