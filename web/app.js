// @ts-check
import { Button } from './components/atoms/Button.js';
import { Spinner } from './components/atoms/Spinner.js';
import { ErrorBanner } from './components/molecules/ErrorBanner.js';
import { ToastStack } from './components/molecules/ToastStack.js';
import { askConfirmation, SessionConfirmation } from './components/organisms/SessionConfirmation.js';
import { AppShell } from './components/templates/AppShell.js';
import { PAGE_TITLE } from './components/templates/PageTemplate.js';
import { api, setConfirmer, watchInteraction } from './core/api.js';
import { ApiError, describeError } from './core/errors.js';
import { roleLabel } from './core/format.js';
import { entriesSearchPath, globalResults, searchesUsers } from './core/global-search.js';
import { html, render, useEffect, useRef, useState } from './core/html.js';
import { administersServer, hasRole } from './core/roles.js';
import { focusPageTitle } from './core/focus.js';
import { mayLeave, navigate, useRoute } from './core/router.js';
import { expireSession, expiryNotice } from './core/session.js';
import { navCounts, reviewerCounts, searchPath } from './core/shell.js';
import { appStore } from './core/state.js';
import { browserStorage, chooseTheme, followSystem, storedTheme, systemPrefersDark } from './core/theme.js';
import { useApi } from './hooks/useApi.js';
import { discardDrafts } from './hooks/useDraft.js';
import { savedToken, signIn, signOut, useSession } from './hooks/useSession.js';
import { dismissToast, useToasts } from './hooks/useToast.js';
import { LoginPage } from './pages/LoginPage.js';
import { NotFoundPage } from './pages/NotFoundPage.js';
import { breadcrumbsFor, createsFor, homeFor, navGroups, resolveRoute, returnFor } from './routes.js';

/** How often the side navigation asks again what waits in Propuestas and Verificación, as Inicio does. */
const COUNTS_REFRESH_MS = 60_000;

