// @ts-check
import { api } from '../core/api.js';
import { describeError } from '../core/errors.js';
import { html, useState } from '../core/html.js';
import { ConfirmDialog } from '../components/molecules/ConfirmDialog.js';
import { showToast } from './useToast.js';

/**
 * @typedef {import('../core/types.js').BuilderProcess} BuilderProcess
 * @typedef {import('../core/types.js').ProcessAction} ProcessAction
 */

/** What each action says when it worked. @type {Record<ProcessAction, (view: BuilderProcess) => { title: string, detail: string }>} */
const DONE = {
  encender: (view) => ({
    title: 'Constructor encendido',
    detail: `Corre como el proceso ${view.pid ?? '—'} y empieza su primer ciclo ahora; el servidor lo arranca solo cada vez que se levanta.`,
  }),
  detener: () => ({ title: 'Constructor detenido', detail: 'Los grafos dejan de renovarse hasta que lo encienda otra vez.' }),
  reiniciar: (view) => ({ title: 'Constructor reiniciado', detail: `Corre otra vez, como el proceso ${view.pid ?? '—'}.` }),
};

/**
 * The administrator's actions on the builder the server runs (SC-2026-010): «Encender» and «Reiniciar» at once,
 * «Detener» after asking, because the graphs stop being renewed. `dialog` is the confirmation to put on the page.
 * @param {() => void} done
 */
export function useBuilderProcessActions(done) {
  const [busy, setBusy] = useState(/** @type {ProcessAction | undefined} */ (undefined));
  const [asking, setAsking] = useState(false);

  /** @param {ProcessAction} action */
  const run = async (action) => {
    setBusy(action);
    try {
      /** @type {BuilderProcess} */
      const view = await api.post('/graphs/builder/process', { accion: action });
      if (view.estado === 'fallo') showToast({ kind: 'error', title: 'El constructor no arrancó', detail: view.mensaje ?? '' });
      else showToast({ kind: 'ok', ...DONE[action](view) });
      done();
    } catch (failure) {
      const { title, detail, requestId } = describeError(failure);
      showToast({ kind: 'error', title, detail, reference: requestId });
    } finally {
      setBusy(undefined);
      setAsking(false);
    }
  };

  /** @param {ProcessAction} action */
  const act = (action) => {
    if (action === 'detener') setAsking(true);
    else void run(action);
  };

  const dialog = html`<${ConfirmDialog}
    id="detener-constructor"
    open=${asking}
    title="¿Detener el constructor?"
    description="Corta lo que esté construyendo y los grafos dejan de renovarse desde GitLab hasta que lo encienda otra vez. Tampoco arranca al levantar el servidor."
    confirmLabel="Detener"
    tone="danger"
    busy=${busy === 'detener'}
    onConfirm=${() => run('detener')}
    onCancel=${() => setAsking(false)}
  />`;

  return { busy, act, dialog };
}
