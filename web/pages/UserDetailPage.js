// @ts-check
import { Avatar } from '../components/atoms/Avatar.js';
import { Button } from '../components/atoms/Button.js';
import { Input } from '../components/atoms/Input.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { roleLabel } from '../core/format.js';
import { ConfirmDialog } from '../components/molecules/ConfirmDialog.js';
import { AccessReviewCard } from '../components/organisms/AccessReviewCard.js';
import { RevokeDialog } from '../components/organisms/RevokeDialog.js';
import { EmptyState } from '../components/molecules/EmptyState.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { Checkbox } from '../components/atoms/Checkbox.js';
import { AccountCard } from '../components/organisms/AccountCard.js';
import { PasswordReveal } from '../components/organisms/PasswordReveal.js';
import { ResetReveal } from '../components/organisms/ResetReveal.js';
import { TokenReveal } from '../components/organisms/TokenReveal.js';
import { UserDetails } from '../components/organisms/UserDetails.js';
import { UserForm } from '../components/organisms/UserForm.js';
import { PAGE_TITLE, PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { auditLink } from '../core/audit.js';
import { isPasswordSession } from '../core/session.js';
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
import { AbsenceForm } from '../components/molecules/AbsenceForm.js';
import { Heading } from '../components/atoms/Heading.js';
import { hasRole } from '../core/roles.js';

/**
 * @typedef {import('../core/types.js').PanelUser} PanelUser
 * @typedef {import('../core/types.js').IssuedToken} IssuedToken
 * @typedef {import('../core/types.js').IssuedPassword} IssuedPassword
 * @typedef {import('../core/types.js').IssuedReset} IssuedReset
 * @typedef {import('../core/types.js').AccountStatus} AccountStatus
 * @typedef {import('../core/users.js').UserValues} UserValues
 */

const LEAVE = 'El token nuevo se muestra una sola vez: si sale ahora, se pierde y hay que renovarlo otra vez. ¿Salir de todos modos?';
const LEAVE_RESET = 'El enlace se muestra una sola vez: si sale ahora, se pierde y hay que dar otro. ¿Salir de todos modos?';
const LEAVE_PASSWORD = 'La contraseña temporal se muestra una sola vez: si sale ahora, se pierde y hay que dar otra. ¿Salir de todos modos?';

/** The roles to choose in a review that changes the access (SC-2026-055). */
const ROLE_CHOICES = ['lector', 'contribuidor', 'revisor', 'admin'].map((value) => ({ value, label: roleLabel(value) }));

/**
 * One user: its data and, for an active one, editing it, renewing its token (shown once) and revoking
 * it. The administrator's own user cannot be revoked nor lose its role; the server enforces it too.
 * With the accounts in the database (a session opened with a password, ADR-023), also its panel
 * password: a temporary one (shown once) and unlocking it; a renewed own token is then for Claude Code
 * only, never the panel's.
 * @param {{ params: Record<string, string> }} props
 */
export function UserDetailPage({ params }) {
  const name = params['user'] ?? '';
  // Only a valid user name goes into the API path: the browser would take '..' as a step up.
  const known = USER_NAME.test(name);
  const path = `/users/${name}`;
  const session = useSession();
  const self = session?.user.user === name;
  const passwords = isPasswordSession(session);
  /** @type {import('../hooks/useApi.js').ApiState<PanelUser>} */
  const user = useApi(known ? path : null);
  const [mode, setMode] = useState(/** @type {'view' | 'edit'} */ ('view'));
  const [dialog, setDialog] = useState(/** @type {'renew' | 'revoke' | 'temporary' | 'reset' | 'factor' | null} */ (null));
  const [days, setDays] = useState('180');
  const [daysError, setDaysError] = useState('');
  const [issued, setIssued] = useState(/** @type {IssuedToken | null} */ (null));
  const [temporary, setTemporary] = useState(/** @type {IssuedPassword | null} */ (null));
  const [reset, setReset] = useState(/** @type {IssuedReset | null} */ (null));
  const [withFactor, setWithFactor] = useState(false);
  /** @type {import('../hooks/useApi.js').ApiState<AccountStatus>} */
  const account = useApi(known && passwords ? `${path}/cuenta` : null);
  // The people too: who answers for the access of this one is chosen among them (SC-2026-049).
  const form = useUserFormData(mode === 'edit', { people: true });
  const focusLater = useFocusLater();

  const renew = useAction(async (/** @type {number} */ count) => {
    const result = /** @type {IssuedToken} */ (await api.post(`${path}/renew`, { dias: count }));
    // The previous token stopped working: if it was the session's, the session goes on with the new one.
    if (self && !passwords) updateSession({ token: result.token, user: result.usuario });
    setIssued(result);
  });
  const [revoked, setRevoked] = useState(false);
  // Revoking asks where what the person has in charge goes (SC-2026-055); from the review, it is its decision.
  const [revokeViaReview, setRevokeViaReview] = useState(false);
  const revokedNow = (/** @type {unknown} */ result) => {
    // A note that could not be handed over (it breaks the rules for a reason of its own) is told back (SC-2026-055).
    const revokedUser = /** @type {{ sin_reasignar?: Array<{ id: string }> } | undefined} */ (result);
    const skipped = revokedUser?.sin_reasignar ?? [];
    showToast({
      kind: 'ok',
      title: `Se revocó a ${user.data?.name ?? name}`,
      detail: skipped.length
        ? `El token de ${name} ya no funciona. No se pudieron reasignar ${skipped.map((one) => one.id).join(', ')}: corríjalos a mano (Salud los muestra).`
        : `El token de ${name} ya no funciona; lo que tenía a cargo pasó a quien se eligió.`,
    });
    setDialog(null);
    setRevoked(true);
    user.reload();
  };
  const giveTemporary = useAction(async () => {
    setTemporary(/** @type {IssuedPassword} */ (await api.post(`${path}/contrasena`)));
  });
  const issueReset = useAction(async () => {
    setReset(/** @type {IssuedReset} */ (await api.post(`${path}/restablecer`, { segundo_factor: withFactor })));
  });
  const unlock = useAction(async () => {
    await api.post(`${path}/desbloquear`);
    showToast({ kind: 'ok', title: `Se desbloqueó a ${name}`, detail: 'Puede volver a iniciar sesión.' });
    account.reload();
  });
  const removeFactor = useAction(async () => {
    await api.del(`${path}/segundo-factor`);
    showToast({
      kind: 'ok',
      title: `Se quitó el segundo factor de ${name}`,
      detail: 'Sus sesiones se cerraron; si su rol lo exige, configura uno nuevo al entrar.',
    });
    account.reload();
  });
  const release = useLeaveGuard(
    renew.busy || issued !== null || temporary !== null || reset !== null,
    temporary ? LEAVE_PASSWORD : reset ? LEAVE_RESET : LEAVE,
  );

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
  const confirmRemoveFactor = async () => {
    await removeFactor.run();
    setDialog(null);
  };
  const openReset = () => {
    setWithFactor(false);
    setDialog('reset');
  };
  const confirmReset = async () => {
    await issueReset.run();
    setDialog(null);
  };
  const confirmTemporary = async () => {
    await giveTemporary.run();
    setDialog(null);
  };

  if (!known) {
    return html`<${PageTemplate} title="Usuario">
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
      <${TokenReveal} user=${issued.usuario} token=${issued.token} self=${self} sessionFollows=${!passwords} onDone=${done} />
    <//>`;
  }

  if (reset) {
    const done = () => {
      release();
      setReset(null);
      account.reload();
      focusLater(PAGE_TITLE);
    };
    return html`<${PageTemplate} title="Enlace para elegir contraseña">
      <${ResetReveal} reset=${reset} name=${user.data?.name ?? name} onDone=${done} />
    <//>`;
  }

  if (temporary) {
    const done = () => {
      release();
      setTemporary(null);
      account.reload();
      focusLater(PAGE_TITLE);
    };
    return html`<${PageTemplate} title="Contraseña temporal">
      <${PasswordReveal} user=${temporary.usuario} password=${temporary.contrasena} self=${self} onDone=${done} />
    <//>`;
  }

  const data = user.data;
  let content = user.loading ? html`<${Spinner} label="Cargando el usuario" />` : null;
  if (data && mode === 'edit') {
    content = html`<${Spinner} label="Preparando el formulario" />`;
    if (form.roles) {
      content = html`<${UserForm}
        mode="edit"
        initial=${userValues(data)}
        roles=${form.roles}
        users=${form.users}
        areas=${form.areas}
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
    content = html`<${UserDetails} user=${data} self=${self} />
      ${
        data.active && !self && data.revision
          ? html`<${AccessReviewCard}
              user=${data}
              review=${data.revision}
              roles=${ROLE_CHOICES}
              onRevoke=${() => {
                setRevokeViaReview(true);
                setDialog('revoke');
              }}
              onDone=${user.reload}
            />`
          : null
      }
      ${
        data.active && !data.service && hasRole(data.role, 'revisor')
          ? html`<section class="group/stack grid gap-4 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0" aria-labelledby="ausencia-titulo">
              <${Heading} level=${2} id="ausencia-titulo">Ausencia<//>
              <${AbsenceForm} user=${data.user} until=${data.ausente_hasta} onSaved=${user.reload} />
            </section>`
          : null
      }
      ${account.error ? html`<${ErrorBanner} ...${account.error} onRetry=${account.reload} />` : null}
      ${
        data.active && !data.service && account.data
          ? html`<${AccountCard}
              status=${account.data}
              self=${self}
              busy=${giveTemporary.busy || issueReset.busy || unlock.busy || removeFactor.busy}
              onTemporary=${() => setDialog('temporary')}
              onReset=${openReset}
              onUnlock=${() => unlock.run()}
              onRemoveFactor=${() => setDialog('factor')}
            />`
          : null
      }`;
  }

  // What this person did, and what was done to their account, in every month (SC-2026-032); a revoked one too.
  const inAudit = html`<${Link} variant="secondary" to=${auditLink({ usuario: name })}>Ver en la auditoría<//>`;
  const actions =
    data && mode === 'view'
      ? data.active
        ? html`<${Button} variant="secondary" onClick=${startEditing}>Editar<//>
            <${Button} variant="secondary" onClick=${openRenewal}>Renovar token<//>
            ${inAudit}
            ${
              self
                ? null
                : html`<${Button}
                    variant="danger"
                    onClick=${() => {
                      setRevokeViaReview(false);
                      setDialog('revoke');
                    }}
                    >Revocar<//
                  >`
            }`
        : inAudit
      : null;

  return html`<${PageTemplate}
    title=${data ? (mode === 'edit' ? `Editar a ${data.name}` : data.name) : name}
    mark=${data ? html`<${Avatar} name=${data.name} user=${data.user} size="lg" />` : undefined}
    actions=${actions}
  >
    ${user.error ? html`<${ErrorBanner} ...${user.error} onRetry=${user.reload} />` : null}
    ${content}
    ${
      data
        ? html`<${ConfirmDialog}
              id="renovar"
              open=${dialog === 'renew'}
              title=${self ? '¿Renovar su token?' : `¿Renovar el token de ${data.name}?`}
              description=${`Al confirmar, el token actual deja de funcionar y se emite uno nuevo, que se muestra una sola vez.${self && !passwords ? ' El panel sigue con el nuevo.' : ''}`}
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
            <${RevokeDialog}
              user=${dialog === 'revoke' ? data : null}
              viaReview=${revokeViaReview}
              onDone=${revokedNow}
              onCancel=${() => setDialog(null)}
            />
            <${ConfirmDialog}
              id="contrasena-temporal"
              open=${dialog === 'temporary'}
              title=${self ? '¿Darse una contraseña temporal?' : `¿Dar una contraseña temporal a ${data.name}?`}
              description=${`La contraseña actual deja de valer, se cierran las sesiones abiertas${self ? ', también esta,' : ''} y la cuenta se desbloquea. La temporal se muestra una sola vez y se cambia al entrar.`}
              confirmLabel="Dar contraseña temporal"
              busy=${giveTemporary.busy}
              onConfirm=${confirmTemporary}
              onCancel=${() => setDialog(null)}
            />
            <${ConfirmDialog}
              id="enlace-contrasena"
              open=${dialog === 'reset'}
              title=${`¿Dar a ${data.name} un enlace para elegir su contraseña?`}
              description="Para quien la olvidó o todavía no tiene: el enlace sirve una vez y por 24 horas, y se muestra una sola vez. Al usarlo, su contraseña cambia y sus sesiones se cierran. Uno nuevo anula los anteriores sin usar."
              confirmLabel="Dar enlace"
              busy=${issueReset.busy}
              onConfirm=${confirmReset}
              onCancel=${() => setDialog(null)}
            >
              <${Checkbox}
                id="enlace-segundo-factor"
                checked=${withFactor}
                onChange=${setWithFactor}
                label="También quitarle el segundo factor (perdió el teléfono y los códigos de respaldo)"
              />
            <//>
            <${ConfirmDialog}
              id="quitar-segundo-factor"
              open=${dialog === 'factor'}
              title=${`¿Quitar el segundo factor de ${data.name}?`}
              description="Para cuando perdió el teléfono y sus códigos de respaldo: se borran el factor y los códigos, y se cierran sus sesiones. Si su rol lo exige, configura uno nuevo al entrar."
              confirmLabel="Quitar segundo factor"
              tone="danger"
              busy=${removeFactor.busy}
              onConfirm=${confirmRemoveFactor}
              onCancel=${() => setDialog(null)}
            />`
        : null
    }
  <//>`;
}
