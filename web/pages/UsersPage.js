// @ts-check
import { Checkbox } from '../components/atoms/Checkbox.js';
import { Icon } from '../components/atoms/Icon.js';
import { Link } from '../components/atoms/Link.js';
import { Select } from '../components/atoms/Select.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ConfirmDialog } from '../components/molecules/ConfirmDialog.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { ConnectedApps } from '../components/organisms/ConnectedApps.js';
import { DueReviews } from '../components/organisms/DueReviews.js';
import { UserTable } from '../components/organisms/UserTable.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { plural, roleLabel } from '../core/format.js';
import { html, useState } from '../core/html.js';
import { areaOptions } from '../core/new-data.js';
import { isPasswordSession } from '../core/session.js';
import { filterByKit, withKitUsage } from '../core/kit.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { administersServer, ROLE_LEVEL } from '../core/roles.js';
import { filterUsers } from '../core/users.js';
import { useRemembered } from '../hooks/useRemembered.js';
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
 * applications connected with OAuth: list, register by hand and remove (SC-2026-026). The redesign (SC-2026-042)
 * filters them by name, user or email, by role and by area (SC-2026-049, the areas of the server's configuration), which
 * stay while the tab of the browser is open. The alert of Inicio «personas sin el kit» opens it with
 * «Sin actividad» marked (`?sin_actividad=si`, SC-2026-050): the same people it counted.
 * @param {{ params?: Record<string, string> }} props
 */
export function UsersPage({ params = {} }) {
  /** @type {import('../hooks/useApi.js').ApiState<PanelUser[]>} */
  const users = useApi('/users');
  /** @type {import('../hooks/useApi.js').ApiState<import('../core/types.js').PanelConfig>} */
  const config = useApi('/config');
  const session = useSession();
  // The use of the kit and the OAuth clients are of the whole server (SC-2026-041).
  const wholeServer = administersServer(session?.user);
  /** @type {import('../hooks/useApi.js').ApiState<import('../core/kit.js').KitUsage>} */
  const kit = useApi(wholeServer ? '/kit' : null);
  const [showRevoked, setShowRevoked] = useState(false);
  const [idle, setIdle] = useState(params['sin_actividad'] === 'si');
  const [outdated, setOutdated] = useState(false);
  // The accesses whose review is due that the administrator makes (SC-2026-055); Inicio opens it with `?por_revisar=si`.
  const [due, setDue] = useState(params['por_revisar'] === 'si');
  /** @type {import('../hooks/useApi.js').ApiState<import('../components/organisms/DueReviews.js').DueReview[]>} */
  const reviews = useApi(due ? '/users?por_revisar=true' : null);
  const [find, setFind] = useRemembered('usuarios', { text: '', role: '', area: '' });
  const all = withKitUsage(users.data ?? [], kit.data);
  const revoked = all.filter((user) => !user.active).length;
  const shown = filterUsers(filterByKit(showRevoked ? all : all.filter((user) => user.active), { idle, outdated }), find);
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
        ? html`<div class="group/listing p-0 border rounded-xl border-linea/70 bg-superficie shadow-suave [&_[role=tabpanel]]:gap-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
            <div class="group/listing-tools flex flex-wrap items-center gap-2 px-4 py-3">
              <div class="flex items-center gap-2 h-8.5 w-full max-w-80 px-3 border rounded-full border-linea bg-superficie text-tenue shadow-suave transition-colors group-[&]/listing-tools:max-w-72 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-accion hover:border-control">
                <label class="sr-only" for="usuarios-filtro">Filtrar por nombre, usuario o correo</label>
                <${Icon} name="buscar" />
                <input
                  id="usuarios-filtro"
                  class="flex-1 min-w-0 border-0 outline-none bg-transparent text-tinta placeholder:text-tenue"
                  type="search"
                  autocomplete="off"
                  placeholder="Nombre, usuario o correo"
                  value=${find.text}
                  onInput=${(/** @type {Event} */ event) => setFind({ ...find, text: /** @type {HTMLInputElement} */ (event.currentTarget).value })}
                />
              </div>
              <label class="sr-only" for="usuarios-rol">Rol</label>
              <${Select}
                id="usuarios-rol"
                value=${find.role}
                onChange=${(/** @type {string} */ role) => setFind({ ...find, role })}
                options=${[{ value: '', label: 'Todos los roles' }, ...Object.keys(ROLE_LEVEL).map((role) => ({ value: role, label: roleLabel(role) }))]}
              />
              <label class="sr-only" for="usuarios-area">Área</label>
              <${Select}
                id="usuarios-area"
                value=${find.area ?? ''}
                onChange=${(/** @type {string} */ area) => setFind({ ...find, area })}
                options=${[{ value: '', label: 'Todas las áreas' }, ...areaOptions(config.data?.areas).slice(1)]}
              />
              ${revoked ? html`<${Checkbox} id="ver-revocados" checked=${showRevoked} onChange=${setShowRevoked} label=${`Mostrar los revocados (${revoked})`} />` : null}
              <${Checkbox} id="sin-actividad" checked=${idle} onChange=${setIdle} label=${`Sin actividad en ${days} días`} />
              <${Checkbox} id="kit-desactualizado" checked=${outdated} onChange=${setOutdated} label="Kit desactualizado" />
              <${Checkbox} id="por-revisar" checked=${due} onChange=${setDue} label="Accesos por revisar" />
            </div>
            ${
              due
                ? html`${reviews.error ? html`<${ErrorBanner} ...${reviews.error} onRetry=${reviews.reload} />` : null}
                    <div class="px-4 pb-3">
                      ${
                        reviews.data
                          ? html`<${DueReviews} reviews=${reviews.data} empty="No hay accesos por revisar." />`
                          : html`<${Spinner} label="Buscando los accesos por revisar" />`
                      }
                    </div>`
                : html`<${UserTable} users=${shown} kitVersion=${kit.data?.version} />`
            }
            <p class="px-4 py-2 border-t border-linea text-nota text-suave" aria-live="polite">${shown.length} de ${plural(all.length, 'usuario', 'usuarios')}</p>
          </div>`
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
