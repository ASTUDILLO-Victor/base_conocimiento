// @ts-check
import { createStore } from './store.js';

/**
 * @typedef {{ user: string, name: string, email: string, role: string, projects: string[], expires: string, active: boolean }} PanelUser
 * @typedef {{ token: string, user: PanelUser }} Session
 * @typedef {{ id: number, kind: 'ok' | 'error', title: string, detail?: string }} Toast
 * @typedef {{ session: Session | null, toasts: Toast[] }} PanelState
 */

/** The state several parts of the panel share: who is signed in and the notices on screen. */
export const appStore = createStore(/** @type {PanelState} */ ({ session: null, toasts: [] }));

/** The token lives in this tab only: closing it signs the administrator out. */
export const TOKEN_KEY = 'kb.panel.token';
