// @ts-check
import { BrandMark } from '../components/atoms/BrandMark.js';
import { Button } from '../components/atoms/Button.js';
import { Heading } from '../components/atoms/Heading.js';
import { Input } from '../components/atoms/Input.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { FilingCabinet } from '../components/molecules/FilingCabinet.js';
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

  // The redesign (SC-2026-042): what the base is beside its drawing, and the form on the other side.
  return html`<main class="kb-login">
    <div class="kb-login__lado">
      <div class="kb-login__brand">
        <p class="kb-login__brand-name"><${BrandMark} />Base de conocimiento</p>
        <p class="kb-login__lema">Lo que el equipo sabe, revisado y a mano</p>
        <p class="kb-login__product">Proyectos, decisiones y correcciones en un solo lugar, con el sello de quien las comprobó.</p>
      </div>
      <${FilingCabinet} />
    </div>
    <div class="kb-login__form">
    <form class="kb-card kb-login__card" onSubmit=${submit}>
      <div>
        <${Heading}>${needsCode ? 'Confirme que es usted' : 'Panel de administración'}<//>
        <p class="kb-muted">${needsCode ? 'Su cuenta pide un segundo paso.' : 'Ingrese con su usuario de la base.'}</p>
      </div>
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
    </div>
  </main>`;
}
