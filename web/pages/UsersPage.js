// @ts-check
import { Checkbox } from '../components/atoms/Checkbox.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { UserTable } from '../components/organisms/UserTable.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { html, useState } from '../core/html.js';
import { useApi } from '../hooks/useApi.js';

/** @typedef {import('../core/types.js').PanelUser} PanelUser */

/** The users of the knowledge base; the revoked ones are hidden unless asked for. */
export function UsersPage() {
  /** @type {import('../hooks/useApi.js').ApiState<PanelUser[]>} */
  const users = useApi('/users');
  const [showRevoked, setShowRevoked] = useState(false);
  const all = users.data ?? [];
  const revoked = all.filter((user) => !user.active).length;

  return html`<${PageTemplate} title="Usuarios" actions=${html`<${Link} to="/usuarios/nuevo" variant="primary">Nuevo usuario<//>`}>
    ${users.error ? html`<${ErrorBanner} ...${users.error} onRetry=${users.reload} />` : null}
    ${
      users.data
        ? html`${revoked ? html`<${Checkbox} id="ver-revocados" checked=${showRevoked} onChange=${setShowRevoked} label=${`Mostrar los revocados (${revoked})`} />` : null}
            <${UserTable} users=${showRevoked ? all : all.filter((user) => user.active)} />`
        : users.loading
          ? html`<${Spinner} label="Cargando los usuarios" />`
          : null
    }
  <//>`;
}
