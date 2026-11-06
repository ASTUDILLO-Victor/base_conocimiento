// @ts-check
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { TokenReveal } from '../components/organisms/TokenReveal.js';
import { UserForm } from '../components/organisms/UserForm.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { ApiError } from '../core/errors.js';
import { html, useState } from '../core/html.js';
import { navigate } from '../core/router.js';
import { toNewUser, userValues } from '../core/users.js';
import { useLeaveGuard } from '../hooks/useLeaveGuard.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { useUserFormData } from '../hooks/useUserFormData.js';

/**
 * @typedef {import('../core/types.js').IssuedToken} IssuedToken
 * @typedef {import('../core/users.js').UserValues} UserValues
 * @typedef {import('../hooks/useSubmit.js').Failure} Failure
 */

const BACK = { to: '/usuarios', label: 'Usuarios' };
const LEAVE = 'El token del usuario nuevo se muestra una sola vez: si sale ahora, se pierde y hay que renovarlo. ¿Salir de todos modos?';

/** An active user with the same name: the problem is the name, and the user can be opened instead. @param {unknown} error @param {Failure} failure */
function explain(error, failure) {
  if (!(error instanceof ApiError && error.code === 'POSSIBLE_DUPLICATE')) return failure;
  return {
    ...failure,
    error: { ...failure.error, title: 'El usuario ya existe' },
    fields: { usuario: 'Ya hay un usuario activo con ese nombre: ábralo desde Usuarios para editarlo o renovar su token.' },
  };
}

/**
 * Creating a user: the form, and then its token, shown once. The token lives only in this page's
 * state; while it is on screen (or on its way), leaving the page asks first.
 */
export function UserCreatePage() {
  const form = useUserFormData();
  const [issued, setIssued] = useState(/** @type {IssuedToken | null} */ (null));
  const create = useSubmit(async (/** @type {UserValues} */ values) => {
    setIssued(/** @type {IssuedToken} */ (await api.post('/users', toNewUser(values))));
  }, explain);
  const release = useLeaveGuard(create.busy || issued !== null, LEAVE);

  if (issued) {
    const done = () => {
      release();
      navigate(`/usuarios/${issued.usuario.user}`);
    };
    return html`<${PageTemplate} title="Usuario creado">
      <${TokenReveal} user=${issued.usuario} token=${issued.token} onDone=${done} />
    <//>`;
  }

  let content = html`<${Spinner} label="Preparando el formulario" />`;
  if (form.roles && form.projects) {
    content = html`<${UserForm}
      mode="create"
      initial=${userValues()}
      draftKey="usuario-nuevo"
      roles=${form.roles}
      projects=${form.projects}
      busy=${create.busy}
      error=${create.failure?.error ?? null}
      fieldErrors=${create.failure?.fields}
      onSubmit=${create.submit}
      onCancel=${() => navigate('/usuarios')}
    />`;
  } else if (form.error) {
    content = html`<${ErrorBanner} ...${form.error} onRetry=${form.retry} />`;
  }
  return html`<${PageTemplate} title="Nuevo usuario" back=${BACK}>${content}<//>`;
}
