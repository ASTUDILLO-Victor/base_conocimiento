// @ts-check
import { Button } from './components/atoms/Button.js';
import { Spinner } from './components/atoms/Spinner.js';
import { ErrorBanner } from './components/molecules/ErrorBanner.js';
import { ToastStack } from './components/molecules/ToastStack.js';
import { AppShell } from './components/templates/AppShell.js';
import { ApiError, describeError } from './core/errors.js';
import { html, render, useEffect, useState } from './core/html.js';
import { mayLeave, navigate, useRoute } from './core/router.js';
import { savedToken, signIn, signOut, useSession } from './hooks/useSession.js';
import { dismissToast, useToasts } from './hooks/useToast.js';
import { LoginPage } from './pages/LoginPage.js';
import { NotFoundPage } from './pages/NotFoundPage.js';
import { homeFor, navFor, resolveRoute } from './routes.js';

/** An answer about the token itself: it is invalid, expired or revoked, or it is not a reviewer's nor an administrator's. @param {unknown} error */
function rejectsToken(error) {
  return error instanceof ApiError && (error.status === 401 || error.status === 403);
}

function App() {
  const path = useRoute();
  const session = useSession();
  const toasts = useToasts();
  // A token saved in this tab is checked again before showing anything.
  const [restoring, setRestoring] = useState(() => !session && savedToken() !== '');
  const [restoreError, setRestoreError] = useState(/** @type {ReturnType<typeof describeError> | null} */ (null));

  // Only an answer about the token ends the session; without the server (restarting, unreachable) the
  // token stays, and the administrator retries instead of pasting it again.
  const restore = () => {
    setRestoreError(null);
    signIn(savedToken()).then(
      () => setRestoring(false),
      (error) => {
        if (!rejectsToken(error)) {
          setRestoreError(describeError(error));
          return;
        }
        signOut();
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

  useEffect(() => {
    if (restoring) return;
    if (!session && path !== '/login') navigate('/login');
    if (session && path === '/login') navigate(homeFor(session.user.role));
  }, [restoring, session, path]);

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
  return html`<${AppShell} nav=${navFor(role)} current=${path} userName=${session.user.name} userId=${session.user.user} onSignOut=${leave}>
      <${Page} key=${path} params=${found?.params ?? {}} />
    <//>
    ${notices}`;
}

const root = document.getElementById('app');
if (root) render(html`<${App} />`, root);
