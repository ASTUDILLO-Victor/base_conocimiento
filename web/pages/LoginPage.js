// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Heading } from '../components/atoms/Heading.js';
import { Input } from '../components/atoms/Input.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { describeError } from '../core/errors.js';
import { html, useEffect, useState } from '../core/html.js';
import { signIn, signInMode, signInWithPassword, useSignIn } from '../hooks/useSession.js';
import { useTitle } from '../hooks/useTitle.js';
import { showToast } from '../hooks/useToast.js';

/**
 * Signing in, as the server says: with user and password when the accounts live in the database
 * (ADR-023), or with the pasted token of a reviewer or an administrator. The server decides whether
 * the person may enter (ADR-018). Once signed in, the panel takes the session where it starts (`app.js`).
 */
export function LoginPage() {
  useTitle('Ingresar');
  const ended = useSignIn();
  const [mode, setMode] = useState(/** @type {'contrasena' | 'token' | null} */ (null));
  const [user, setUser] = useState(ended?.user ?? '');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(/** @type {ReturnType<typeof describeError> | null} */ (null));

  useEffect(() => {
    signInMode().then(setMode);
  }, []);

  const withPassword = mode === 'contrasena';
  const ready = withPassword ? user.trim() !== '' && password !== '' : token.trim() !== '';

  const submit = async (/** @type {Event} */ event) => {
    event.preventDefault();
    if (busy || !ready) return;
    setBusy(true);
    setError(null);
    try {
      const signedIn = withPassword ? await signInWithPassword(user.trim(), password) : await signIn(token.trim());
      showToast({ kind: 'ok', title: `Sesión iniciada como ${signedIn.name}` });
    } catch (failure) {
      setError(describeError(failure));
      setPassword('');
      setBusy(false);
    }
  };

  const fields = withPassword
    ? html`<${Field} id="usuario" label="Usuario">
          <${Input} id="usuario" value=${user} onInput=${setUser} autocomplete="username" required autofocus=${user === ''} />
        <//>
        <${Field} id="contrasena" label="Contraseña">
          <${Input} id="contrasena" type="password" value=${password} onInput=${setPassword} autocomplete="current-password" required autofocus=${user !== ''} />
        <//>`
    : html`<${Field} id="token" label="Token de administrador o de revisor" hint="Pegue el token que recibió al crear su usuario. Se guarda solo en esta pestaña.">
        <${Input} id="token" type="password" value=${token} onInput=${setToken} autocomplete="off" describedBy="token-hint" required autofocus />
      <//>`;

  return html`<main class="kb-login">
    <p class="kb-login__brand">
      <span class="kb-login__brand-name">Viamatica</span>
      <span class="kb-login__product">Base de conocimiento</span>
    </p>
    <form class="kb-card kb-login__card" onSubmit=${submit}>
      <${Heading}>Panel de administración<//>
      ${
        ended?.reason === 'expired' && !error
          ? html`<div class="kb-banner kb-banner--warn" role="status">
              <p class="kb-banner__title">La sesión terminó</p>
              <p class="kb-banner__detail">
                ${withPassword ? 'La sesión venció o se cerró.' : 'El token venció, fue renovado o fue revocado.'} Ingrese de nuevo para volver a donde
                estaba, con lo que había escrito.
              </p>
            </div>`
          : null
      }
      ${error ? html`<${ErrorBanner} ...${error} />` : null}
      ${mode === null ? html`<${Spinner} label="Preparando el ingreso" />` : fields}
      <${Button} type="submit" busy=${busy} disabled=${mode === null || !ready}>Ingresar<//>
    </form>
  </main>`;
}
