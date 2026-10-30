// @ts-check
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { ProjectTable } from '../components/organisms/ProjectTable.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { html } from '../core/html.js';
import { useApi } from '../hooks/useApi.js';

/** @typedef {import('../core/types.js').ProjectSummary} ProjectSummary */

/** The projects of the knowledge base, with how much each one holds. */
export function ProjectsPage() {
  /** @type {import('../hooks/useApi.js').ApiState<ProjectSummary[]>} */
  const projects = useApi('/projects');
  return html`<${PageTemplate} title="Proyectos" actions=${html`<${Link} to="/proyectos/nuevo" variant="primary">Nuevo proyecto<//>`}>
    ${projects.error ? html`<${ErrorBanner} ...${projects.error} onRetry=${projects.reload} />` : null}
    ${projects.data ? html`<${ProjectTable} projects=${projects.data} />` : projects.loading ? html`<${Spinner} label="Cargando los proyectos" />` : null}
  <//>`;
}