/** An answer about the token itself: it is invalid, expired or revoked, or the panel refuses it. @param {unknown} error */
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
    // Redirects take the place of the step on screen (SC-2026-043): Back does not bring them back.
    if (!session && path !== '/login') navigate('/login', { replace: true });
    // A temporary password is changed, and the second factor a role needs is set up, before anything else (ADR-023).
    else if ((session?.mustChange || session?.mustEnroll) && path !== '/cuenta') navigate('/cuenta', { replace: true });
    else if (session && path === '/login') navigate(startPage(session.user), { replace: true });
  }, [restoring, session, path]);

  // What waits in Propuestas and Verificación, next to them in the navigation: the state of the vault is
  // the administrator's (a reviewer gets a 403), and it follows the server every minute, on coming back
  // to the tab and on going to another page. Not while a temporary password waits to be changed: the
  // server would refuse it (ADR-023).
  const admin = Boolean(session && !session.mustChange && !session.mustEnroll && hasRole(session.user.role, 'admin'));
  /** @type {import('./hooks/useApi.js').ApiState<import('./core/types.js').VaultReport>} */
  const status = useApi(admin ? '/status' : null);
  // A reviewer counts from the queue and the pending proposals, which are theirs to read (SC-2026-036).
  const reviewer = Boolean(session && !session.mustChange && !session.mustEnroll && !admin && hasRole(session.user.role, 'revisor'));
  /** @type {import('./hooks/useApi.js').ApiState<{ por_clase?: { conocimiento?: number, catalogo?: number } }>} */
  const queue = useApi(reviewer ? '/verification/queue?clase=conocimiento&limit=1' : null);
  /** @type {import('./hooks/useApi.js').ApiState<{ total: number, propuestas: Array<{ solicitante?: unknown }> }>} */
  const pending = useApi(reviewer ? '/proposals?estado=pendiente&limit=200' : null);
  // Each person's notices unread (SC-2026-051), every role: the bell of the top bar.
  const signedIn = Boolean(session && !session.mustChange && !session.mustEnroll);
  /** @type {import('./hooks/useApi.js').ApiState<{ no_leidos: number }>} */
  const inbox = useApi(signedIn ? '/me/avisos?no_leidos=true' : null);
  const refreshCounts = () => {
    if (signedIn) inbox.reload();
    if (admin) status.reload();
    if (reviewer) {
      queue.reload();
      pending.reload();
    }
  };
  useEffect(() => {
    if (!signedIn) return undefined;
    const again = () => {
      if (document.visibilityState === 'visible') refreshCounts();
    };
    const timer = setInterval(again, COUNTS_REFRESH_MS);
    document.addEventListener('visibilitychange', again);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', again);
    };
  }, [signedIn, admin, reviewer, inbox.reload, status.reload, queue.reload, pending.reload]);
  // On going to another page the focus goes to its title, which a screen reader announces (SC-2026-043).
  const shownPath = useRef(path);
  useEffect(() => {
    if (shownPath.current === path) return;
    shownPath.current = path;
    refreshCounts();
    focusPageTitle(document, PAGE_TITLE);
  }, [path]);

  // The theme chosen in this browser, or the system's, which it follows while nothing is chosen (SC-2026-036).
  const [theme, setTheme] = useState(() => storedTheme(browserStorage()));
  useEffect(() => followSystem(), []);
  const changeTheme = (/** @type {import('./core/theme.js').ThemeChoice} */ choice) => {
    chooseTheme(choice, { storage: browserStorage(), root: document.documentElement, systemDark: systemPrefersDark() });
    setTheme(choice);
  };

  // The search of the whole base (SC-2026-036): the entries by the server's search; the users, for the administrator,
  // read once per session (reading them is recorded in the audit trail) and compared here.
  const users = useRef(/** @type {Promise<import('./core/global-search.js').SearchedUser[]> | null} */ (null));
  const find = async (/** @type {string} */ text) => {
    const role = session?.user.role ?? '';
    const people = () => {
      users.current ??= /** @type {Promise<import('./core/global-search.js').SearchedUser[]>} */ (api.get('/users')).catch(() => {
        users.current = null;
        return [];
      });
      return users.current;
    };
    const [found, list] = await Promise.all([
      /** @type {Promise<{ results: import('./core/global-search.js').SearchedEntry[] }>} */ (api.get(entriesSearchPath(text))),
      searchesUsers(role) ? people() : Promise.resolve([]),
    ]);
    return globalResults(found.results, list, text);
  };

  const notices = html`<${ToastStack} toasts=${toasts} onDismiss=${dismissToast} />`;
  if (restoring && restoreError) {
    return html`<main class="grid min-h-dvh [background:radial-gradient(36rem_28rem_at_46%_6%,_var(--brillo),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(36rem_28rem_at_46%_6%,_color-mix(in_oklab,_var(--brillo)_30%,_transparent),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] max-md:[grid-template-rows:auto_1fr] md:[grid-template-columns:minmax(0,_1.05fr)_minmax(0,_1fr)]">
      <div class="group/login-card grid gap-3.5 w-full max-w-78 p-0 rounded-xl border-linea/70 border-0 bg-transparent shadow-none group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
        <${ErrorBanner} ...${restoreError} onRetry=${restore} />
        <${Button} variant="secondary" onClick=${otherToken}>Ingresar con otro token<//>
      </div>
    </main>`;
  }
  if (restoring) return html`<main class="group/center grid place-items-center min-h-dvh"><${Spinner} label="Verificando la sesión" /></main>`;
  if (!session) return html`<${LoginPage} />${notices}`;

  // The menu and the pages follow the role of the session: a reviewer sees only what is theirs (ADR-018), and an
  // administrator of some projects, not the pages of the whole server (SC-2026-041).
  const role = session.user.role;
  const wholeServer = administersServer(session.user);
  const found = resolveRoute(path, role, wholeServer);
  const Page = found?.page ?? NotFoundPage;
  // «Salir» asks first too when the page on screen holds something that would be lost.
  const leave = () => {
    if (mayLeave()) signOut();
  };
  // Keyed by the page: going to another user starts a fresh page, without the previous one's data or token.
  return html`<${AppShell}
      groups=${navGroups(role, wholeServer)}
      creates=${createsFor(role, wholeServer)}
      crumbs=${breadcrumbsFor(path, role, wholeServer)}
      counts=${admin ? navCounts(status.data) : reviewer ? reviewerCounts(queue.data, pending.data, session.user.user) : {}}
      current=${path}
      userName=${session.user.name}
      userId=${session.user.user}
      roleName=${roleLabel(role)}
      notice=${expiryNotice(session, Date.now())}
      search=${{ find, onGo: navigate, allPath: searchPath }}
      theme=${theme}
      onTheme=${changeTheme}
      onSignOut=${leave}
      onAccount=${() => navigate('/cuenta')}
      unread=${path === '/avisos' ? 0 : (inbox.data?.no_leidos ?? 0)}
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
