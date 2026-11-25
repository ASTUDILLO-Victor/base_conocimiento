// @ts-check
import { api } from '../core/api.js';
import { describeError } from '../core/errors.js';
import { html, useState } from '../core/html.js';
import { ConfirmDialog } from '../components/molecules/ConfirmDialog.js';
import { graphKey } from '../components/organisms/GraphsOverview.js';
import { showToast } from './useToast.js';

/** @typedef {import('../core/types.js').GraphRow} GraphRow */

/**
 * The administrator's actions on a graph: «rebuild now» (the builder takes it in its next minute) and
 * removing it, after asking. `dialog` is the confirmation to put on the page; `done` reloads what it shows.
 * @param {() => void} done
 */
export function useGraphActions(done) {
  const [busyKey, setBusyKey] = useState(/** @type {string | undefined} */ (undefined));
  const [removing, setRemoving] = useState(/** @type {GraphRow | null} */ (null));
  const [busy, setBusy] = useState(false);

  /** @param {GraphRow} row */
  const rebuild = async (row) => {
    setBusyKey(graphKey(row));
    try {
      await api.post('/graphs/rebuild', { project: row.proyecto, repositorio: row.repo });
      showToast({ kind: 'ok', title: 'Reconstrucción pedida', detail: `${row.repo} queda en cola: el constructor la toma en su próximo minuto.` });
      done();
    } catch (failure) {
      const { title, detail, requestId } = describeError(failure);
      showToast({ kind: 'error', title, detail, reference: requestId });
    } finally {
      setBusyKey(undefined);
    }
  };

  const remove = async () => {
    if (!removing) return;
    setBusy(true);
    try {
      const query = new URLSearchParams({ project: removing.proyecto, repositorio: removing.repo, rama: removing.rama });
      await api.del(`/graphs?${query}`);
      showToast({
        kind: 'ok',
        title: 'Grafo borrado',
        detail: `${removing.repo} en ${removing.rama}: el próximo envío del constructor lo trae de nuevo si sigue activo.`,
      });
      setRemoving(null);
      done();
    } catch (failure) {
      const { title, detail, requestId } = describeError(failure);
      showToast({ kind: 'error', title, detail, reference: requestId });
    } finally {
      setBusy(false);
    }
  };

  const dialog = html`<${ConfirmDialog}
    id="borrar-grafo"
    open=${removing !== null}
    title="¿Borrar este grafo?"
    description=${
      removing
        ? `Se borra el grafo de ${removing.repo} en la rama ${removing.rama} del proyecto ${removing.proyecto}. Los agentes dejan de consultarlo hasta que el constructor envíe otro.`
        : ''
    }
    confirmLabel="Borrar"
    tone="danger"
    busy=${busy}
    onConfirm=${remove}
    onCancel=${() => setRemoving(null)}
  />`;

  return { busyKey, rebuild, askRemove: setRemoving, dialog };
}
