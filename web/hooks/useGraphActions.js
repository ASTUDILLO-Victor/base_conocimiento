// @ts-check
import { api } from '../core/api.js';
import { describeError } from '../core/errors.js';
import { html, useState } from '../core/html.js';
import { ConfirmDialog } from '../components/molecules/ConfirmDialog.js';
import { graphKey } from '../components/organisms/GraphsOverview.js';
import { showToast } from './useToast.js';

/** @typedef {import('../core/types.js').GraphRow} GraphRow */

/**
 * The administrator's actions on the graphs: «update now» of a repository or of a whole project (SC-2026-013: the
 * builder asks GitLab in its next minute and builds only what moved), «rebuild from scratch», and removing a graph,
 * after asking. `dialog` is the confirmation to put on the page; `done` reloads what it shows.
 * @param {() => void} done
 */
export function useGraphActions(done) {
  const [busyKey, setBusyKey] = useState(/** @type {string | undefined} */ (undefined));
  const [removing, setRemoving] = useState(/** @type {GraphRow | null} */ (null));
  const [busy, setBusy] = useState(false);

  /**
   * @param {string} key what is busy meanwhile
   * @param {{ project: string, repositorio?: string, modo: 'actualizar' | 'reconstruir' }} body
   * @param {{ title: string, detail: string }} toast
   */
  const ask = async (key, body, toast) => {
    setBusyKey(key);
    try {
      await api.post('/graphs/rebuild', body);
      showToast({ kind: 'ok', ...toast });
      done();
    } catch (failure) {
      const { title, detail, requestId } = describeError(failure);
      showToast({ kind: 'error', title, detail, reference: requestId });
    } finally {
      setBusyKey(undefined);
    }
  };

  /** @param {GraphRow} row */
  const update = (row) =>
    ask(
      graphKey(row),
      { project: row.proyecto, repositorio: row.repo, modo: 'actualizar' },
      { title: 'Actualización pedida', detail: `${row.repo}: el constructor pregunta a GitLab en su próximo minuto y construye solo si cambió.` },
    );

  /** @param {GraphRow} row */
  const rebuild = (row) =>
    ask(
      graphKey(row),
      { project: row.proyecto, repositorio: row.repo, modo: 'reconstruir' },
      { title: 'Reconstrucción pedida', detail: `${row.repo} se construye de cero: el constructor lo toma en su próximo minuto.` },
    );

  /** Every active repository of a project. @param {string} project */
  const updateProject = (project) =>
    ask(
      `proyecto:${project}`,
      { project, modo: 'actualizar' },
      { title: 'Actualización pedida', detail: `Todos los repositorios de ${project}: el constructor pregunta a GitLab en su próximo minuto.` },
    );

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

  return { busyKey, update, rebuild, updateProject, askRemove: setRemoving, dialog };
}
