// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { HealthReport } from '../components/organisms/HealthReport.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { html } from '../core/html.js';
import { useApi } from '../hooks/useApi.js';

/** @typedef {import('../core/types.js').HealthData} HealthData */

/** The full consistency report of the vault, the same one `audit_vault` gives an administrator agent. */
export function HealthPage() {
  /** @type {import('../hooks/useApi.js').ApiState<HealthData>} */
  const health = useApi('/health');
  return html`<${PageTemplate}
    title="Salud del vault"
    actions=${html`<${Button} variant="secondary" busy=${health.loading} onClick=${health.reload}>Revisar de nuevo<//>`}
  >
    ${health.error ? html`<${ErrorBanner} ...${health.error} onRetry=${health.reload} />` : null}
    ${health.data ? html`<${HealthReport} report=${health.data} />` : health.loading ? html`<${Spinner} label="Revisando el vault" />` : null}
  <//>`;
}
