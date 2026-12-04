// @ts-check
import { Button } from '../components/atoms/Button.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { Textarea } from '../components/atoms/Textarea.js';
import { ConfirmDialog } from '../components/molecules/ConfirmDialog.js';
import { EmptyState } from '../components/molecules/EmptyState.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { Tabs } from '../components/molecules/Tabs.js';
import { DiffView } from '../components/organisms/DiffView.js';
import { EntryBody } from '../components/organisms/EntryBody.js';
import { EntryFacts } from '../components/organisms/EntryFacts.js';
import { EntryLinks } from '../components/organisms/EntryLinks.js';
import { FieldsForm, MAX_REASON } from '../components/organisms/FieldsForm.js';
import { HistoryList } from '../components/organisms/HistoryList.js';
import { PendingProposals } from '../components/organisms/PendingProposals.js';
import { ProposeForm } from '../components/organisms/ProposeForm.js';
import { SectionForm } from '../components/organisms/SectionForm.js';
import { ValidationReport } from '../components/organisms/ValidationReport.js';
import { PAGE_TITLE, PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import {
  commitRepository,
  editableFields,
  editableSections,
  ENTRY_ID,
  isEditable,
  linkedId,
  notEditedBecause,
  projectCodeOf,
  typeLabel,
} from '../core/entries.js';
import { ApiError } from '../core/errors.js';
import { formatDateTime, shortSha } from '../core/format.js';
import { html, useState } from '../core/html.js';
import { PROJECT_CODE } from '../core/projects.js';
import { allowedKinds, isSensitiveNote, kindFor, proposalBody, proposalFromChange, proposalStart } from '../core/proposals.js';
import { hasRole } from '../core/roles.js';
import { currentPath, navigateFrom, setLeaveGuard } from '../core/router.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { useDraft } from '../hooks/useDraft.js';
import { useFocusLater } from '../hooks/useFocusLater.js';
import { useSession } from '../hooks/useSession.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { showToast } from '../hooks/useToast.js';
import { EntryUsage } from '../components/organisms/EntryUsage.js';
import { EvidenceBox } from '../components/organisms/EvidenceBox.js';
import { VerdictBox } from '../components/organisms/VerdictBox.js';
import { awaitsVerdict, verdictBody } from '../core/verification.js';

/**
 * @typedef {import('../core/types.js').EntryDetail} EntryDetail
 * @typedef {import('../core/types.js').EntryHistory} EntryHistory
 * @typedef {import('../core/types.js').EntryUpdate} EntryUpdate
 * @typedef {import('../core/types.js').EntryValidation} EntryValidation
 * @typedef {import('../core/types.js').CommitInfo} CommitInfo
 * @typedef {import('../core/types.js').Diff} Diff
 * @typedef {import('../components/organisms/FieldsForm.js').EntryChange} EntryChange
 * @typedef {import('../hooks/useSubmit.js').Failure} Failure
 * @typedef {import('../core/types.js').ModuleSummary} ModuleSummary
 * @typedef {import('../core/types.js').ProjectOverview} ProjectOverview
 * @typedef {import('../core/types.js').ProposalCreated} ProposalCreated
 * @typedef {import('../core/proposals.js').ProposalValues} ProposalValues
 * @typedef {import('../core/types.js').SearchResults} SearchResults
 * @typedef {import('../core/types.js').ProposalList} ProposalList
 * @typedef {'view' | 'fields' | 'sections' | 'propose'} Mode
 */

const HISTORY_SIZE = 30;
const TABS = [
  { key: 'contenido', label: 'Contenido' },
  { key: 'ficha', label: 'Ficha' },
  { key: 'enlaces', label: 'Enlaces' },
  { key: 'historial', label: 'Historial' },
];
/** The address `?editar=campos` or `?editar=secciones` opens the page ready to edit. */
const EDIT_MODES = /** @type {Record<string, Mode>} */ ({ campos: 'fields', secciones: 'sections' });

/** What the panel suggests when the service refuses a change. @param {unknown} error @param {Failure} failure @returns {Failure} */
function explain(error, failure) {
  if (!(error instanceof ApiError)) return failure;
  if (error.code === 'VERSION_CONFLICT') {
    return {
      ...failure,
      error: { ...failure.error, detail: 'Alguien la modificó mientras usted la editaba. Cancele para ver la versión actual y vuelva a hacer el cambio.' },
    };
  }
  if (error.code === 'SENSITIVE_CHANGE') {
    return { ...failure, error: { ...failure.error, detail: 'Necesita una propuesta que apruebe otro revisor o administrador.' } };
  }
  return failure;
}

/**
 * Another page of the panel for notes of some types, where they are managed; a reviewer reaches only
 * the proposals.
 * @param {EntryDetail} entry
 * @param {boolean} admin
 */
function managedAt(entry, admin) {
  const { tipo, usuario, codigo } = entry.frontmatter;
  if (tipo === 'propuesta') return { to: `/propuestas/${entry.id}`, label: 'Revisar la propuesta' };
  if (!admin) return undefined;
  if (tipo === 'usuario' && typeof usuario === 'string') return { to: `/usuarios/${usuario}`, label: 'Abrir el usuario' };
  if (tipo === 'documento') return { to: `/documentos/${entry.id}`, label: 'Abrir el documento' };
  if (tipo === 'proyecto' && typeof codigo === 'string') return { to: `/proyectos/${codigo}`, label: 'Abrir el proyecto' };
  return undefined;
}

/**
 * What a proposal from the page is about: the entry as it was read.
 * @param {EntryDetail} entry
 * @returns {import('../core/proposals.js').ProposalTarget}
 */
function targetOf(entry) {
  return {
    id: entry.id,
    version: entry.version,
    title: String(entry.frontmatter['titulo'] ?? ''),
    module: linkedId(entry.frontmatter['modulo']),
    body: entry.body,
    frontmatter: entry.frontmatter,
  };
}

/**
 * One entry of the vault: its content, its fields, its links and its history. A reviewer or an
 * administrator can change its fields and its sections, propose what needs another reviewer (renaming,
 * moving, retiring with the entry that replaces it, reactivating, archiving, restricting, deleting,
 * replacing the body or, on a restricted note, changing its fields), check it against the rules and see
 * what each commit changed; only the administrator brings back an earlier version (the server refuses the
 * rest). A change the server refuses as sensitive becomes a proposal with what was typed. The page says
 * when the entry has a proposal waiting, and which one replaces it once retired (SC-2026-022).
 * @param {{ params: Record<string, string> }} props
 */
export function EntryDetailPage({ params }) {
  const id = params['id'] ?? '';
  // Only a valid ID goes into the API path: the browser would take '..' as a step up.
  const known = ENTRY_ID.test(id);
  const path = `/entries/${id}`;
  const session = useSession();
  const admin = hasRole(session?.user.role ?? '', 'admin');
  /** @type {import('../hooks/useApi.js').ApiState<EntryDetail>} */
  const entry = useApi(known ? path : null);
  // The mode is a draft too: after a 401, signing in again goes back to the form that was open.
  const [mode, setMode] = useDraft(`entrada:${id}:modo`, /** @type {Mode} */ (EDIT_MODES[params['editar'] ?? ''] ?? 'view'));
  const [tab, setTab] = useState('contenido');
  /** @type {import('../hooks/useApi.js').ApiState<EntryHistory>} */
  const history = useApi(known && tab === 'historial' ? `${path}/history?limit=${HISTORY_SIZE}` : null);
  const [diff, setDiff] = useState(/** @type {{ sha: string, title: string, diff: Diff } | null} */ (null));
  const [validation, setValidation] = useState(/** @type {EntryValidation | null} */ (null));
  const [restoring, setRestoring] = useState(/** @type {CommitInfo | null} */ (null));
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  // The last change sent: if the server asks for a proposal, the proposal starts from it.
  const [lastChange, setLastChange] = useState(/** @type {EntryChange | null} */ (null));
  const [proposalInitial, setProposalInitial] = useState(/** @type {ProposalValues} */ (proposalStart('', {})));
  // «Proponer un cambio de campos» (SC-2026-022): the fields form, whose changes become a proposal instead of being saved.
  const [fieldsAsProposal, setFieldsAsProposal] = useDraft(`entrada:${id}:campos-propuesta`, false);
  // The search for the entry that replaces a retired one.
  const [replacementQuery, setReplacementQuery] = useState('');
  const [replacementResults, setReplacementResults] = useState(/** @type {SearchResults['results'] | undefined} */ (undefined));
  const focusLater = useFocusLater();
  const data = entry.data;
  /** @type {import('../hooks/useApi.js').ApiState<ProposalList>} */
  const pending = useApi(known ? `/proposals?${new URLSearchParams({ estado: 'pendiente', entrada: id, limit: '5' })}` : null);
  const projectCode = data ? projectCodeOf(data.frontmatter) : undefined;
  /** @type {import('../hooks/useApi.js').ApiState<ModuleSummary[]>} */
  const modules = useApi(mode === 'propose' && projectCode && PROJECT_CODE.test(projectCode) ? `/projects/${projectCode}/modules` : null);
  // The commits of a change that does not name its repository link through the only one of its project.
  const changeCommits = data?.frontmatter['commits'];
  const needsProject = tab === 'ficha' && Array.isArray(changeCommits) && changeCommits.length > 0 && !commitRepository(data?.frontmatter ?? {}, undefined);
  /** @type {import('../hooks/useApi.js').ApiState<ProjectOverview>} */
  const project = useApi(needsProject && projectCode && PROJECT_CODE.test(projectCode) ? `/projects/${projectCode}` : null);
  const repository = data ? commitRepository(data.frontmatter, project.data?.ficha.frontmatter['repositorios']) : undefined;

  const refresh = () => {
    entry.reload();
    history.reload();
    setDiff(null);
    setValidation(null);
  };
  // The buttons that had the focus go away with the mode: the title takes it, as the page changed.
  const changeMode = (/** @type {Mode} */ next) => {
    setMode(next);
    focusLater(PAGE_TITLE);
  };
  const backToView = () => changeMode('view');
  const cancel = () => {
    save.clear();
    // What failed may have been a conflict: the page shows again the version on disk.
    entry.reload();
    backToView();
  };

  const save = useSubmit(async (/** @type {EntryChange} */ change) => {
    if (!data) return;
    setLastChange(change);
    if (change.operaciones.length) {
      const result = /** @type {EntryUpdate} */ (
        await api.patch(path, { expected_version: data.version, operaciones: change.operaciones, ...(change.motivo ? { motivo: change.motivo } : {}) })
      );
      showToast(
        result.sin_cambios
          ? { kind: 'ok', title: 'No había cambios que guardar' }
          : { kind: 'ok', title: 'Cambios guardados', detail: `Commit ${shortSha(result.commit)}` },
      );
      refresh();
    } else {
      showToast({ kind: 'ok', title: 'No había cambios que guardar' });
    }
    backToView();
  }, explain);

  /** Opens the form to propose a change, empty or starting from a change that needed one. @param {ProposalValues} start */
  const openProposal = (start) => {
    save.clear();
    propose.clear();
    setFieldsAsProposal(false);
    setProposalInitial(start);
    changeMode('propose');
  };
  const cancelProposal = () => {
    propose.clear();
    entry.reload();
    backToView();
  };
  /** The fields form, to save the changes or to propose them. @param {boolean} asProposal */
  const editFields = (asProposal) => {
    setFieldsAsProposal(asProposal);
    changeMode('fields');
  };
  /** What the fields form typed, as a proposal of changing them (SC-2026-022). @param {EntryChange} change */
  const proposeFields = (change) => {
    if (!data) return;
    if (!change.operaciones.length) {
      showToast({ kind: 'ok', title: 'No había cambios que proponer' });
      return;
    }
    openProposal(proposalFromChange('cambiar_campos', change, data.body, data.frontmatter));
  };
  const findReplacement = useAction(async () => {
    const result = /** @type {SearchResults} */ (await api.get(`/entries/search?${new URLSearchParams({ q: replacementQuery.trim(), limit: '8' })}`));
    setReplacementResults(result.results);
  });
  const propose = useSubmit(async (/** @type {ProposalValues} */ values) => {
    if (!data) return;
    const from = currentPath();
    const result = /** @type {ProposalCreated} */ (await api.post('/proposals', proposalBody(values, targetOf(data))));
    showToast({ kind: 'ok', title: `Propuesta ${result.id} creada`, detail: result.aviso ?? 'La aprueba o la rechaza otro revisor o administrador.' });
    // What was typed is in the proposal now: going to it does not ask before leaving the form.
    setLeaveGuard(null);
    navigateFrom(from, `/propuestas/${result.id}`);
  }, explain);

  // The verdict of a reviewer with its note, given here once the entry was read (SC-2026-019), at the version shown.
  const [verdictChoice, setVerdictChoice] = useState('');
  const [verdictNote, setVerdictNote] = useState('');
  const [verdictError, setVerdictError] = useState(/** @type {string | undefined} */ (undefined));
  const judge = useAction(async () => {
    if (!data) return;
    setVerdictError(undefined);
    try {
      await api.patch(path, verdictBody(data, verdictChoice, verdictNote));
      const titles = { verificado: 'Entrada verificada', devuelta: 'Entrada devuelta a su autor', 'no-verificable': 'Entrada marcada como no verificable' };
      showToast({ kind: 'ok', title: titles[/** @type {keyof typeof titles} */ (verdictChoice)] ?? 'Veredicto guardado', detail: data.id });
    } catch (error) {
      // Someone changed it since it was read: the page shows the version on disk.
      if (error instanceof ApiError && error.code === 'VERSION_CONFLICT') entry.reload();
      // Whoever wrote it or edited it last does not verify it, nor is verified a change whose commits are not on its
      // branch (SC-2026-020): the box says so where the reviewer is looking.
      if (error instanceof ApiError && (error.code === 'OWN_ENTRY' || error.code === 'EVIDENCE_NOT_FOUND')) setVerdictError(error.message);
      throw error;
    }
    setVerdictChoice('');
    setVerdictNote('');
    refresh();
  });

  // «Comprobar ahora» (SC-2026-020): whether the commits it declares are on its branch, asked again to the builder.
  const checkEvidence = useAction(async () => {
    await api.post(`${path}/evidence/check`);
    entry.reload();
  });

  const validate = useAction(async () => {
    setValidation(/** @type {EntryValidation} */ (await api.post(`${path}/validate`)));
    focusLater('entrada-validacion');
  });

  const showDiff = useAction(async (/** @type {number} */ index) => {
    const commits = history.data?.commits ?? [];
    const newer = commits[index];
    const older = commits[index + 1];
    if (!newer || !older) return;
    const result = /** @type {EntryHistory} */ (await api.get(`${path}/history?limit=1&from=${older.sha}&to=${newer.sha}`));
    setDiff({
      sha: newer.sha,
      title: `Cambios del commit ${shortSha(newer.sha)} (${formatDateTime(newer.date)}, ${newer.author})`,
      diff: result.diff ?? { diff: '', truncated: false },
    });
    focusLater('entrada-diff');
  });

  const restore = useAction(async (/** @type {CommitInfo} */ commit) => {
    if (!data) return;
    const result = /** @type {{ commit?: string }} */ (
      await api.post(`${path}/restore`, { commit: commit.sha, expected_version: data.version, motivo: reason.trim() })
    );
    showToast({ kind: 'ok', title: 'Versión restaurada', detail: `Quedó como en ${shortSha(commit.sha)}; commit ${shortSha(result.commit)}.` });
    refresh();
  });
  const openRestore = (/** @type {CommitInfo} */ commit) => {
    setReason('');
    setReasonError('');
    setRestoring(commit);
  };
  // The dialog closes also when the action fails, so its notice is not left behind the dialog.
  const confirmRestore = async () => {
    if (!restoring) return;
    const text = reason.trim();
    if (text.length < 5 || text.length > MAX_REASON) {
      setReasonError(`Explique el motivo en 5 a ${MAX_REASON} caracteres: queda en el historial.`);
      focusLater('restaurar-motivo');
      return;
    }
    await restore.run(restoring);
    setRestoring(null);
  };

  if (!known) {
    return html`<${PageTemplate} title="Entrada">
      <${EmptyState} title="No existe esa entrada."><${Link} to="/entradas">Volver a Entradas<//><//>
    <//>`;
  }

  const type = typeof data?.frontmatter['tipo'] === 'string' ? data.frontmatter['tipo'] : '';
  const title = data ? String(data.frontmatter['titulo'] ?? id) : id;
  const editable = Boolean(data && isEditable(type));
  const because = notEditedBecause(type);
  // `?editar=` asks for a form; a note the panel does not edit shows as it is.
  const shown = data && !editable ? 'view' : mode;
  const sections = data && !data.truncated ? editableSections(data.body) : [];
  const elsewhere = data ? managedAt(data, admin) : undefined;
  const kinds = data && editable ? allowedKinds(data.frontmatter, session?.user.role ?? '', data.truncated) : [];
  const target = data ? targetOf(data) : undefined;
  // A change the server refused as sensitive: «Proponer este cambio» opens the proposal with it.
  const suggested = save.failure && lastChange ? kindFor(save.failure.suggestion, lastChange.operaciones) : undefined;
  const proposable = suggested && kinds.includes(suggested) ? suggested : undefined;
  const saveError = save.failure
    ? {
        ...save.failure.error,
        ...(proposable && data && lastChange
          ? { action: { label: 'Proponer este cambio', onClick: () => openProposal(proposalFromChange(proposable, lastChange, data.body, data.frontmatter)) } }
          : {}),
      }
    : null;
  // Where every edit of its fields needs a proposal, the page offers to propose them (SC-2026-022).
  const proposesFields = Boolean(data && kinds.includes('cambiar_campos') && isSensitiveNote(data.frontmatter));
  const pendingIds = (pending.data?.propuestas ?? []).map((proposal) => proposal.id);

  let content = entry.loading && !data ? html`<${Spinner} label="Cargando la entrada" />` : null;
  // The version names the drafts: one typed over another version would undo what changed since.
  const draftKey = data ? `entrada:${id}@${data.version}` : '';
  if (data && shown === 'fields') {
    content = html`${
      fieldsAsProposal
        ? html`<p class="kb-muted">Los cambios no se guardan aquí: al continuar, forman una propuesta que aprueba otro revisor o administrador.</p>`
        : null
    }
      <${FieldsForm}
        fields=${editableFields(type, data.frontmatter)}
        draftKey=${`${draftKey}#campos${fieldsAsProposal ? '-propuesta' : ''}`}
        busy=${save.busy}
        error=${fieldsAsProposal ? null : saveError}
        onSubmit=${fieldsAsProposal ? proposeFields : save.submit}
        onCancel=${cancel}
      />`;
  } else if (data && shown === 'sections') {
    content = sections.length
      ? html`<${SectionForm}
          sections=${sections}
          draftKey=${`${draftKey}#secciones`}
          busy=${save.busy}
          error=${saveError}
          onSubmit=${save.submit}
          onCancel=${cancel}
        />`
      : html`<${EmptyState} title="Esta nota no tiene secciones que se puedan editar aquí."><${Button} variant="secondary" onClick=${cancel}>Volver<//><//>`;
  } else if (data && target && shown === 'propose') {
    content = kinds.length
      ? html`<${ProposeForm}
          kinds=${kinds}
          initial=${proposalInitial}
          target=${target}
          state=${data.frontmatter['estado']}
          incoming=${data.links.in}
          modules=${modules.data ?? undefined}
          replacement=${{
            query: replacementQuery,
            results: replacementResults,
            busy: findReplacement.busy,
            onQuery: setReplacementQuery,
            onSearch: findReplacement.run,
          }}
          draftKey=${`${draftKey}#propuesta`}
          busy=${propose.busy}
          error=${propose.failure?.error ?? null}
          serverFields=${propose.failure?.fields}
          onSubmit=${propose.submit}
          onCancel=${cancelProposal}
        />`
      : html`<${EmptyState} title="Sobre esta nota no se proponen cambios desde aquí."><${Button} variant="secondary" onClick=${cancelProposal}>Volver<//><//>`;
  } else if (data) {
    let panel = html`<${EntryBody} body=${data.body} truncated=${data.truncated} />`;
    if (tab === 'ficha') panel = html`<${EntryFacts} frontmatter=${data.frontmatter} path=${data.ruta} repository=${repository} />`;
    if (tab === 'enlaces') panel = html`<${EntryLinks} outgoing=${data.links.out} incoming=${data.links.in} />`;
    if (tab === 'historial') {
      panel = html`${history.error ? html`<${ErrorBanner} ...${history.error} onRetry=${history.reload} />` : null}
        ${
          history.data
            ? html`<${HistoryList} commits=${history.data.commits} shown=${diff?.sha} onShowDiff=${showDiff.run} onRestore=${admin ? openRestore : undefined} />
                ${history.data.commits.length === HISTORY_SIZE ? html`<p class="kb-muted kb-note">Se muestran los ${HISTORY_SIZE} commits más recientes.</p>` : null}`
            : history.loading
              ? html`<${Spinner} label="Cargando el historial" />`
              : null
        }
        ${showDiff.busy ? html`<${Spinner} label="Cargando los cambios" />` : null}
        ${diff ? html`<div id="entrada-diff" tabindex="-1"><${DiffView} title=${diff.title} diff=${diff.diff.diff} truncated=${diff.diff.truncated} /></div>` : null}`;
    }
    content = html`<p class="kb-muted"><code>${data.id}</code> · ${typeLabel(type)}${because ? ` · No se edita aquí: ${because}.` : ''}</p>
      ${
        data.aviso
          ? html`<p class="kb-banner kb-banner--warn" role="note">
              ${data.aviso}${data.reemplazada_por ? html` <${Link} to=${`/entradas/${data.reemplazada_por}`}>Abrir ${data.reemplazada_por}<//>` : null}
            </p>`
          : null
      }
      <${PendingProposals} ids=${pendingIds} />
      ${validation ? html`<${ValidationReport} result=${validation} />` : null}
      ${
        awaitsVerdict(data.frontmatter, session?.user.role ?? '')
          ? html`<${VerdictBox}
            choice=${verdictChoice}
            note=${verdictNote}
            busy=${judge.busy}
            error=${verdictError}
            onChoice=${setVerdictChoice}
            onNote=${setVerdictNote}
            onSubmit=${judge.run}
          />`
          : null
      }
      <${EntryUsage} reads=${data.lecturas} lastRead=${data.ultima_lectura} reports=${data.reportes} />
      ${
        hasRole(session?.user.role ?? '', 'revisor')
          ? html`<${EvidenceBox} evidence=${data.evidencia} busy=${checkEvidence.busy} onCheck=${checkEvidence.run} />`
          : null
      }
      <${Tabs} id="entrada" label="Partes de la entrada" tabs=${TABS} current=${tab} onChange=${setTab}>${panel}<//>`;
  }

  const actions =
    data && shown === 'view'
      ? html`${elsewhere ? html`<${Link} to=${elsewhere.to} variant="secondary">${elsewhere.label}<//>` : null}
          ${editable ? html`<${Button} variant="secondary" onClick=${() => editFields(false)}>Editar campos<//>` : null}
          ${editable && sections.length ? html`<${Button} variant="secondary" onClick=${() => changeMode('sections')}>Editar secciones<//>` : null}
          ${proposesFields ? html`<${Button} variant="secondary" onClick=${() => editFields(true)}>Proponer un cambio de campos<//>` : null}
          ${
            kinds.includes('retirar')
              ? html`<${Button} variant="secondary" onClick=${() => openProposal(proposalStart('retirar', data.frontmatter))}>Retirar esta entrada<//>`
              : null
          }
          ${kinds.length ? html`<${Button} variant="secondary" onClick=${() => openProposal(proposalStart('', data.frontmatter))}>Proponer un cambio<//>` : null}
          <${Button} variant="secondary" busy=${validate.busy} onClick=${validate.run}>Validar<//>`
      : null;

  let heading = `Editar ${title}`;
  if (shown === 'view') heading = title;
  else if (shown === 'propose') heading = `Proponer un cambio en ${title}`;
  else if (shown === 'fields' && fieldsAsProposal) heading = `Proponer un cambio de campos en ${title}`;
  return html`<${PageTemplate} title=${heading} actions=${actions}>
    ${entry.error ? html`<${ErrorBanner} ...${entry.error} onRetry=${entry.reload} />` : null}
    ${content}
    <${ConfirmDialog}
      id="restaurar"
      open=${restoring !== null}
      title="¿Volver a esta versión?"
      description=${restoring ? `La nota queda como la dejó el commit ${shortSha(restoring.sha)} (${formatDateTime(restoring.date)}). Es un cambio nuevo: el historial conserva todo.` : ''}
      confirmLabel="Restaurar"
      busy=${restore.busy}
      onConfirm=${confirmRestore}
      onCancel=${() => setRestoring(null)}
    >
      <${Field} id="restaurar-motivo" label="Motivo" error=${reasonError}>
        <${Textarea}
          id="restaurar-motivo"
          value=${reason}
          onInput=${(/** @type {string} */ value) => {
            setReason(value);
            setReasonError('');
          }}
          rows=${3}
          maxLength=${MAX_REASON}
          invalid=${Boolean(reasonError)}
          describedBy=${reasonError ? 'restaurar-motivo-error' : undefined}
          required
        />
      <//>
    <//>
  <//>`;
}
