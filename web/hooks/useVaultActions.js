// @ts-check
import { LONG_WAIT_MS, api } from '../core/api.js';
import { plural, shortSha } from '../core/format.js';
import { useAction } from './useAction.js';
import { showToast } from './useToast.js';

/**
 * @typedef {import('../core/types.js').SyncResult} SyncResult
 * @typedef {import('../core/types.js').VaultStatus} VaultStatus
 */

/**
 * The upkeep of the vault: «Sincronizar» confirms now the edits made on the server (Obsidian) without waiting for the
 * quiet period, and «Recargar» reads every file of the vault again, as a restart does. Each says what it did, and then
 * `onDone` asks the page for its data again. Inicio syncs from «Requiere su atención»; Servidor does both
 * (SC-2026-042, D3).
 * @param {() => void} onDone
 */
export function useVaultActions(onDone) {
  const sync = useAction(async () => {
    const result =
      /** @type {SyncResult} */
      (await api.post('/vault/sync', {}, { timeoutMs: LONG_WAIT_MS }));
    const count = result.confirmados.length;
    showToast(
      count
        ? { kind: 'ok', title: 'Ediciones confirmadas', detail: `${plural(count, 'archivo', 'archivos')} en el commit ${shortSha(result.commit)}` }
        : { kind: 'ok', title: 'No había ediciones sin confirmar' },
    );
    onDone();
  });
  const reload = useAction(async () => {
    const result =
      /** @type {VaultStatus} */
      (await api.post('/vault/reload', {}, { timeoutMs: LONG_WAIT_MS }));
    const notLoaded = result.problemas_de_carga.length;
    showToast({
      kind: 'ok',
      title: 'Índice recargado',
      detail: `${plural(result.entradas, 'entrada', 'entradas')}${notLoaded ? `; ${plural(notLoaded, 'nota', 'notas')} sin cargar` : ''}`,
    });
    onDone();
  });
  return { sync, reload };
}
