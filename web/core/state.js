// @ts-check
import { createStore } from './store.js';

/**
 * @typedef {import('./types.js').PanelUser} PanelUser
 * @typedef {{ token: string, user: PanelUser, mustChange?: boolean, mustEnroll?: boolean }} Session `mustChange`: opened with a temporary password, it only changes it; `mustEnroll`: its role requires a second factor it has not set up, it only sets it up.
 * @typedef {{ id: number, kind: 'ok' | 'error', title: string, detail?: string, reference?: string }} Toast
 * @typedef {{ reason: 'expired', returnTo: string, user?: string }} SignIn Why the login is on screen: the session ended on `returnTo`, while `user` was signed in.
 * @typedef {{ session: Session | null, signIn: SignIn | null, toasts: Toast[] }} PanelState
 */

/** The state several parts of the panel share: who is signed in, why the login asks again, and the notices on screen. */
export const appStore = createStore(/** @type {PanelState} */ ({ session: null, signIn: null, toasts: [] }));

/** The token lives in this tab only: closing it signs the administrator out. */
export const TOKEN_KEY = 'kb.panel.token';
