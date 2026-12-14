// @ts-check
import { Spinner } from '../components/atoms/Spinner.js';
import { Textarea } from '../components/atoms/Textarea.js';
import { ConfirmDialog } from '../components/molecules/ConfirmDialog.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { EntryForm } from '../components/organisms/EntryForm.js';
import { PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { ENTRY_ID } from '../core/entries.js';
import { ApiError } from '../core/errors.js';
import { shortSha } from '../core/format.js';
import { html, useState } from '../core/html.js';
import { entryTypes, entryValues, formFieldOf, toNewEntry, toNewEntryProposal } from '../core/new-entry.js';
import { PROJECT_CODE } from '../core/projects.js';
import { MAX_REASON_PROPOSAL, MIN_REASON } from '../core/proposals.js';
import { currentPath, navigate, navigateFrom, setLeaveGuard } from '../core/router.js';
import { useApi } from '../hooks/useApi.js';
import { useDraft } from '../hooks/useDraft.js';
import { useEntrySearch } from '../hooks/useEntrySearch.js';
import { useFocusLater } from '../hooks/useFocusLater.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { showToast } from '../hooks/useToast.js';

/**
 * @typedef {import('../core/new-entry.js').NewEntryValues} NewEntryValues
 * @typedef {import('../core/types.js').PanelConfig} PanelConfig
 * @typedef {import('../core/types.js').ProjectSummary} ProjectSummary
 * @typedef {import('../core/types.js').ModuleSummary} ModuleSummary
 * @typedef {import('../core/types.js').ProposalCreated} ProposalCreated
 * @typedef {import('../hooks/useSubmit.js').Failure} Failure
 */

const DRAFT = 'entrada-nueva';

/**
 * What the form shows for a refusal of the server: each problem next to its field (those of the API's
 * checks and those of the vault's rules), a similar title on the title, and what to do when the entry
 * is sensitive. @param {unknown} error @param {Failure} failure @returns {Failure}
 */
export function explainNewEntry(error, failure) {
  if (!(error instanceof ApiError)) return failure;
  /** @type {Record<string, string>} */
  const fields = {};
  for (const [path, message] of Object.entries(failure.fields)) fields[formFieldOf(path)] ??= message;
  const details = /** @type {{ problemas?: unknown } | null | undefined} */ (error.details);
  if (error.code === 'VALIDATION_FAILED' && Array.isArray(details?.problemas)) {
    for (const problem of details.problemas) {
      if (typeof problem?.field === 'string' && typeof problem.message === 'string') fields[formFieldOf(problem.field)] ??= problem.message;
    }
  }
  if (error.code === 'POSSIBLE_DUPLICATE' && failure.similar.length)
    fields['titulo'] ??= 'Hay entradas parecidas (por el título, la incidencia o los commits): revise la lista de arriba.';
  if (error.code === 'SENSITIVE_CHANGE') {
    return { ...failure, fields, error: { ...failure.error, detail: 'Una entrada así necesita una propuesta que apruebe otro revisor o administrador.' } };
  }
  return { ...failure, fields };
}

/**
 * A new entry: a fix, a feature, a decision, knowledge, architecture, an option or a new option, in a
 * project and, if it has one, a module. `?proyecto=ERP&tipo=fix&modulo=MOD-ERP-CXC` opens it with those
 * chosen. A sensitive entry (restricted, or with a compliance flag) is not published: the page offers
 * to propose its creation, which another reviewer or administrator approves.
 * @param {{ params: Record<string, string> }} props
 */
export function EntryCreatePage({ params }) {
  // What it affects, what it relates to and the option it adds are found, not typed (SC-2026-027).
  const search = useEntrySearch();
  // Only valid codes go into an address of the API, nor into the form.
  const firstProject = PROJECT_CODE.test(params['proyecto'] ?? '') ? (params['proyecto'] ?? '') : '';
  const firstModule = firstProject && ENTRY_ID.test(params['modulo'] ?? '') ? (params['modulo'] ?? '') : '';
  // The project is a draft too: after a 401, the form comes back with the modules of the one it had.
  const [project, setProject] = useDraft(`${DRAFT}:proyecto`, firstProject);
  /** @type {import('../hooks/useApi.js').ApiState<ProjectSummary[]>} */
  const projects = useApi('/projects');
  /** @type {import('../hooks/useApi.js').ApiState<PanelConfig>} */
  const config = useApi('/config');
  /** @type {import('../hooks/useApi.js').ApiState<ModuleSummary[]>} */
  const modules = useApi(PROJECT_CODE.test(project) ? `/projects/${project}/modules` : null);
  const [sent, setSent] = useState(/** @type {NewEntryValues | null} */ (null));
  const [proposing, setProposing] = useState(false);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  const focusLater = useFocusLater();

  const types = config.data ? entryTypes(config.data.tipos_creables) : [];
  const sectionsOf = config.data?.secciones ?? {};
  const firstType = types.includes(params['tipo'] ?? '') ? (params['tipo'] ?? '') : '';

  const create = useSubmit(async (/** @type {NewEntryValues} */ values) => {
    setSent(values);
    const from = currentPath();
    const result = /** @type {{ id: string, commit: string }} */ (await api.post('/entries', toNewEntry(values, sectionsOf[values.tipo] ?? [])));
    showToast({ kind: 'ok', title: 'Entrada creada', detail: `${result.id}, commit ${shortSha(result.commit)}` });
    setLeaveGuard(null);
    navigateFrom(from, `/entradas/${result.id}`);
  }, explainNewEntry);

  const propose = useSubmit(async (/** @type {NewEntryValues} */ values) => {
    const from = currentPath();
    const result = /** @type {ProposalCreated} */ (await api.post('/proposals', toNewEntryProposal(values, sectionsOf[values.tipo] ?? [], reason)));
    showToast({ kind: 'ok', title: `Propuesta ${result.id} creada`, detail: 'La entrada se crea cuando otro revisor o administrador la apruebe.' });
    setLeaveGuard(null);
    navigateFrom(from, `/propuestas/${result.id}`);
  });
  const confirmProposal = async () => {
    if (!sent) return;
    const length = reason.trim().length;
    if (length < MIN_REASON || length > MAX_REASON_PROPOSAL) {
      setReasonError(`Explique el motivo en ${MIN_REASON} a ${MAX_REASON_PROPOSAL} caracteres: lo lee quien revisa la propuesta.`);
      focusLater('propuesta-motivo');
      return;
    }
    await propose.submit(sent);
    setProposing(false);
  };

  const sensitive = create.failure?.suggestion === 'proponer_crear' && sent !== null;
  const createError = create.failure
    ? {
        ...create.failure.error,
        ...(sensitive
          ? {
              action: {
                label: 'Proponer la creación',
                onClick: () => {
                  setReason('');
                  setReasonError('');
                  propose.clear();
                  setProposing(true);
                },
              },
            }
          : {}),
      }
    : null;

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
    content = html`<${EntryForm}
      initial=${entryValues(firstProject, firstType, firstModule)}
      draftKey=${DRAFT}
      projects=${projects.data}
      modules=${project && !modules.loading ? (modules.data ?? undefined) : undefined}
      types=${types}
      sectionsOf=${sectionsOf}
      maxBodyBytes=${config.data.limites.maxBodyBytes}
      busy=${create.busy}
      error=${createError}
      fieldErrors=${create.failure?.fields}
      similar=${create.failure?.similar}
      search=${search}
      onProjectChange=${setProject}
      onSubmit=${create.submit}
      onCancel=${() => navigate('/entradas')}
    />`;
  }

  return html`<${PageTemplate} title="Nueva entrada">
    ${modules.error ? html`<${ErrorBanner} ...${modules.error} onRetry=${modules.reload} />` : null}
    ${propose.failure ? html`<${ErrorBanner} ...${propose.failure.error} />` : null}
    ${content}
    <${ConfirmDialog}
      id="proponer-creacion"
      open=${proposing}
      title="¿Proponer la creación?"
      description=${sent ? `La entrada «${sent.titulo.trim()}» se crea cuando otro revisor o administrador apruebe la propuesta.` : ''}
      confirmLabel="Proponer"
      busy=${propose.busy}
      onConfirm=${confirmProposal}
      onCancel=${() => setProposing(false)}
    >
      <${Field} id="propuesta-motivo" label="Motivo" error=${reasonError}>
        <${Textarea}
          id="propuesta-motivo"
          value=${reason}
          onInput=${(/** @type {string} */ value) => {
            setReason(value);
            setReasonError('');
          }}
          rows=${3}
          maxLength=${MAX_REASON_PROPOSAL}
          invalid=${Boolean(reasonError)}
          describedBy=${reasonError ? 'propuesta-motivo-error' : undefined}
          required
        />
      <//>
    <//>
  <//>`;
}
