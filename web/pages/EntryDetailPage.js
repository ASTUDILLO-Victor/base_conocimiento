// @ts-check
import { TypeMark } from '../components/atoms/Avatar.js';
import { Badge } from '../components/atoms/Badge.js';
import { Button } from '../components/atoms/Button.js';
import { Heading } from '../components/atoms/Heading.js';
import { Link } from '../components/atoms/Link.js';
import { Spinner } from '../components/atoms/Spinner.js';
import { StatusBadge } from '../components/atoms/StatusBadge.js';
import { Textarea } from '../components/atoms/Textarea.js';
import { ActionMenu } from '../components/molecules/ActionMenu.js';
import { ConfirmDialog } from '../components/molecules/ConfirmDialog.js';
import { LifecycleTrail } from '../components/molecules/LifecycleTrail.js';
import { VerificationBadge } from '../components/molecules/VerificationBadge.js';
import { EmptyState } from '../components/molecules/EmptyState.js';
import { ErrorBanner } from '../components/molecules/ErrorBanner.js';
import { Field } from '../components/molecules/Field.js';
import { Tabs } from '../components/molecules/Tabs.js';
import { DiffView } from '../components/organisms/DiffView.js';
import { EntryBody } from '../components/organisms/EntryBody.js';
import { EntryFacts } from '../components/organisms/EntryFacts.js';
import { EntryLinks } from '../components/organisms/EntryLinks.js';
import { ConflictPanel } from '../components/organisms/ConflictPanel.js';
import { FieldsForm, MAX_REASON } from '../components/organisms/FieldsForm.js';
import { ModuleOptionsTable } from '../components/organisms/ModuleOptionsTable.js';
import { HistoryList } from '../components/organisms/HistoryList.js';
import { PendingProposals } from '../components/organisms/PendingProposals.js';
import { ProposeForm } from '../components/organisms/ProposeForm.js';
import { SectionForm } from '../components/organisms/SectionForm.js';
import { ValidationReport } from '../components/organisms/ValidationReport.js';
import { PAGE_TITLE, PageTemplate } from '../components/templates/PageTemplate.js';
import { api } from '../core/api.js';
import { auditLink } from '../core/audit.js';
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
import { conflictOf } from '../core/conflicts.js';
import { formatDateTime, shortSha } from '../core/format.js';
import { html, useEffect, useState } from '../core/html.js';
import { viewPath } from '../core/note-views.js';
import { PROJECT_CODE } from '../core/projects.js';
import { allowedKinds, isSensitiveNote, kindFor, proposalBody, proposalFromChange, proposalStart, retireInFavourOf } from '../core/proposals.js';
import { hasRole } from '../core/roles.js';
import { impactLink } from '../core/graphs.js';
import { currentPath, navigateFrom, setLeaveGuard } from '../core/router.js';
import { useAction } from '../hooks/useAction.js';
import { useApi } from '../hooks/useApi.js';
import { draftsElsewhere, forgetDrafts, useDraft } from '../hooks/useDraft.js';
import { useEntrySearch } from '../hooks/useEntrySearch.js';
import { useHistoryPages } from '../hooks/useHistoryPages.js';
import { useFocusLater } from '../hooks/useFocusLater.js';
import { useSession } from '../hooks/useSession.js';
import { useSubmit } from '../hooks/useSubmit.js';
import { showToast } from '../hooks/useToast.js';
import { EntryUsage } from '../components/organisms/EntryUsage.js';
import { EntryTimeline } from '../components/organisms/EntryTimeline.js';
import { EvidenceBox } from '../components/organisms/EvidenceBox.js';
import { IntegrationBox } from '../components/organisms/IntegrationBox.js';
import { VerdictBox } from '../components/organisms/VerdictBox.js';
import { awaitsVerdict, reviewNotice, verdictBody } from '../core/verification.js';
import { lifecycleSteps } from '../core/status.js';
import { entryActionPlan } from '../core/entry-actions.js';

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
 * @typedef {import('../core/types.js').ModuleOption} ModuleOption
 * @typedef {import('../core/conflicts.js').Conflict} Conflict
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
/** A module also lists its options (SC-2026-027). */
const MODULE_TABS = [...TABS.slice(0, 3), { key: 'opciones', label: 'Opciones' }, ...TABS.slice(3)];
/** The address `?editar=campos` or `?editar=secciones` opens the page ready to edit. */
const EDIT_MODES = /** @type {Record<string, Mode>} */ ({ campos: 'fields', secciones: 'sections' });

