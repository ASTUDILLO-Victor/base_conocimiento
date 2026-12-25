// @ts-check
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { NewUserReveal } from '../components/organisms/NewUserReveal.js';
import { UserForm } from '../components/organisms/UserForm.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { ApiError } from '../core/errors.js';
import { html, useState } from '../core/html.js';
import { navigate } from '../core/router.js';
import { isPasswordSession } from '../core/session.js';
import { toNewUser, userValues } from '../core/users.js';
import { useLeaveGuard } from '../hooks/useLeaveGuard.js';
import { useSession } from '../hooks/useSession.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { useUserFormData } from '../hooks/useUserFormData.js';

/**
 * @typedef {import('../core/types.js').CreatedUser} CreatedUser
 * @typedef {import('../core/users.js').UserValues} UserValues
 * @typedef {import('../hooks/useSubmit.js').Failure} Failure
 */

const LEAVE = 'Lo que se entrega al usuario nuevo se muestra una sola vez: si sale ahora, se pierde y hay que emitirlo de nuevo. ¿Salir de todos modos?';

/**
 * An active user with the same name: the problem is the name, and the user can be opened instead. Without the server's
 * address there is no link to give (SC-2026-026): nothing was created, and the token is still an option.
 * @param {unknown} error
 * @param {Failure} failure
 */
function explain(error, failure) {
  if (error instanceof ApiError && error.code === 'NO_PUBLIC_URL') {
    return {
      ...failure,
      error: { ...failure.error, title: 'Falta la dirección del servidor para el enlace' },
      fields: { entrega: 'No se creó el usuario. Fije la dirección en Sistema → Servidor, o elija «Solo un token personal».' },
    };
  }
  if (!(error instanceof ApiError && error.code === 'POSSIBLE_DUPLICATE')) return failure;
  return {
    ...failure,
    error: { ...failure.error, title: 'El usuario ya existe' },
    fields: { usuario: 'Ya hay un usuario activo con ese nombre: ábralo desde Usuarios para editarlo o renovar su token.' },
  };
}

/**
 * Creating a user: the form, and then what it gets in with, shown once: the link of its first sign-in, its token or
 * both (SC-2026-026). They live only in this page's state; while they are on screen (or on their way), leaving the page
 * asks first. With the accounts in the database a person gets the link by default, and a service account may be created.
 */
export function UserCreatePage() {
  const form = useUserFormData(true, { people: true });
  const accounts = isPasswordSession(useSession());
  const [issued, setIssued] = useState(/** @type {CreatedUser | null} */ (null));
  const create = useSubmit(async (/** @type {UserValues} */ values) => {
    setIssued(/** @type {CreatedUser} */ (await api.post('/users', toNewUser(values))));
  }, explain);
  const release = useLeaveGuard(create.busy || issued !== null, LEAVE);

  if (issued) {
    const done = () => {
      release();
      navigate(`/usuarios/${issued.usuario.user}`);
    };
    return html`<${PageTemplate} title="Usuario creado">
      <${NewUserReveal} created=${issued} onDone=${done} />
    <//>`;
  }

  let content = html`<${Spinner} label="Preparando el formulario" />`;
  if (form.roles && form.projects) {
    content = html`<${UserForm}
      mode="create"
      initial=${{ ...userValues(), ...(accounts ? { entrega: 'enlace' } : {}) }}
      accounts=${accounts}
      draftKey="usuario-nuevo"
      roles=${form.roles}
      projects=${form.projects}
      users=${form.users}
      areas=${form.areas}
      busy=${create.busy}
      error=${create.failure?.error ?? null}
      fieldErrors=${create.failure?.fields}
      onSubmit=${create.submit}
      onCancel=${() => navigate('/usuarios')}
    />`;
  } else if (form.error) {
    content = html`<${ErrorBanner} ...${form.error} onRetry=${form.retry} />`;
  }
  return html`<${PageTemplate} title="Nuevo usuario">${content}<//>`;
}
