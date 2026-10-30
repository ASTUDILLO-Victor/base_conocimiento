// @ts-check
import { Spinner } from './components/atoms/Spinner.js';
import { ToastStack } from './components/molecules/ToastStack.js';
import { AppShell } from './components/templates/AppShell.js';
import { html, render, useEffect, useState } from './core/html.js';
import { match, navigate, useRoute } from './core/router.js';
import { savedToken, signIn, signOut, useSession } from './hooks/useSession.js';
import { dismissToast, useToasts } from './hooks/useToast.js';
import { HomePage } from './pages/HomePage.js';
import { LoginPage } from './pages/LoginPage.js';
import { NotFoundPage } from './pages/NotFoundPage.js';

/**
 * The pages behind the session. Those with a label appear in the side navigation, in this order.
 * @type {Array<{ pattern: string, label?: string, page: (props: { params: Record<string, string> }) => any }>}
 */
const ROUTES = [{ pattern: '/', label: 'Inicio', page: HomePage }];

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

  const found = ROUTES.map((route) => ({ route, params: match(route.pattern, path) })).find((candidate) => candidate.params);
  const Page = found?.route.page ?? NotFoundPage;
  const nav = ROUTES.flatMap((route) => (route.label ? [{ path: route.pattern, label: route.label }] : []));
  return html`<${AppShell} nav=${nav} current=${path} userName=${session.user.name} userId=${session.user.user} onSignOut=${signOut}>
      <${Page} params=${found?.params ?? {}} />
    <//>
    ${notices}`;
}

const root = document.getElementById('app');
if (root) render(html`<${App} />`, root);