/** What the panel suggests when the service refuses a change. @param {unknown} error @param {Failure} failure @returns {Failure} */
function explain(error, failure) {
  if (!(error instanceof ApiError)) return failure;
  if (error.code === 'VERSION_CONFLICT') {
    return {
      ...failure,
      error: {
        ...failure.error,
        detail: 'Alguien la modificó mientras usted la editaba. Lo que escribió sigue aquí: arriba se ve qué cambió y qué puede hacer.',
      },
    };
  }
  if (error.code === 'SENSITIVE_CHANGE') {
    return { ...failure, error: { ...failure.error, detail: 'Necesita una propuesta que apruebe otro revisor o administrador.' } };
  }
  return failure;
}

/**
 * What was typed over another version, as text to compare: each value of a form, by its name (SC-2026-027).
 * @param {Array<{ key: string, value: unknown }>} drafts
 */
export function staleText(drafts) {
  return drafts
    .flatMap(({ key, value }) => {
      const where = key.split('#')[1] ?? key;
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        return Object.entries(value).map(([name, text]) => `${where} · ${name}: ${Array.isArray(text) ? text.join(', ') : String(text)}`);
      }
      return [`${where}: ${String(value)}`];
    })
    .join('\n');
}

/**
 * Another page of the panel for notes of some types, where they are managed; a reviewer reaches only
 * the proposals, the documents, which it downloads to verify them (SC-2026-029), and the projects, whose map of the
 * database it describes (SC-2026-030).
 * @param {EntryDetail} entry
 * @param {boolean} admin
 */
