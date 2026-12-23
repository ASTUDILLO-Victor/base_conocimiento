// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Heading } from '../components/atoms/Heading.js';
import { Input } from '../components/atoms/Input.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { ApiError, describeError } from '../core/errors.js';
import { html, useEffect, useState } from '../core/html.js';
import { signIn, signInMode, signInWithPassword, useSignIn } from '../hooks/useSession.js';
import { useTitle } from '../hooks/useTitle.js';
import { showToast } from '../hooks/useToast.js';

/**
 * Signing in, as the server says: with user and password when the accounts live in the database
 * (ADR-023), or with the pasted token of a reviewer or an administrator. The server decides whether
 * the person may enter (ADR-018). An account with a second factor is asked for its code after the
 * password (`TOTP_REQUIRED`), in the same form. Once signed in, the panel takes the session where it starts (`app.js`).
 */
export function LoginPage() {
  useTitle('Ingresar');
  const ended = useSignIn();
  const [mode, setMode] = useState(/** @type {'contrasena' | 'token' | null} */ (null));
  const [user, setUser] = useState(ended?.user ?? '');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [code, setCode] = useState('');
  const [needsCode, setNeedsCode] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(/** @type {ReturnType<typeof describeError> | null} */ (null));

  useEffect(() => {
    signInMode().then(setMode);
  }, []);

  const withPassword = mode === 'contrasena';
  const ready = withPassword ? user.trim() !== '' && password !== '' && (!needsCode || code.trim() !== '') : token.trim() !== '';

  const submit = async (/** @type {Event} */ event) => {
    event.preventDefault();
    if (busy || !ready) return;
    setBusy(true);
    setError(null);
    try {
      const signedIn = withPassword ? await signInWithPassword(user.trim(), password, needsCode ? code.trim() : undefined) : await signIn(token.trim());
      showToast({ kind: 'ok', title: `Sesión iniciada como ${signedIn.name}` });
    } catch (failure) {
      setBusy(false);
      // The password was right: the same form asks for the code, keeping what was typed.
      if (failure instanceof ApiError && failure.code === 'TOTP_REQUIRED') {
        setNeedsCode(true);
        return;
      }
      setError(describeError(failure));
      setCode('');
      if (!needsCode) setPassword('');
    }
  };

  const fields = withPassword
    ? html`<${Field} id="usuario" label="Usuario">
          <${Input} id="usuario" value=${user} onInput=${setUser} autocomplete="username" required autofocus=${user === ''} />
        <//>
        <${Field} id="contrasena" label="Contraseña">
          <${Input} id="contrasena" type="password" value=${password} onInput=${setPassword} autocomplete="current-password" required autofocus=${user !== ''} />
        <//>
        ${
          needsCode
            ? html`<${Field}
                id="codigo"
                label="Código de verificación"
                hint="Los 6 números de su aplicación de autenticación, o uno de sus códigos de respaldo."
              >
                <${Input} id="codigo" value=${code} onInput=${setCode} autocomplete="one-time-code" maxLength=${12} describedBy="codigo-hint" required autofocus />
              <//>`
            : null
        }`
    : html`<${Field} id="token" label="Token de administrador o de revisor" hint="Pegue el token que recibió al crear su usuario. Se guarda solo en esta pestaña.">
        <${Input} id="token" type="password" value=${token} onInput=${setToken} autocomplete="off" describedBy="token-hint" required autofocus />
      <//>`;

  return html`<main class="content-center grid gap-6 justify-items-center min-h-[100vh] p-4 bg-nav">
    <p class="grid m-0 text-center">
      <span class="text-nav-ink text-display font-bold">Viamatica</span>
      <span class="text-nav-ink-muted text-md">Base de conocimiento</span>
    </p>
    <form class="grid gap-4 max-w-112 w-full p-6 border border-line rounded-card bg-surface shadow-lg" onSubmit=${submit}>
      <${Heading}>Panel de administración<//>
      ${
        ended?.reason === 'expired' && !error
          ? html`<div class="py-3 px-4 rounded-control border border-warn bg-warn-tint [&_p]:m-0" role="status">
              <p class="font-semibold">La sesión terminó</p>
              <p class="mt-1 text-(length:--kb-size-sm)">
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
