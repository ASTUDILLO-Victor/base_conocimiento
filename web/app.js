// @ts-check
import { Spinner } from './components/atoms/Spinner.js';
import { ToastStack } from './components/molecules/ToastStack.js';
import { AppShell } from './components/templates/AppShell.js';
import { html, render, useEffect, useState } from './core/html.js';
import { mayLeave, navigate, useRoute } from './core/router.js';
import { savedToken, signIn, signOut, useSession } from './hooks/useSession.js';
import { dismissToast, useToasts } from './hooks/useToast.js';
import { LoginPage } from './pages/LoginPage.js';
import { NotFoundPage } from './pages/NotFoundPage.js';
import { resolveRoute, ROUTES } from './routes.js';

const NAV = ROUTES.flatMap((route) => (route.label ? [{ path: route.pattern, label: route.label }] : []));

function App() {
  const path = useRoute();
  const session = useSession();
  const toasts = useToasts();
  // A token saved in this tab is checked again before showing anything.
  const [restoring, setRestoring] = useState(() => !session && savedToken() !== '');

  useEffect(() => {
    if (!restoring) return;
    signIn(savedToken())
      .catch(() => signOut())
      .finally(() => setRestoring(false));
  }, []);

  useEffect(() => {
    if (restoring) return;
    if (!session && path !== '/login') navigate('/login');
    if (session && path === '/login') navigate('/');
  }, [restoring, session, path]);

  const notices = html`<${ToastStack} toasts=${toasts} onDismiss=${dismissToast} />`;
  if (restoring) return html`<main class="kb-center"><${Spinner} label="Verificando la sesión" /></main>`;
  if (!session) return html`<${LoginPage} />${notices}`;

  const found = resolveRoute(path);
  const Page = found?.page ?? NotFoundPage;
  // «Salir» asks first too when the page on screen holds something that would be lost.
  const leave = () => {
    if (mayLeave()) signOut();
  };
  // Keyed by the address: going to another user starts a fresh page, without the previous one's data or token.
  return html`<${AppShell} nav=${NAV} current=${path} userName=${session.user.name} userId=${session.user.user} onSignOut=${leave}>
      <${Page} key=${path} params=${found?.params ?? {}} />
    <//>
    ${notices}`;
}

const root = document.getElementById('app');
if (root) render(html`<${App} />`, root);