export function managedAt(entry, admin) {
  const { tipo, usuario, codigo } = entry.frontmatter;
  if (tipo === 'propuesta') return { to: `/propuestas/${entry.id}`, label: 'Revisar la propuesta' };
  if (tipo === 'documento') return { to: `/documentos/${entry.id}`, label: 'Abrir el documento' };
  if (tipo === 'proyecto' && typeof codigo === 'string') return { to: `/proyectos/${codigo}`, label: 'Abrir el proyecto' };
  if (!admin) return undefined;
  if (tipo === 'usuario' && typeof usuario === 'string') return { to: `/usuarios/${usuario}`, label: 'Abrir el usuario' };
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
 * When verified knowledge is reviewed again (SC-2026-035): a quiet line, or a notice once the day came.
 * @param {{ due: boolean, text: string } | undefined} notice
 */
function reviewBanner(notice) {
  if (!notice) return null;
  return notice.due
    ? html`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">${notice.text}</p>`
    : html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">${notice.text}</p>`;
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
  // «Ver el texto original» (SC-2026-028): the Markdown as it is written, instead of with its format.
  const [rawBody, setRawBody] = useState(false);
  // In pages back to its first commit (SC-2026-027).
  const history = useHistoryPages(known && tab === 'historial' ? `${path}/history` : null, HISTORY_SIZE);
  const [diff, setDiff] = useState(/** @type {{ sha: string, title: string, diff: Diff } | null} */ (null));
  const [validation, setValidation] = useState(/** @type {EntryValidation | null} */ (null));
  const [restoring, setRestoring] = useState(/** @type {CommitInfo | null} */ (null));
  // «Preguntar al autor» (SC-2026-051): the question, and its problem.
  const [asking, setAsking] = useState(false);
  const [question, setQuestion] = useState('');
  const [questionError, setQuestionError] = useState('');
  const ask = useAction(async () => {
    const text = question.trim();
    if (text.length < 10 || text.length > 1000) {
      setQuestionError('Escriba la pregunta, de 10 a 1000 caracteres.');
      return;
    }
    const sent = /** @type {{ para: string }} */ (await api.post(`/entries/${id}/pregunta`, { texto: text }));
    showToast({ kind: 'ok', title: 'Pregunta enviada', detail: `${sent.para} la ve en sus avisos.` });
    setAsking(false);
    setQuestion('');
  });
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');
  // The last change sent: if the server asks for a proposal, the proposal starts from it.
  const [lastChange, setLastChange] = useState(/** @type {EntryChange | null} */ (null));
  // A change written over a version someone else changed meanwhile (SC-2026-027), with the version on disk now.
  const [conflict, setConflict] = useState(/** @type {(Conflict & { fresh: EntryDetail, change: EntryChange }) | null} */ (null));
  // Drafts of another version of this entry (a reload after someone changed it): shown instead of lost (SC-2026-027).
  const [staleShown, setStaleShown] = useState(false);
  const [staleGone, setStaleGone] = useState(0);
  const [proposalInitial, setProposalInitial] = useState(/** @type {ProposalValues} */ (proposalStart('', {})));
  // «Proponer un cambio de campos» (SC-2026-022): the fields form, whose changes become a proposal instead of being saved.
  const [fieldsAsProposal, setFieldsAsProposal] = useDraft(`entrada:${id}:campos-propuesta`, false);
  // The search for the entry that replaces a retired one, and the one for the links «Editar campos» adds (SC-2026-027).
  const replacementSearch = useEntrySearch();
  const linkSearch = useEntrySearch();
  const focusLater = useFocusLater();
  const data = entry.data;
  /** @type {import('../hooks/useApi.js').ApiState<ProposalList>} */
  const pending = useApi(known ? `/proposals?${new URLSearchParams({ estado: 'pendiente', entrada: id, limit: '5' })}` : null);
  const projectCode = data ? projectCodeOf(data.frontmatter) : undefined;
  const type = typeof data?.frontmatter['tipo'] === 'string' ? data.frontmatter['tipo'] : '';
  /** @type {import('../hooks/useApi.js').ApiState<ModuleSummary[]>} */
  const modules = useApi(mode === 'propose' && projectCode && PROJECT_CODE.test(projectCode) ? `/projects/${projectCode}/modules` : null);
  // The commits of a change that does not name its repository link through the only one of its project.
  const changeCommits = data?.frontmatter['commits'];
  // The repository of a module is chosen among those of its project (SC-2026-027).
  const needsProject =
    (tab === 'ficha' && Array.isArray(changeCommits) && changeCommits.length > 0 && !commitRepository(data?.frontmatter ?? {}, undefined)) ||
    (mode === 'fields' && type === 'modulo');
  /** @type {import('../hooks/useApi.js').ApiState<ProjectOverview>} */
  const project = useApi(needsProject && projectCode && PROJECT_CODE.test(projectCode) ? `/projects/${projectCode}` : null);
  const repository = data ? commitRepository(data.frontmatter, project.data?.ficha.frontmatter['repositorios']) : undefined;
  const projectRepositories = project.data?.ficha.frontmatter['repositorios'];
  // The area of a project is chosen among the configuration's (SC-2026-049).
  /** @type {import('../hooks/useApi.js').ApiState<import('../core/types.js').PanelConfig>} */
  const panelConfig = useApi(mode === 'fields' && type === 'proyecto' ? '/config' : null);
  /** @type {import('../hooks/useApi.js').ApiState<{ results: ModuleOption[] }>} */
  const options = useApi(
    known && tab === 'opciones' && type === 'modulo' && projectCode && PROJECT_CODE.test(projectCode) ? `/projects/${projectCode}/modules/${id}/options` : null,
  );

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
    setConflict(null);
    // What failed may have been a conflict: the page shows again the version on disk.
    entry.reload();
    backToView();
  };

  const save = useSubmit(async (/** @type {EntryChange} */ change) => {
    if (!data) return;
    setLastChange(change);
    setConflict(null);
    if (change.operaciones.length) {
      const result = await patchOrConflict(data, change);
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

  /**
   * Writes `change` over `version`; if someone changed the entry meanwhile, the page keeps what was typed and learns
   * what the other changed (SC-2026-027) before the failure shows.
   * @param {EntryDetail} version @param {EntryChange} change
   */
  const patchOrConflict = async (version, change) => {
    try {
      return /** @type {EntryUpdate} */ (
        await api.patch(path, { expected_version: version.version, operaciones: change.operaciones, ...(change.motivo ? { motivo: change.motivo } : {}) })
      );
    } catch (error) {
      if (error instanceof ApiError && error.code === 'VERSION_CONFLICT' && data) {
        const fresh = /** @type {EntryDetail} */ (await api.get(path));
        setConflict({ ...conflictOf(data, fresh, change.operaciones), fresh, change });
      }
      throw error;
    }
  };
  // «Aplicar lo mío»: the same change over the version on disk; another change meanwhile is one more conflict.
  const applyMine = useAction(async () => {
    if (!conflict) return;
    const result = await patchOrConflict(conflict.fresh, conflict.change);
    showToast({ kind: 'ok', title: 'Cambios guardados sobre la versión nueva', detail: `Commit ${shortSha(result.commit ?? '')}` });
    setConflict(null);
    save.clear();
    refresh();
    backToView();
  });

  /** Opens the form to propose a change, empty or starting from a change that needed one. @param {ProposalValues} start */
  const openProposal = (start) => {
    save.clear();
    propose.clear();
    setFieldsAsProposal(false);
    setProposalInitial(start);
    changeMode('propose');
  };
  // «Retirar … a favor de …» of Salud (SC-2026-035) opens the proposal with the replacement chosen, once.
  const retireFor = params['retirar_a_favor_de'] ?? '';
  const [retireOffered, setRetireOffered] = useState(false);
  useEffect(() => {
    if (!data || retireOffered || !ENTRY_ID.test(retireFor) || retireFor === data.id) return;
    setRetireOffered(true);
    openProposal(retireInFavourOf(data.frontmatter, retireFor));
  }, [data, retireFor, retireOffered]);
  // «Verificar» of Salud (SC-2026-044) lands on the verdict, once the entry is shown.
  const toVerdict = params['veredicto'] === '1';
  useEffect(() => {
    if (!data || !toVerdict) return;
    const box = document.getElementById('veredicto-elegido');
    box?.scrollIntoView({ block: 'center' });
    box?.focus();
  }, [data, toVerdict]);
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
  // The answers to the checklist of its type (SC-2026-062).
  const [verdictAnswers, setVerdictAnswers] = useState(/** @type {Record<string, string>} */ ({}));
  const [verdictError, setVerdictError] = useState(/** @type {string | undefined} */ (undefined));
  // After a verdict, the next knowledge the reviewer may verify (not one of their own), to go on without the queue
  // (SC-2026-042). Without it nothing is offered: the queue is still where it was.
  const [nextInQueue, setNextInQueue] = useState(/** @type {{ id: string, titulo: string } | null} */ (null));
  const judge = useAction(async () => {
    if (!data) return;
    setVerdictError(undefined);
    try {
      await api.patch(path, verdictBody(data, verdictChoice, verdictNote, data.lista_control ?? [], verdictAnswers));
      const titles = { verificado: 'Entrada verificada', devuelta: 'Entrada devuelta a su autor', 'no-verificable': 'Entrada marcada como no verificable' };
      showToast({ kind: 'ok', title: titles[/** @type {keyof typeof titles} */ (verdictChoice)] ?? 'Veredicto guardado', detail: data.id });
    } catch (error) {
      // Someone changed it since it was read: the page shows the version on disk.
      if (error instanceof ApiError && error.code === 'VERSION_CONFLICT') entry.reload();
      // Whoever wrote it or edited it last does not verify it, nor is verified a change whose commits are not on its
      // branch (SC-2026-020): the box says so where the reviewer is looking.
      if (error instanceof ApiError && (error.code === 'OWN_ENTRY' || error.code === 'EVIDENCE_NOT_FOUND')) setVerdictError(error.message);
      // The checklist the server knows changed since the page was read (SC-2026-062): the box says what it wants.
      if (error instanceof ApiError && error.code === 'INVALID_ARGUMENT') setVerdictError(error.message);
      throw error;
    }
    setVerdictChoice('');
    setVerdictNote('');
    setVerdictAnswers({});
    refresh();
    const queue = /** @type {{ results?: Array<{ id: string, titulo: string, autor?: string }> } | undefined} */ (
      await api.get('/verification/queue?clase=conocimiento&limit=5').catch(() => undefined)
    );
    setNextInQueue(queue?.results?.find((one) => one.id !== data.id && one.autor !== session?.user.user) ?? null);
  });

  // «Comprobar ahora» (SC-2026-020): whether the commits it declares are on its branch, asked again to the builder.
  const checkEvidence = useAction(async () => {
    await api.post(`${path}/evidence/check`);
    entry.reload();
  });
  // «Comprobar ahora» of the integration (SC-2026-045): whether the verified change reached the main branch.
  const checkIntegration = useAction(async () => {
    await api.post(`${path}/integration/check`);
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

  const title = data ? String(data.frontmatter['titulo'] ?? id) : id;
  const editable = Boolean(data && isEditable(type));
  const because = notEditedBecause(type);
  // `?editar=` asks for a form; a note the panel does not edit shows as it is.
  const shown = data && !editable ? 'view' : mode;
  const sections = data && !data.truncated ? editableSections(data.body) : [];
  const elsewhere = data ? managedAt(data, admin) : undefined;
  const kinds = data && editable ? allowedKinds(data.frontmatter, session?.user.role ?? '', data.truncated, data.contiene ?? 0) : [];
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
  // Read again on every render: «Descartarlos» changes `staleGone` to show the page without them.
  const stale = data ? draftsElsewhere(`entrada:${id}@`, `entrada:${id}@${data.version}`) : [];
  const staleNotice = stale.length
    ? html`<section class="group/banner-warn p-4 px-3.5 py-2.5 border border-linea/70 rounded-lg bg-aviso-tenue shadow-suave group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none" role="note">
        <p>Hay cambios sin guardar escritos sobre una versión anterior de esta entrada: la entrada cambió desde entonces. Compárelos con la actual y vuelva a hacerlos si hace falta.</p>
        ${staleShown ? html`<pre class="m-0 p-3.5 wrap-anywhere border rounded-lg border-linea bg-superficie text-nota font-mono whitespace-pre-wrap">${staleText(stale)}</pre>` : null}
        <div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]">
          <${Button} variant="secondary" onClick=${() => setStaleShown(!staleShown)}>${staleShown ? 'Ocultar lo que había escrito' : 'Ver lo que había escrito'}<//>
          <${Button}
            variant="secondary"
            onClick=${() => {
              forgetDrafts(stale.map((draft) => draft.key));
              setStaleShown(false);
              setStaleGone(staleGone + 1);
            }}
          >
            Descartarlos
          <//>
        </div>
      </section>`
    : null;
  const conflictNotice =
    conflict && (shown === 'fields' || shown === 'sections')
      ? html`<${ConflictPanel} conflict=${conflict} busy=${applyMine.busy} onApply=${() => applyMine.run()} onDiscard=${cancel} />`
      : null;
  // The version names the drafts: one typed over another version would undo what changed since.
  const draftKey = data ? `entrada:${id}@${data.version}` : '';
  if (data && shown === 'fields') {
    content = html`${conflictNotice}${
      fieldsAsProposal
        ? html`<p class="text-suave group-[&]/palette:px-4 group-[&]/palette:py-2 group-[&]/palette:text-nota">Los cambios no se guardan aquí: al continuar, forman una propuesta que aprueba otro revisor o administrador.</p>`
        : null
    }
      <${FieldsForm}
        fields=${editableFields(type, data.frontmatter, {
          repositorios: Array.isArray(projectRepositories) ? projectRepositories.map(String) : [],
          areas: panelConfig.data?.areas ?? [],
        })}
        draftKey=${`${draftKey}#campos${fieldsAsProposal ? '-propuesta' : ''}`}
        entryId=${data.id}
        search=${linkSearch}
        busy=${save.busy}
        error=${fieldsAsProposal ? null : saveError}
        onSubmit=${fieldsAsProposal ? proposeFields : save.submit}
        onCancel=${cancel}
      />`;
  } else if (data && shown === 'sections') {
    content = sections.length
      ? html`${conflictNotice}<${SectionForm}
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
          replacement=${{ ...replacementSearch, onSearch: () => replacementSearch.onSearch() }}
          draftKey=${`${draftKey}#propuesta`}
          busy=${propose.busy}
          error=${propose.failure?.error ?? null}
          serverFields=${propose.failure?.fields}
          onSubmit=${propose.submit}
          onCancel=${cancelProposal}
        />`
      : html`<${EmptyState} title="Sobre esta nota no se proponen cambios desde aquí."><${Button} variant="secondary" onClick=${cancelProposal}>Volver<//><//>`;
  } else if (data) {
    let panel = html`<${EntryBody}
      body=${data.body}
      title=${title}
      truncated=${data.truncated}
      raw=${rawBody}
      onRaw=${setRawBody}
      known=${[...data.links.out, data.id]}
      viewLink=${(/** @type {string} */ name) => viewPath(name, { id: data.id, type, project: projectCode })}
    />`;
    if (tab === 'ficha') panel = html`<${EntryFacts} frontmatter=${data.frontmatter} path=${data.ruta} repository=${repository} />`;
    if (tab === 'enlaces') panel = html`<${EntryLinks} outgoing=${data.links.out} incoming=${data.links.in} />`;
    if (tab === 'opciones') {
      panel = html`${options.error ? html`<${ErrorBanner} ...${options.error} onRetry=${options.reload} />` : null}
        ${options.data ? html`<${ModuleOptionsTable} options=${options.data.results} />` : options.loading ? html`<${Spinner} label="Cargando las opciones" />` : null}`;
    }
    if (tab === 'historial') {
      panel = html`${history.error ? html`<${ErrorBanner} ...${history.error} onRetry=${history.reload} />` : null}
        ${
          history.data
            ? html`<${HistoryList} commits=${history.data.commits} shown=${diff?.sha} onShowDiff=${showDiff.run} onRestore=${admin ? openRestore : undefined} />
                ${history.hasMore ? html`<div class="group/actions flex flex-wrap items-center gap-2 group-[&]/table:in-[td]:flex-nowrap group-[&]/table:in-[td]:gap-1 group-[&]/palette:px-3 group-[&]/palette:py-2 group-[&]/palette:border-t group-[&]/palette:border-linea group-[&]/filters:[div&]:[grid-column:1_/_-1]"><${Button} variant="secondary" busy=${history.busy} onClick=${() => history.more()}>Ver más<//></div>` : null}`
            : history.loading
              ? html`<${Spinner} label="Cargando el historial" />`
              : null
        }
        ${showDiff.busy ? html`<${Spinner} label="Cargando los cambios" />` : null}
        ${diff ? html`<div id="entrada-diff" tabindex="-1"><${DiffView} title=${diff.title} diff=${diff.diff.diff} truncated=${diff.diff.truncated} /></div>` : null}`;
    }
    content = html`${
      data.aviso
        ? html`<p class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="note">
              ${data.aviso}${data.reemplazada_por ? html` <${Link} to=${`/entradas/${data.reemplazada_por}`}>Abrir ${data.reemplazada_por}<//>` : null}
            </p>`
        : null
    }
      ${reviewBanner(reviewNotice(data))}
      ${
        data.tabla_cambiada
          ? html`<div class="group/banner-warn px-3.5 py-2.5 rounded-lg bg-aviso-tenue" role="status"><p class="font-semibold text-aviso">Su tabla cambió el ${data.tabla_cambiada.fecha}</p><p class="mt-0.5 text-nota">La importación del mapa cambió <code>${data.tabla_cambiada.tabla}</code>: confirme que la entrada sigue valiendo.</p></div>`
          : null
      }
      <${PendingProposals} ids=${pendingIds} />
      ${validation ? html`<${ValidationReport} result=${validation} />` : null}
      <div class="grid items-start gap-5 @min-[45rem]:[grid-template-columns:minmax(0,_1fr)_15.5rem] @min-[58rem]:[grid-template-columns:minmax(0,_1fr)_18.5rem]">
        <div class="group/detail-main grid gap-3.5 min-w-0 [&_[role=tabpanel]]:p-4 [&_[role=tabpanel]]:border [&_[role=tabpanel]]:rounded-xl [&_[role=tabpanel]]:border-linea/70 [&_[role=tabpanel]]:bg-superficie [&_[role=tabpanel]]:shadow-suave">
          <${Tabs} id="entrada" label="Partes de la entrada" tabs=${type === 'modulo' ? MODULE_TABS : TABS} current=${tab} onChange=${setTab}>${panel}<//>
        </div>
        <aside class="group/detail-rail grid gap-3.5 min-w-0" aria-label="Verificación y uso">
          ${
            nextInQueue
              ? html`<section class="group/stack grid gap-2.5 p-4 border rounded-xl border-linea/70 bg-superficie shadow-suave [:where(&>*)]:min-w-0 [:where(&>*)]:my-0 group-[&]/detail-main:in-[[role=tabpanel]]:only:p-0 group-[&]/detail-rail:p-3.5 group-[&]/detail-main:in-[[role=tabpanel]]:rounded-lg group-[&]/detail-main:in-[[role=tabpanel]]:only:border-0 group-[&]/detail-main:in-[[role=tabpanel]]:shadow-none">
                  <${Heading} level=${3}>Siguiente por verificar<//>
                  <p>${nextInQueue.titulo}</p>
                  <div><${Link} to=${`/entradas/${nextInQueue.id}`} variant="primary">Abrir la siguiente<//></div>
                </section>`
              : null
          }
          ${
            awaitsVerdict(data.frontmatter, session?.user.role ?? '', data.revision_vencida === true)
              ? html`<${VerdictBox}
                choice=${verdictChoice}
                note=${verdictNote}
                checklist=${data.lista_control ?? []}
                answers=${verdictAnswers}
                onAnswer=${(/** @type {string} */ point, /** @type {string} */ answer) => setVerdictAnswers({ ...verdictAnswers, [point]: answer })}
                busy=${judge.busy}
                error=${verdictError}
                onChoice=${setVerdictChoice}
                onNote=${setVerdictNote}
                onSubmit=${judge.run}
              />`
              : null
          }
          ${
            hasRole(session?.user.role ?? '', 'revisor')
              ? html`<${EvidenceBox} evidence=${data.evidencia} busy=${checkEvidence.busy} onCheck=${checkEvidence.run} />
                  <${IntegrationBox} integration=${data.integracion} busy=${checkIntegration.busy} onCheck=${checkIntegration.run} />
                  <${EntryTimeline} id=${data.id} />`
              : null
          }
          <${EntryUsage} reads=${data.lecturas} lastRead=${data.ultima_lectura} reports=${data.reportes} />
        </aside>
      </div>`;
  }

  // SC-2026-039: one main action, the frequent ones beside it, and what is rare or takes the entry away in «Más
  // acciones» (core/entry-actions.js decides where each goes).
  const plan = entryActionPlan({
    editable,
    editsSections: editable && sections.length > 0,
    proposes: kinds.length > 0,
    proposesFields,
    retires: kinds.includes('retirar'),
    admin,
  });
  const button = (/** @type {import('../core/entry-actions.js').EntryAction} */ key, /** @type {'primary' | 'secondary'} */ variant) => {
    if (!data) return null;
    if (key === 'secciones') return html`<${Button} key=${key} variant=${variant} onClick=${() => changeMode('sections')}>Editar secciones<//>`;
    if (key === 'campos') return html`<${Button} key=${key} variant=${variant} onClick=${() => editFields(false)}>Editar campos<//>`;
    if (key === 'proponer')
      return html`<${Button} key=${key} variant=${variant} onClick=${() => openProposal(proposalStart('', data.frontmatter))}>Proponer un cambio<//>`;
    if (key === 'proponer-campos') return html`<${Button} key=${key} variant=${variant} onClick=${() => editFields(true)}>Proponer un cambio de campos<//>`;
    return null;
  };
  /** @type {Record<string, import('../components/molecules/ActionMenu.js').MenuItem>} */
  const menuItems = data
    ? {
        validar: { key: 'validar', label: validate.busy ? 'Validando…' : 'Validar', onSelect: validate.run },
        auditoria: { key: 'auditoria', label: 'Ver en la auditoría', to: auditLink({ entrada: data.id }) },
        retirar: { key: 'retirar', label: 'Retirar esta entrada', danger: true, onSelect: () => openProposal(proposalStart('retirar', data.frontmatter)) },
        preguntar: { key: 'preguntar', label: 'Preguntar al autor', onSelect: () => setAsking(true) },
      }
    : {};
  // Whoever wrote the entry, when it is someone else: the one a question goes to (SC-2026-051).
  const author = typeof data?.frontmatter['creado_por'] === 'string' ? (/^\[\[USR-([^\]|#]+)/.exec(data.frontmatter['creado_por'])?.[1] ?? '') : '';
  const asks = Boolean(author && author !== session?.user.user);
  // A module opens «Impacto» with its first code path (SC-2026-065), for whoever sees Grafos.
  const moduleRoutes =
    data && type === 'modulo' && Array.isArray(data.frontmatter['rutas_codigo']) ? /** @type {unknown[]} */ (data.frontmatter['rutas_codigo']) : [];
  const moduleImpact =
    moduleRoutes.length && typeof moduleRoutes[0] === 'string' && projectCode && hasRole(session?.user.role ?? '', 'revisor')
      ? impactLink(projectCode, moduleRoutes[0])
      : undefined;
  const actions =
    data && shown === 'view'
      ? html`<${ActionMenu} id="entrada-mas" items=${[...plan.more, ...(asks ? ['preguntar'] : [])].flatMap((key) => (menuItems[key] ? [menuItems[key]] : []))} />
          ${elsewhere ? html`<${Link} to=${elsewhere.to} variant="secondary">${elsewhere.label}<//>` : null}
          ${moduleImpact ? html`<${Link} to=${moduleImpact} variant="secondary">Impacto<//>` : null}
          ${plan.beside.map((key) => button(key, 'secondary'))}
          ${plan.main ? button(plan.main, 'primary') : null}`
      : null;
  // What the entry is, beside its title, and where it stands, under it.
  const changeState = data ? (data.frontmatter['estado_cambio'] ?? data.frontmatter['estado_decision'] ?? data.frontmatter['estado_proyecto']) : undefined;
  const noteState = data?.frontmatter['estado'];
  const badges =
    data && shown === 'view'
      ? html`<${Badge}>${typeLabel(type)}<//>
          ${changeState ? html`<${StatusBadge} value=${changeState} />` : null}
          ${!changeState || (noteState && noteState !== 'vigente') ? html`<${StatusBadge} value=${noteState} />` : null}
          ${data.frontmatter['verificacion'] ? html`<${VerificationBadge} value=${data.frontmatter['verificacion']} />` : null}`
      : null;
  const meta =
    data && shown === 'view'
      ? html`<code class="text-nota text-suave">${data.id}</code>
          <${LifecycleTrail} steps=${lifecycleSteps(data.frontmatter)} />
          ${because ? html`<span>No se edita aquí: ${because}.</span>` : null}`
      : null;

  let heading = `Editar ${title}`;
  if (shown === 'view') heading = title;
  else if (shown === 'propose') heading = `Proponer un cambio en ${title}`;
  else if (shown === 'fields' && fieldsAsProposal) heading = `Proponer un cambio de campos en ${title}`;
  return html`<${PageTemplate} title=${heading} badges=${badges} meta=${meta} mark=${html`<${TypeMark} type=${type} size="lg" />`} actions=${actions}>
    ${entry.error ? html`<${ErrorBanner} ...${entry.error} onRetry=${entry.reload} />` : null}
    ${staleNotice}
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
    <${ConfirmDialog}
      id="preguntar"
      open=${asking}
      title="Preguntar al autor"
      description=${`La pregunta le llega a ${author} en sus avisos, en el panel y en Claude Code.`}
      confirmLabel="Enviar la pregunta"
      busy=${ask.busy}
      onConfirm=${() => ask.run()}
      onCancel=${() => setAsking(false)}
    >
      <${Field} id="preguntar-texto" label="Pregunta" error=${questionError}>
        <${Textarea}
          id="preguntar-texto"
          value=${question}
          onInput=${(/** @type {string} */ value) => {
            setQuestion(value);
            setQuestionError('');
          }}
          rows=${4}
          maxLength=${1000}
          invalid=${Boolean(questionError)}
          describedBy=${questionError ? 'preguntar-texto-error' : undefined}
          required
        />
      <//>
    <//>
  <//>`;
}
