// @ts-check
import { appStore } from '../core/state.js';
import { useStore } from '../core/store.js';

/** @typedef {import('../core/state.js').Toast} Toast */

const VISIBLE_MS = 6000;
let nextId = 1;

/**
 * Shows a notice. A confirmation goes away after a few seconds; an error stays until the administrator
 * closes it, so it is not missed.
 * @param {Omit<Toast, 'id'>} toast
 */
export function showToast(toast) {
  const id = nextId++;
  appStore.set((state) => ({ toasts: [...state.toasts, { ...toast, id }] }));
  if (toast.kind !== 'error') setTimeout(() => dismissToast(id), VISIBLE_MS);
}

/** @param {number} id */
export function dismissToast(id) {
  appStore.set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) }));
}

export function useToasts() {
  return useStore(appStore, (state) => state.toasts);
}
