// @ts-check
import { Checkbox } from '../components/atoms/Checkbox.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ConfirmDialog } from '../components/molecules/ConfirmDialog.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { ConnectedApps } from '../components/organisms/ConnectedApps.js';
import { UserTable } from '../components/organisms/UserTable.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { html, useState } from '../core/html.js';
import { isPasswordSession } from '../core/session.js';
import { filterByKit, withKitUsage } from '../core/kit.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { administersServer } from '../core/roles.js';
import { useSession } from '../hooks/useSession.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { showToast } from '../hooks/useToast.js';
import { helpFor } from '../core/help.js';

/**
 * @typedef {import('../core/types.js').PanelUser} PanelUser
 * @typedef {import('../core/oauth-clients.js').OAuthClient} OAuthClient
 * @typedef {import('../core/oauth-clients.js').RegisteredClient} RegisteredClient
 */

/** Why a server has no connected applications: Claude Code signs in with OAuth only with both (ADR-023). */
const NO_OAUTH =
  'Claude Code entra con el usuario y la contraseña de cada persona solo con las cuentas en la base de datos y la dirección del servidor fijada en Sistema → Servidor; hasta entonces, cada uno entra con su token personal.';

/**
 * The users of the knowledge base; the revoked ones are hidden unless asked for. Each one with their kit
 * of Claude Code and their last MCP activity (SC-2026-033), and filters for who does not use it. Under them, the
 * applications connected with OAuth: list, register by hand and remove (SC-2026-026).
 */
export function UsersPage() {
  /** @type {import('../hooks/useApi.js').ApiState<PanelUser[]>} */
  const users = useApi('/users');
  const session = useSession();
  // The use of the kit and the OAuth clients are of the whole server (SC-2026-041).
  const wholeServer = administersServer(session?.user);
  /** @type {import('../hooks/useApi.js').ApiState<import('../core/kit.js').KitUsage>} */
  const kit = useApi(wholeServer ? '/kit' : null);
  const [showRevoked, setShowRevoked] = useState(false);
  const [idle, setIdle] = useState(false);
  const [outdated, setOutdated] = useState(false);
  const all = withKitUsage(users.data ?? [], kit.data);
  const revoked = all.filter((user) => !user.active).length;
  const shown = filterByKit(showRevoked ? all : all.filter((user) => user.active), { idle, outdated });
  const days = kit.data?.dias_sin_actividad ?? 14;
  const accounts = isPasswordSession(session);
  /** @type {import('../hooks/useApi.js').ApiState<OAuthClient[]>} */
  const clients = useApi(accounts && wholeServer ? '/oauth/clients' : null);
  const [registered, setRegistered] = useState(/** @type {RegisteredClient | null} */ (null));
  const [removing, setRemoving] = useState(/** @type {OAuthClient | null} */ (null));
  const register = useSubmit(async (/** @type {string} */ nombre, /** @type {number} */ puerto) => {
    setRegistered(/** @type {RegisteredClient} */ (await api.post('/oauth/clients', { nombre, puerto })));
    clients.reload();
  });
  const remove = useAction(async () => {
    if (!removing) return;
    await api.del(`/oauth/clients/${encodeURIComponent(removing.client_id)}`);
    showToast({ kind: 'ok', title: `Se quitó «${removing.nombre}»`, detail: 'Sus tokens ya no sirven: quien la usaba vuelve a entrar desde Claude Code.' });
    setRemoving(null);
    clients.reload();
  });

  return html`<${PageTemplate}
    help=${helpFor('/usuarios')} title="Usuarios" actions=${html`<${Link} to="/usuarios/nuevo" variant="primary">Nuevo usuario<//>`}>
    ${users.error ? html`<${ErrorBanner} ...${users.error} onRetry=${users.reload} />` : null}
    ${kit.error ? html`<${ErrorBanner} ...${kit.error} onRetry=${kit.reload} />` : null}
    ${
      users.data
        ? html`<div class="items-center flex flex-wrap gap-2">
              ${revoked ? html`<${Checkbox} id="ver-revocados" checked=${showRevoked} onChange=${setShowRevoked} label=${`Mostrar los revocados (${revoked})`} />` : null}
              <${Checkbox} id="sin-actividad" checked=${idle} onChange=${setIdle} label=${`Sin actividad en ${days} días`} />
              <${Checkbox} id="kit-desactualizado" checked=${outdated} onChange=${setOutdated} label="Kit desactualizado" />
            </div>
            <${UserTable} users=${shown} kitVersion=${kit.data?.version} />`
        : users.loading
          ? html`<${Spinner} label="Cargando los usuarios" />`
          : null
    }
    ${clients.error ? html`<${ErrorBanner} ...${clients.error} onRetry=${clients.reload} />` : null}
    <${ConnectedApps}
      clients=${clients.data ?? null}
      unavailable=${accounts ? undefined : NO_OAUTH}
      registered=${registered}
      busy=${register.busy || remove.busy}
      failure=${register.failure}
      onRegister=${(/** @type {string} */ nombre, /** @type {number} */ puerto) => register.submit(nombre, puerto)}
      onRemove=${setRemoving}
      onDismiss=${() => setRegistered(null)}
    />
    <${ConfirmDialog}
      id="quitar-cliente"
      open=${removing !== null}
      title=${removing ? `¿Quitar «${removing.nombre}»?` : ''}
      description="Todos los tokens que obtuvo dejan de servir ahora mismo. Si Claude Code se registra solo, vuelve a aparecer la próxima vez que alguien entre con él."
      confirmLabel="Quitar"
      tone="danger"
      busy=${remove.busy}
      onConfirm=${() => remove.run()}
      onCancel=${() => setRemoving(null)}
    />
  <//>`;
}
