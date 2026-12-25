// @ts-check
import { Spinner } from '../components/atoms/Spinner.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { DocumentForm } from '../components/organisms/DocumentForm.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { documentValues, registerPath } from '../core/documents.js';
import { ENTRY_ID } from '../core/entries.js';
import { shortSha } from '../core/format.js';
import { html } from '../core/html.js';
import { PROJECT_CODE } from '../core/projects.js';
import { navigate } from '../core/router.js';
import { hasRole } from '../core/roles.js';
import { useApi } from '../hooks/useApi.js';
import { useDraft } from '../hooks/useDraft.js';
import { useLeaveGuard } from '../hooks/useLeaveGuard.js';
import { useSession } from '../hooks/useSession.js';
import { showToast } from '../hooks/useToast.js';
import { useUpload } from '../hooks/useUpload.js';

/**
 * @typedef {import('../core/types.js').PanelConfig} PanelConfig
 * @typedef {import('../core/types.js').ProjectSummary} ProjectSummary
 * @typedef {import('../core/types.js').ModuleSummary} ModuleSummary
 * @typedef {import('../core/types.js').RegisteredDocument} RegisteredDocument
 * @typedef {import('../core/documents.js').DocumentValues} DocumentValues
 */

/** Where the form keeps what was written (SC-2026-029): a reload or a new sign-in brings it back. */
const DRAFT = 'documento-nuevo';

/** Asked before leaving while a file is on its way: leaving cancels it. */
export const LEAVE_UPLOAD = 'El archivo se está enviando: si sale ahora, el envío se cancela. ¿Salir de todos modos?';
/** Asked when the whole file is out: leaving no longer stops it, it only hides the result. */
export const LEAVE_SAVING =
  'El servidor ya recibió el archivo y lo está guardando: si sale ahora, no verá el resultado (revíselo después en Documentos). ¿Salir de todos modos?';

/**
 * Registering a document: its file goes to the vault untouched, with a DOC note that describes it. The
 * address may bring the project and the module (`?proyecto=ERP&modulo=MOD-ERP-CXC`).
 * @param {{ params: Record<string, string> }} props
 */
export function DocumentRegisterPage({ params }) {
  // Only valid codes go into an address of the API, nor into the form.
  const firstProject = PROJECT_CODE.test(params['proyecto'] ?? '') ? (params['proyecto'] ?? '') : '';
  const firstModule = firstProject && ENTRY_ID.test(params['modulo'] ?? '') ? (params['modulo'] ?? '') : '';
  const [project, setProject] = useDraft(`${DRAFT}:proyecto`, firstProject);
  /** @type {import('../hooks/useApi.js').ApiState<ProjectSummary[]>} */
  const projects = useApi('/projects');
  /** @type {import('../hooks/useApi.js').ApiState<PanelConfig>} */
  const config = useApi('/config');
  // Who keeps it up to date is chosen among the people (SC-2026-049): only an administrator lists them.
  const session = useSession();
  /** @type {import('../hooks/useApi.js').ApiState<import('../core/types.js').PanelUser[]>} */
  const people = useApi(hasRole(session?.user.role ?? '', 'admin') ? '/users' : null);
  /** @type {import('../hooks/useApi.js').ApiState<ModuleSummary[]>} */
  const modules = useApi(PROJECT_CODE.test(project) ? `/projects/${project}/modules` : null);
  const upload = useUpload();
  const release = useLeaveGuard(upload.busy, upload.delivered ? LEAVE_SAVING : LEAVE_UPLOAD);

  const register = async (/** @type {DocumentValues} */ values, /** @type {File} */ file) => {
    const result = /** @type {RegisteredDocument | undefined} */ (await upload.send(registerPath(values, file.name), file));
    if (!result) return;
    release();
    showToast({ kind: 'ok', title: 'Documento registrado', detail: `${result.id}, commit ${shortSha(result.commit)}` });
    navigate(`/documentos/${result.id}`);
  };
  const abort = () => {
    upload.abort();
    showToast({ kind: 'ok', title: 'Envío cancelado', detail: 'El documento no se registró.' });
  };

  let content = html`<${Spinner} label="Preparando el formulario" />`;
  const failed = projects.error ?? config.error;
  if (failed) {
    content = html`<${ErrorBanner}
      ...${failed}
      onRetry=${() => {
        projects.reload();
        config.reload();
      }}
    />`;
  } else if (projects.data && config.data) {
    content = html`<${DocumentForm}
      initial=${documentValues(firstProject, firstModule)}
      users=${people.data}
      draftKey=${DRAFT}
      projects=${projects.data}
      modules=${project && !modules.loading ? modules.data : undefined}
      limits=${{ formatos: config.data.formatos, maxBytes: config.data.limites.maxDocumentBytes }}
      progress=${upload.progress}
      failure=${upload.failure}
      onProjectChange=${setProject}
      onSubmit=${register}
      onCancel=${() => navigate('/documentos')}
      onAbort=${abort}
    />`;
  }
  return html`<${PageTemplate} title="Registrar documento">
    ${modules.error ? html`<${ErrorBanner} ...${modules.error} onRetry=${modules.reload} />` : null}
    ${content}
  <//>`;
}
