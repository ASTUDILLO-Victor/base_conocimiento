// @ts-check
import { Checkbox } from '../components/atoms/Checkbox.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { UserTable } from '../components/organisms/UserTable.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { html, useState } from '../core/html.js';
import { filterByKit, withKitUsage } from '../core/kit.js';
import { useApi } from '../hooks/useApi.js';

/** @typedef {import('../core/types.js').PanelUser} PanelUser */

/**
 * The users of the knowledge base; the revoked ones are hidden unless asked for. Each one with their kit
 * of Claude Code and their last MCP activity (SC-2026-033), and filters for who does not use it.
 */
export function UsersPage() {
  /** @type {import('../hooks/useApi.js').ApiState<PanelUser[]>} */
  const users = useApi('/users');
  /** @type {import('../hooks/useApi.js').ApiState<import('../core/kit.js').KitUsage>} */
  const kit = useApi('/kit');
  const [showRevoked, setShowRevoked] = useState(false);
  const [idle, setIdle] = useState(false);
  const [outdated, setOutdated] = useState(false);
  const all = withKitUsage(users.data ?? [], kit.data);
  const revoked = all.filter((user) => !user.active).length;
  const shown = filterByKit(showRevoked ? all : all.filter((user) => user.active), { idle, outdated });
  const days = kit.data?.dias_sin_actividad ?? 14;

  return html`<${PageTemplate} title="Usuarios" actions=${html`<${Link} to="/usuarios/nuevo" variant="primary">Nuevo usuario<//>`}>
    ${users.error ? html`<${ErrorBanner} ...${users.error} onRetry=${users.reload} />` : null}
    ${kit.error ? html`<${ErrorBanner} ...${kit.error} onRetry=${kit.reload} />` : null}
    ${
      users.data
        ? html`<div class="kb-actions">
              ${revoked ? html`<${Checkbox} id="ver-revocados" checked=${showRevoked} onChange=${setShowRevoked} label=${`Mostrar los revocados (${revoked})`} />` : null}
              <${Checkbox} id="sin-actividad" checked=${idle} onChange=${setIdle} label=${`Sin actividad en ${days} días`} />
              <${Checkbox} id="kit-desactualizado" checked=${outdated} onChange=${setOutdated} label="Kit desactualizado" />
            </div>
            <${UserTable} users=${shown} kitVersion=${kit.data?.version} />`
        : users.loading
          ? html`<${Spinner} label="Cargando los usuarios" />`
          : null
    }
  <//>`;
}
