// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Input } from '../components/atoms/Input.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ConfirmDialog } from '../components/molecules/ConfirmDialog.js';
import { EmptyState } from '../components/molecules/EmptyState.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { TokenReveal } from '../components/organisms/TokenReveal.js';
import { UserDetails } from '../components/organisms/UserDetails.js';
import { UserForm } from '../components/organisms/UserForm.js';
import { PAGE_TITLE, PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { html, useEffect, useState } from '../core/html.js';
import { daysProblem, MAX_DAYS, toUserPatch, USER_NAME, userValues } from '../core/users.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { useFocusLater } from '../hooks/useFocusLater.js';
import { useLeaveGuard } from '../hooks/useLeaveGuard.js';
import { updateSession, useSession } from '../hooks/useSession.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { showToast } from '../hooks/useToast.js';
import { useUserFormData } from '../hooks/useUserFormData.js';

/**
 * @typedef {import('../core/types.js').PanelUser} PanelUser
 * @typedef {import('../core/types.js').IssuedToken} IssuedToken
 * @typedef {import('../core/users.js').UserValues} UserValues
 */

const BACK = { to: '/usuarios', label: 'Usuarios' };
const LEAVE = 'El token nuevo se muestra una sola vez: si sale ahora, se pierde y hay que renovarlo otra vez. ¿Salir de todos modos?';

/**
 * One user: its data and, for an active one, editing it, renewing its token (shown once) and revoking
 * it. The administrator's own user cannot be revoked nor lose its role; the server enforces it too.
 * @param {{ params: Record<string, string> }} props
 */
export function UserDetailPage({ params }) {
  const name = params['user'] ?? '';
  // Only a valid user name goes into the API path: the browser would take '..' as a step up.
  const known = USER_NAME.test(name);
  const path = `/users/${name}`;
  const session = useSession();
  const self = session?.user.user === name;
  /** @type {import('../hooks/useApi.js').ApiState<PanelUser>} */
  const user = useApi(known ? path : null);
  const [mode, setMode] = useState(/** @type {'view' | 'edit'} */ ('view'));
  const [dialog, setDialog] = useState(/** @type {'renew' | 'revoke' | null} */ (null));
  const [days, setDays] = useState('180');
  const [daysError, setDaysError] = useState('');
  const [issued, setIssued] = useState(/** @type {IssuedToken | null} */ (null));
  const form = useUserFormData(mode === 'edit');
  const focusLater = useFocusLater();

  const renew = useAction(async (/** @type {number} */ count) => {
    const result = /** @type {IssuedToken} */ (await api.post(`${path}/renew`, { dias: count }));
    // The previous token stopped working: if it was the session's, the session goes on with the new one.
    if (self) updateSession({ token: result.token, user: result.usuario });
    setIssued(result);
  });
  const [revoked, setRevoked] = useState(false);
  const revoke = useAction(async () => {
    const result = /** @type {PanelUser} */ (await api.del(path));
    showToast({ kind: 'ok', title: `Se revocó a ${result.name}`, detail: `El token de ${result.user} ya no funciona.` });
    setRevoked(true);
    user.reload();
  });
  const release = useLeaveGuard(renew.busy || issued !== null, LEAVE);

  // The closed dialog gives the focus back to «Revocar», which goes away when the revoked user arrives.
  useEffect(() => {
    if (!revoked || user.data?.active !== false) return;
    setRevoked(false);
    document.getElementById(PAGE_TITLE)?.focus();
  }, [revoked, user.data]);

  const save = useSubmit(async (/** @type {UserValues} */ values) => {
    if (!user.data) return;
    const patch = toUserPatch(values, user.data);
    if (Object.keys(patch).length) {
      const updated = /** @type {PanelUser} */ (await api.patch(path, patch));
      if (self) updateSession({ user: updated });
      showToast({ kind: 'ok', title: 'Cambios guardados', detail: `${updated.name} (${updated.user})` });
      user.reload();
    } else {
      showToast({ kind: 'ok', title: 'No había cambios que guardar' });
    }
    setMode('view');
    focusLater(PAGE_TITLE);
  });

  const startEditing = () => {
    save.clear();
    setMode('edit');
  };
  const stopEditing = () => {
    save.clear();
    setMode('view');
    focusLater(PAGE_TITLE);
  };
  const openRenewal = () => {
    setDays('180');
    setDaysError('');
    setDialog('renew');
  };
  // The dialog closes also when the action fails, so its notice is not left behind the dialog.
  const confirmRenewal = async () => {
    const problem = daysProblem(days);
    if (problem) {
      setDaysError(problem);
      return;
    }
    await renew.run(Number(days));
    setDialog(null);
  };
  const confirmRevocation = async () => {
    await revoke.run();
    setDialog(null);
  };

  if (!known) {
    return html`<${PageTemplate} title="Usuario" back=${BACK}>
      <${EmptyState} title="No existe ese usuario."><${Link} to="/usuarios">Volver a Usuarios<//><//>
    <//>`;
  }

  if (issued) {
    const done = () => {
      release();
      setIssued(null);
      user.reload();
      focusLater(PAGE_TITLE);
    };
    return html`<${PageTemplate} title=${self ? 'Su token nuevo' : 'Token renovado'}>
      <${TokenReveal} user=${issued.usuario} token=${issued.token} self=${self} onDone=${done} />
    <//>`;
  }

  const data = user.data;
  let content = user.loading ? html`<${Spinner} label="Cargando el usuario" />` : null;
  if (data && mode === 'edit') {
    content = html`<${Spinner} label="Preparando el formulario" />`;
    if (form.roles && form.projects) {
      content = html`<${UserForm}
        mode="edit"
        initial=${userValues(data)}
        roles=${form.roles}
        projects=${form.projects}
        expires=${data.expires}
        self=${self}
        busy=${save.busy}
        error=${save.failure?.error ?? null}
        fieldErrors=${save.failure?.fields}
        onSubmit=${save.submit}
        onCancel=${stopEditing}
      />`;
    } else if (form.error) {
      content = html`<${ErrorBanner} ...${form.error} onRetry=${form.retry} />`;
    }
  } else if (data) {
    content = html`<${UserDetails} user=${data} self=${self} />`;
  }

  const actions =
    data?.active && mode === 'view'
      ? html`<${Button} variant="secondary" onClick=${startEditing}>Editar<//>
          <${Button} variant="secondary" onClick=${openRenewal}>Renovar token<//>
          ${self ? null : html`<${Button} variant="danger" onClick=${() => setDialog('revoke')}>Revocar<//>`}`
      : null;

  return html`<${PageTemplate} title=${data ? (mode === 'edit' ? `Editar a ${data.name}` : data.name) : name} back=${BACK} actions=${actions}>
    ${user.error ? html`<${ErrorBanner} ...${user.error} onRetry=${user.reload} />` : null}
    ${content}
    ${
      data
        ? html`<${ConfirmDialog}
              id="renovar"
              open=${dialog === 'renew'}
              title=${self ? '¿Renovar su token?' : `¿Renovar el token de ${data.name}?`}
              description=${`Al confirmar, el token actual deja de funcionar y se emite uno nuevo, que se muestra una sola vez.${self ? ' El panel sigue con el nuevo.' : ''}`}
              confirmLabel="Renovar token"
              busy=${renew.busy}
              onConfirm=${confirmRenewal}
              onCancel=${() => setDialog(null)}
            >
              <${Field} id="renovar-dias" label="Días de vigencia del token nuevo" error=${daysError}>
                <${Input}
                  id="renovar-dias"
                  type="number"
                  value=${days}
                  onInput=${(/** @type {string} */ value) => {
                    setDays(value);
                    setDaysError('');
                  }}
                  min="1"
                  max=${String(MAX_DAYS)}
                  invalid=${Boolean(daysError)}
                  describedBy=${daysError ? 'renovar-dias-error' : undefined}
                  required
                />
              <//>
            <//>
            <${ConfirmDialog}
              id="revocar"
              open=${dialog === 'revoke'}
              title=${`¿Revocar a ${data.name}?`}
              description=${`El token de ${data.name} deja de funcionar al instante. La ficha USR-${data.user} queda archivada: sigue como autora de lo que escribió.`}
              confirmLabel="Revocar"
              tone="danger"
              busy=${revoke.busy}
              onConfirm=${confirmRevocation}
              onCancel=${() => setDialog(null)}
            />`
        : null
    }
  <//>`;
}
