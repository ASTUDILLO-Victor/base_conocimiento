// @ts-check
import { ProjectForm } from '../components/organisms/ProjectForm.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { ApiError } from '../core/errors.js';
import { shortSha } from '../core/format.js';
import { html } from '../core/html.js';
import { projectValues, toNewProject } from '../core/projects.js';
import { currentPath, navigate, navigateFrom } from '../core/router.js';
import { useApi } from '../hooks/useApi.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { showToast } from '../hooks/useToast.js';

/**
 * @typedef {import('../core/projects.js').ProjectValues} ProjectValues
 * @typedef {import('../hooks/useSubmit.js').Failure} Failure
 */

/**
 * The server names the field of a repeated code or folder (`details.problemas`); the title says which.
 * @param {unknown} error
 * @param {Failure} failure
 */
function explain(error, failure) {
  if (!(error instanceof ApiError && error.code === 'POSSIBLE_DUPLICATE')) return failure;
  return { ...failure, error: { ...failure.error, title: failure.fields['slug'] ? 'La carpeta ya es de otro proyecto' : 'El proyecto ya existe' } };
}

/** Registering a project: its PRY note and its IDX note with the views, in one commit. */
export function ProjectCreatePage() {
  // Who may be responsible and the areas to choose from (SC-2026-049); without them the form still works.
  /** @type {import('../hooks/useApi.js').ApiState<import('../core/types.js').PanelUser[]>} */
  const users = useApi('/users');
  /** @type {import('../hooks/useApi.js').ApiState<import('../core/types.js').PanelConfig>} */
  const config = useApi('/config');
  const create = useSubmit(async (/** @type {ProjectValues} */ values) => {
    const body = toNewProject(values);
    const from = currentPath();
    const result = /** @type {{ id: string, commit: string }} */ (await api.post('/projects', body));
    showToast({ kind: 'ok', title: 'Proyecto creado', detail: `${result.id}, commit ${shortSha(result.commit)}` });
    navigateFrom(from, `/proyectos/${body.codigo}`);
  }, explain);
  return html`<${PageTemplate} title="Nuevo proyecto">
    <${ProjectForm}
      initial=${projectValues()}
      users=${users.data}
      areas=${config.data?.areas}
      draftKey="proyecto-nuevo"
      busy=${create.busy}
      error=${create.failure?.error ?? null}
      fieldErrors=${create.failure?.fields}
      onSubmit=${create.submit}
      onCancel=${() => navigate('/proyectos')}
    />
  <//>`;
}
