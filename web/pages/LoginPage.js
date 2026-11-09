// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Heading } from '../components/atoms/Heading.js';
import { Input } from '../components/atoms/Input.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { describeError } from '../core/errors.js';
import { html, useState } from '../core/html.js';
import { signIn, useSignIn } from '../hooks/useSession.js';
import { useTitle } from '../hooks/useTitle.js';
import { showToast } from '../hooks/useToast.js';

/**
 * Signing in with the token of a reviewer or an administrator; the server decides whether it is one
 * (ADR-018). Once signed in, the panel takes the session where it starts (`app.js`).
 */
export function LoginPage() {
  useTitle('Ingresar');
  const ended = useSignIn();
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(/** @type {ReturnType<typeof describeError> | null} */ (null));

  const submit = async (/** @type {Event} */ event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const user = await signIn(token.trim());
      showToast({ kind: 'ok', title: `Sesión iniciada como ${user.name}` });
    } catch (failure) {
      setError(describeError(failure));
      setBusy(false);
    }
  };

  return html`<main class="kb-login">
    <p class="kb-login__brand">
      <span class="kb-login__brand-name">Viamatica</span>
      <span class="kb-login__product">Base de conocimiento</span>
    </p>
    <form class="kb-card kb-login__card" onSubmit=${submit}>
      <${Heading}>Panel de administración<//>
      <p class="kb-muted">Base de conocimiento</p>
      ${
        ended?.reason === 'expired' && !error
          ? html`<div class="kb-banner kb-banner--warn" role="status">
              <p class="kb-banner__title">La sesión terminó</p>
              <p class="kb-banner__detail">El token venció, fue renovado o fue revocado. Ingrese de nuevo para volver a donde estaba, con lo que había escrito.</p>
            </div>`
          : null
      }
      ${error ? html`<${ErrorBanner} ...${error} />` : null}
      <${Field} id="token" label="Token de administrador o de revisor" hint="Pegue el token que recibió al crear su usuario. Se guarda solo en esta pestaña.">
        <${Input} id="token" type="password" value=${token} onInput=${setToken} autocomplete="off" describedBy="token-hint" required autofocus />
      <//>
      <${Button} type="submit" busy=${busy} disabled=${token.trim() === ''}>Ingresar<//>
    </form>
  </main>`;
}
