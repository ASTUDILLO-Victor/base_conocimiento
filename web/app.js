// @ts-check
import { Button } from './components/atoms/Button.js';
import { Spinner } from './components/atoms/Spinner.js';
import { ErrorBanner } from './components/molecules/ErrorBanner.js';
import { ToastStack } from './components/molecules/ToastStack.js';
import { askConfirmation, SessionConfirmation } from './components/organisms/SessionConfirmation.js';
import { AppShell } from './components/templates/AppShell.js';
import { setConfirmer, watchInteraction } from './core/api.js';
import { ApiError, describeError } from './core/errors.js';
import { roleLabel } from './core/format.js';
import { html, render, useEffect, useRef, useState } from './core/html.js';
import { hasRole } from './core/roles.js';
import { mayLeave, navigate, useRoute } from './core/router.js';
import { expireSession, isPasswordSession, tokenNotice } from './core/session.js';
import { navCounts, searchPath } from './core/shell.js';
import { appStore } from './core/state.js';
import { useApi } from './hooks/useApi.js';
import { discardDrafts } from './hooks/useDraft.js';
import { savedToken, signIn, signOut, useSession } from './hooks/useSession.js';
import { dismissToast, useToasts } from './hooks/useToast.js';
import { LoginPage } from './pages/LoginPage.js';
import { NotFoundPage } from './pages/NotFoundPage.js';
import { breadcrumbsFor, homeFor, navGroups, resolveRoute, returnFor } from './routes.js';

/** How often the side navigation asks again what waits in Propuestas and Verificación, as Inicio does. */
const COUNTS_REFRESH_MS = 60_000;

/** An answer about the token itself: it is invalid, expired or revoked, or it is not a reviewer's nor an administrator's. @param {unknown} error */
function rejectsToken(error) {
  return error instanceof ApiError && (error.status === 401 || error.status === 403);
}

/**
 * Where a new session starts: back where the previous one ended on its own, for the same person, with
 * what its forms held; otherwise at the home of the role, and without those drafts.
 * @param {import('./core/state.js').PanelUser} user
 */
function startPage(user) {
  const back = returnFor(user, appStore.get().signIn);
  appStore.set({ signIn: null });
  if (!back) discardDrafts();
  return back ?? homeFor(user.role);
}

/**
 * The notice on top of every page while the token of the session is about to expire: the administrator
 * renews it from its user, a reviewer asks for it.
 * @param {import('./core/state.js').PanelUser} user
 */
function expiryNotice(user) {
  const text = tokenNotice(user.expires, Date.now());
  if (!text) return undefined;
  return hasRole(user.role, 'admin')
    ? { text: `${text}.`, action: { to: `/usuarios/${user.user}`, label: 'Renovar el token' } }
    : { text: `${text}: pida al administrador que lo renueve.` };
}

function App() {
  const path = useRoute();
  const session = useSession();
  const toasts = useToasts();
  // A token saved in this tab is checked again before showing anything.
  const [restoring, setRestoring] = useState(() => !session && savedToken() !== '');
  const [restoreError, setRestoreError] = useState(/** @type {ReturnType<typeof describeError> | null} */ (null));

  // Only an answer about the token ends the session; without the server (restarting, unreachable) the
  // token stays, and the administrator retries instead of pasting it again. A token that stopped
  // working says so at the login, and signing in goes back to the page that was open.
  const restore = () => {
    setRestoreError(null);
    signIn(savedToken()).then(
      () => setRestoring(false),
      (error) => {
        if (!rejectsToken(error)) {
          setRestoreError(describeError(error));
          return;
        }
        if (error.status === 401) expireSession();
        else signOut();
        setRestoring(false);
      },
    );
  };
  const otherToken = () => {
    signOut();
    setRestoring(false);
  };

  useEffect(() => {
    if (restoring) restore();
  }, []);

  // An operation of high risk asks for the code of the second factor in a dialog, and goes again once confirmed (SC-2026-016).
  useEffect(() => {
    setConfirmer(session ? askConfirmation : undefined);
  }, [session]);

  useEffect(() => {
    if (restoring) return;
    if (!session && path !== '/login') navigate('/login');
    // A temporary password is changed, and the second factor a role needs is set up, before anything else (ADR-023).
    else if ((session?.mustChange || session?.mustEnroll) && path !== '/cuenta') navigate('/cuenta');
    else if (session && path === '/login') navigate(startPage(session.user));
  }, [restoring, session, path]);

  // What waits in Propuestas and Verificación, next to them in the navigation: the state of the vault is
  // the administrator's (a reviewer gets a 403), and it follows the server every minute, on coming back
  // to the tab and on going to another page. Not while a temporary password waits to be changed: the
  // server would refuse it (ADR-023).
  const admin = Boolean(session && !session.mustChange && !session.mustEnroll && hasRole(session.user.role, 'admin'));
  /** @type {import('./hooks/useApi.js').ApiState<import('./core/types.js').VaultReport>} */
  const status = useApi(admin ? '/status' : null);
  useEffect(() => {
    if (!admin) return undefined;
    const again = () => {
      if (document.visibilityState === 'visible') status.reload();
    };
    const timer = setInterval(again, COUNTS_REFRESH_MS);
    document.addEventListener('visibilitychange', again);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', again);
    };
  }, [admin, status.reload]);
  const shownPath = useRef(path);
  useEffect(() => {
    if (shownPath.current === path) return;
    shownPath.current = path;
    if (admin) status.reload();
  }, [path]);

  const notices = html`<${ToastStack} toasts=${toasts} onDismiss=${dismissToast} />`;
  if (restoring && restoreError) {
    return html`<main class="kb-login">
      <div class="kb-card kb-login__card">
        <${ErrorBanner} ...${restoreError} onRetry=${restore} />
        <${Button} variant="secondary" onClick=${otherToken}>Ingresar con otro token<//>
      </div>
    </main>`;
  }
  if (restoring) return html`<main class="kb-center"><${Spinner} label="Verificando la sesión" /></main>`;
  if (!session) return html`<${LoginPage} />${notices}`;

  // The menu and the pages follow the role of the session: a reviewer sees only what is theirs (ADR-018).
  const role = session.user.role;
  const found = resolveRoute(path, role);
  const Page = found?.page ?? NotFoundPage;
  // «Salir» asks first too when the page on screen holds something that would be lost.
  const leave = () => {
    if (mayLeave()) signOut();
  };
  // Keyed by the address: going to another user starts a fresh page, without the previous one's data or token.
  return html`<${AppShell}
      groups=${navGroups(role)}
      crumbs=${breadcrumbsFor(path, role)}
      counts=${admin ? navCounts(status.data) : {}}
      current=${path}
      userName=${session.user.name}
      userId=${session.user.user}
      roleName=${roleLabel(role)}
      notice=${expiryNotice(session.user)}
      onSearch=${(/** @type {string} */ text) => navigate(searchPath(text))}
      onSignOut=${leave}
      onAccount=${isPasswordSession(session) ? () => navigate('/cuenta') : undefined}
    >
      <${Page} key=${path} params=${found?.params ?? {}} />
    <//>
    <${SessionConfirmation} />
    ${notices}`;
}

const root = document.getElementById('app');
if (root) {
  // A session stays alive while someone uses it, not because a page left open asks again on its own (SC-2026-016).
  watchInteraction(document);
  render(html`<${App} />`, root);
}
