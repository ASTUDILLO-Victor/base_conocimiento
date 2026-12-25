// @ts-check
import { Link } from '../components/atoms/Link.js';
import { EmptyState } from '../components/molecules/EmptyState.js';
import { ModuleForm } from '../components/organisms/ModuleForm.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { ApiError } from '../core/errors.js';
import { shortSha } from '../core/format.js';
import { html } from '../core/html.js';
import { moduleValues, PROJECT_CODE, toNewModule } from '../core/projects.js';
import { currentPath, navigate, navigateFrom } from '../core/router.js';
import { useApi } from '../hooks/useApi.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { showToast } from '../hooks/useToast.js';

/**
 * @typedef {import('../core/projects.js').ModuleValues} ModuleValues
 * @typedef {import('../hooks/useSubmit.js').Failure} Failure
 * @typedef {import('../core/types.js').PanelConfig} PanelConfig
 * @typedef {import('../core/types.js').ProjectSummary} ProjectSummary
 */

/**
 * Which field a duplicate of the server is about: the code when it names a module of `project` (its
 * ID, or its file, which starts with the ID); the title when it lists modules with a similar one. The
 * form lists those entries, to open one instead.
 * @param {string} project
 */
export function explainFor(project) {
  /** @param {unknown} error @param {Failure} failure @returns {Failure} */
  return (error, failure) => {
    if (!(error instanceof ApiError && error.code === 'POSSIBLE_DUPLICATE')) return failure;
    // «Ya existe MOD-ERP-CXC» and «Ya existe el archivo …/MOD-ERP-CXC.md» name the module; «Hay entradas muy similares…» does not.
    if (error.message.includes(`MOD-${project}-`)) return { ...failure, fields: { codigo: 'Ya hay un módulo con ese código en el proyecto.' } };
    if (failure.similar.length) return { ...failure, fields: { titulo: 'Hay módulos con un título muy parecido: revise la lista de arriba.' } };
    return failure;
  };
}

/**
 * Creating a module of a project: its MOD note with the views of its options, changes and documents.
 * Then the panel opens the new entry, where its sections are completed.
 * @param {{ params: Record<string, string> }} props
 */
export function ModuleCreatePage({ params }) {
  const project = params['codigo'] ?? '';
  const known = PROJECT_CODE.test(project);
  /** @type {import('../hooks/useApi.js').ApiState<PanelConfig>} */
  const config = useApi(known ? '/config' : null);
  // The repositories of this project only, from its card (SC-2026-054): never the list of every project.
  /** @type {import('../hooks/useApi.js').ApiState<import('../core/types.js').ProjectOverview>} */
  const overview = useApi(known ? `/projects/${project}` : null);
  const listed = overview.data?.ficha.frontmatter['repositorios'];
  const repositories = Array.isArray(listed) ? listed.map(String) : [];
  const create = useSubmit(async (/** @type {ModuleValues} */ values) => {
    const from = currentPath();
    const result = /** @type {{ id: string, commit: string }} */ (await api.post(`/projects/${project}/modules`, toNewModule(values)));
    showToast({ kind: 'ok', title: 'Módulo creado', detail: `${result.id}, commit ${shortSha(result.commit)}` });
    navigateFrom(from, `/entradas/${result.id}`);
  }, explainFor(project));

  if (!known) {
    return html`<${PageTemplate} title="Nuevo módulo">
      <${EmptyState} title="No existe ese proyecto."><${Link} to="/proyectos">Volver a Proyectos<//><//>
    <//>`;
  }
  return html`<${PageTemplate} title=${`Nuevo módulo de ${project}`}>
    <${ModuleForm}
      project=${project}
      initial=${moduleValues()}
      draftKey=${`modulo-nuevo:${project}`}
      busy=${create.busy}
      error=${create.failure?.error ?? null}
      fieldErrors=${create.failure?.fields}
      similar=${create.failure?.similar}
      maxBodyBytes=${config.data?.limites.maxBodyBytes}
      repositories=${repositories}
      onSubmit=${create.submit}
      onCancel=${() => navigate(`/proyectos/${project}`)}
    />
  <//>`;
}
