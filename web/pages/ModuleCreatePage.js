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
import { navigate } from '../core/router.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { showToast } from '../hooks/useToast.js';

/**
 * @typedef {import('../core/projects.js').ModuleValues} ModuleValues
 * @typedef {import('../hooks/useSubmit.js').Failure} Failure
 */

/**
 * A module of `project` with the same ID is a problem of the code; one with a very similar title, of the
 * title. Either way the form lists them, to open one instead.
 * @param {string} project
 */
function explainFor(project) {
  /** @param {unknown} error @param {Failure} failure @returns {Failure} */
  return (error, failure) => {
    if (!(error instanceof ApiError && error.code === 'POSSIBLE_DUPLICATE')) return failure;
    // «Ya existe MOD-ERP-CXC» names the module that has the ID; «Hay entradas muy similares…» names none.
    const sameId = failure.similar.some((item) => item.id.startsWith(`MOD-${project}-`) && error.message.includes(item.id));
    return {
      ...failure,
      fields: sameId
        ? { codigo: 'Ya hay un módulo con ese código en el proyecto.' }
        : { titulo: 'Hay módulos con un título muy parecido: revise la lista de arriba.' },
    };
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
  const back = { to: `/proyectos/${project}`, label: project || 'Proyecto' };
  const create = useSubmit(async (/** @type {ModuleValues} */ values) => {
    const result = /** @type {{ id: string, commit: string }} */ (await api.post(`/projects/${project}/modules`, toNewModule(values)));
    showToast({ kind: 'ok', title: 'Módulo creado', detail: `${result.id}, commit ${shortSha(result.commit)}` });
    navigate(`/entradas/${result.id}`);
  }, explainFor(project));

  if (!known) {
    return html`<${PageTemplate} title="Nuevo módulo" back=${{ to: '/proyectos', label: 'Proyectos' }}>
      <${EmptyState} title="No existe ese proyecto."><${Link} to="/proyectos">Volver a Proyectos<//><//>
    <//>`;
  }
  return html`<${PageTemplate} title=${`Nuevo módulo de ${project}`} back=${back}>
    <${ModuleForm}
      project=${project}
      initial=${moduleValues()}
      busy=${create.busy}
      error=${create.failure?.error ?? null}
      fieldErrors=${create.failure?.fields}
      similar=${create.failure?.similar}
      onSubmit=${create.submit}
      onCancel=${() => navigate(`/proyectos/${project}`)}
    />
  <//>`;
}
