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
  return html`<main class="grid min-h-dvh [background:radial-gradient(36rem_28rem_at_46%_6%,_var(--brillo),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] supports-[color:color-mix(in_lab,_red,_red)]:[background:radial-gradient(36rem_28rem_at_46%_6%,_color-mix(in_oklab,_var(--brillo)_30%,_transparent),_transparent_72%),_linear-gradient(165deg,_var(--menu-2),_var(--menu-1)_75%)] max-md:[grid-template-rows:auto_1fr] md:[grid-template-columns:minmax(0,_1.05fr)_minmax(0,_1fr)]">
    <div class="flex flex-col justify-between gap-6 px-8 pt-10 overflow-hidden text-white max-md:px-5 max-md:pt-6">
      <div class="grid gap-1">
        <p class="flex items-center gap-2.5 text-destacado font-titulo"><${BrandMark} />Base de conocimiento</p>
        <p class="mt-5 leading-10 font-titulo text-[2rem] [max-width:18ch] [text-wrap:balance] max-md:hidden">Lo que el equipo sabe, revisado y a mano</p>
        <p class="text-white [max-width:38ch] max-md:hidden">Proyectos, decisiones y correcciones en un solo lugar, con el sello de quien las comprobó.</p>
      </div>
      <${FilingCabinet} />
    </div>
    <div class="grid place-items-center p-6 bg-superficie [background-image:radial-gradient(26rem_20rem_at_100%_0,_var(--velo-1),_transparent_70%),_radial-gradient(24rem_20rem_at_0_100%,_var(--velo-2),_transparent_70%)] max-md:[place-items:start] max-md:justify-items-center md:my-2.5 md:mr-2.5 max-md:[border-top-left-radius:var(--radius-2xl)] max-md:[border-top-right-radius:var(--radius-2xl)] md:rounded-2xl">
    <form class="group/login-card grid gap-3.5 w-full max-w-78 p-0 rounded-xl border-linea/70 border-0 bg-transparent shadow-none group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" onSubmit=${submit}>
      <div>
        <${Heading}>${needsCode ? 'Confirme que es usted' : 'Panel de administración'}<//>
        <p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${needsCode ? 'Su cuenta pide un segundo paso.' : 'Ingrese con su usuario de la base.'}</p>
      </div>
      ${
        ended?.reason === 'expired' && !error
          ? html`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status">
              <p class="font-semibold group-[&]/banner-error:text-error group-[&]/banner-warn:text-aviso">La sesión terminó</p>
              <p class="mt-0.5 text-nota">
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
