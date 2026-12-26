import type { Actor } from '../access/roles.ts';
import { warmDocumentTexts } from './document-text.ts';
import type { BuilderStatus } from '../graph/builder-state.ts';
import * as accounts from './accounts.ts';
import * as backups from './backups.ts';
import * as assignments from './assignments.ts';
import * as notices from './notices.ts';
import * as myDay from './my-day.ts';
import type { MailMessage } from './smtp.ts';
import * as oauth from './oauth.ts';
import * as auditTrail from './audit-trail.ts';
import { createContext, now, type ServiceContext, type ServiceDeps, today } from './context.ts';
import * as documents from './documents.ts';
import * as repairs from './repairs.ts';
import * as entries from './entries.ts';
import type { BuilderSupervisor } from '../builder/supervisor.ts';
import * as builderProcess from './builder-process.ts';
import * as graphBuilder from './graph-builder.ts';
import * as graphCredentials from './graph-credentials.ts';
import * as graphSettings from './graph-config.ts';
import * as graphWizard from './graph-wizard.ts';
import * as graphPanel from './graph-panel.ts';
import * as graphQueries from './graph-queries.ts';
import * as graphs from './graphs.ts';
import * as health from './health.ts';
import * as evidence from './evidence-check.ts';
import * as integration from './integration.ts';
import * as integrationDrafts from './integration-drafts.ts';
import * as accessReview from './access-review.ts';
import * as expiry from './expiries.ts';
import * as alerts from './usage-alerts.ts';
import * as requests from './requests.ts';
import * as monthReports from './month-reports.ts';
import * as induction from './induction.ts';
import * as lifecycle from './project-lifecycle.ts';
import * as views from './saved-views.ts';
import * as batch from './batch.ts';
import * as timeline from './timeline.ts';
import * as work from './work.ts';
import * as indicators from './indicators.ts';
import * as kit from './kit.ts';
import * as usage from './usage.ts';
import * as projects from './projects.ts';
import * as proposals from './proposals.ts';
import * as schemaMap from './schema-map.ts';
import * as securityNotices from './security-notices.ts';
import * as serverAdmin from './server-admin.ts';
import * as serverConfig from './server-config.ts';
import * as verificationQueue from './verification-queue.ts';
import { noteRejectedToken } from './rejected-tokens.ts';
import * as sync from './sync.ts';
import * as personalTokens from './personal-tokens.ts';
import * as uploads from './uploads.ts';
import * as users from './users.ts';

export type { AuditQuery, AuditSelection } from './audit-trail.ts';
export type { ServiceDeps } from './context.ts';
export type { DocumentInput, DocumentQuery, DocumentVersionInput } from './documents.ts';
export type {
  CreateInput,
  GetInput,
  HistoryInput,
  ListInput,
  ProjectQuery,
  RelatedInput,
  RestoreInput,
  SearchInput,
  SimilarEntry,
  UpdateInput,
  UpdateOperation,
  ValidateInput,
} from './entries.ts';
export type { ProcessAction } from './builder-process.ts';
export type { PlannedProject, PlannedRepo, RebuildInput } from './graph-builder.ts';
export type { CredentialChange, NewCredentialInput } from './graph-credentials.ts';
export type { BuilderInput, ProjectGraphInput } from './graph-config.ts';
export type { ContractsPreviewInput } from './graph-panel.ts';
export type { GraphExplainInput, GraphListInput, GraphPathInput, GraphQueryInput, GraphSummaryInput } from './graph-queries.ts';
export type { GraphQuery, RemoveGraphInput, UploadGraphInput } from './graphs.ts';
export type { ProjectInput } from './projects.ts';
export type { ImportSchemaInput } from './schema-map.ts';
export type { VaultReport } from './health.ts';
export type { ChangeKind, NewEntryInput, ProposalQuery, ProposalState, ProposeInput, RefreshInput, ReviewInput } from './proposals.ts';

/**
 * Entry point to the use cases of the knowledge base. Each method delegates to the module that
 * implements it, over one shared context: one write lock, one served commit, one audit trail.
 * The CLI, the MCP tools and the admin panel all call this same object.
 */
export class KnowledgeService {
  private readonly ctx: ServiceContext;
  /** The graph builder this server runs, when it is turned on (SC-2026-010). */
  private readonly builder: BuilderSupervisor;

  constructor(deps: ServiceDeps) {
    this.ctx = createContext(deps);
    this.builder = builderProcess.createBuilderSupervisor(this.ctx);
  }

  // ---------------------------------------------------------------- vault lifecycle and health

  /** Loads the vault and the history of the backups (SC-2026-025); a history that cannot be read starts empty and says why. */
  async start(options: sync.StartOptions = {}) {
    const started = await sync.start(this.ctx, options);
    const problem = await this.ctx.backups.history.load();
    if (problem) console.error(`[kb] registro de los respaldos: ${problem}`);
    return started;
  }

  /** Resolves once nothing is in flight and the audit trail is written: what a server waits for before it stops. */
  idle() {
    return sync.idle(this.ctx);
  }

  reload() {
    return sync.reload(this.ctx);
  }

  syncManualChanges() {
    return sync.syncManualChanges(this.ctx);
  }

  pendingManualChanges() {
    return sync.pendingManualChanges(this.ctx);
  }

  servedCommit(): string {
    return this.ctx.state.head;
  }

  /** The service's clock, the one its dates come from (a test may replace it). */
  now(): Date {
    return now(this.ctx);
  }

  status() {
    return health.status(this.ctx);
  }

  /** For `/healthz`: whether the server works, as codes, without describing the vault. */
  probe() {
    return health.probe(this.ctx);
  }

  /** A token the HTTP layer rejected: counted per address and audited once per address and minute. */
  noteRejectedToken(address: string, client: string) {
    return noteRejectedToken(this.ctx, address, client);
  }

  auditVault(actor: Actor) {
    return health.auditVault(this.ctx, actor);
  }

  healthReport(actor: Actor, input: { force?: boolean } = {}) {
    return health.healthReport(this.ctx, actor, input);
  }

  /** Makes the report of Salud again when it no longer describes the vault (SC-2026-031). */
  warmHealth() {
    return health.warmHealth(this.ctx);
  }

  /** Where a broken link may have meant to point (SC-2026-044). */
  linkSuggestions(actor: Actor, input: { id: string; enlace: string }) {
    return repairs.linkSuggestions(this.ctx, actor, input);
  }

  brokenNote(actor: Actor, input: { ruta: string }) {
    return repairs.brokenNote(this.ctx, actor, input);
  }

  repair(actor: Actor, input: repairs.RepairInput) {
    return repairs.repair(this.ctx, actor, input);
  }

  vaultStatus(actor: Actor) {
    return health.vaultStatus(this.ctx, actor);
  }

  sync(actor: Actor) {
    return sync.syncNow(this.ctx, actor);
  }

  reloadIndex(actor: Actor) {
    return sync.reloadIndex(this.ctx, actor);
  }

  verifyAudit(actor: Actor) {
    return auditTrail.verifyAudit(this.ctx, actor);
  }

  auditMonths(actor: Actor) {
    return auditTrail.auditMonths(this.ctx, actor);
  }

  auditEvents(actor: Actor, input: auditTrail.AuditQuery) {
    return auditTrail.auditEvents(this.ctx, actor, input);
  }

  auditExport(actor: Actor, input: auditTrail.AuditSelection & { format?: auditTrail.ExportFormat }) {
    return auditTrail.auditExport(this.ctx, actor, input);
  }

  auditOperations(actor: Actor) {
    return auditTrail.auditOperations(this.ctx, actor);
  }

  /** Notes the head of the audit chain once a day (SC-2026-032); the server calls it every hour. */
  anchorAudit() {
    return this.ctx.deps.audit.anchor(now(this.ctx));
  }

  // ---------------------------------------------------------------- entries: reads

  search(actor: Actor, input: entries.SearchInput) {
    return entries.searchKnowledge(this.ctx, actor, input);
  }

  /** «Pendientes» is the selection of the verification queue, so a list and the queue count the same (SC-2026-027). */
  list(actor: Actor, input: entries.ListInput) {
    return entries.listEntries(this.ctx, actor, input, (filter) => verificationQueue.pendingEntries(this.ctx, filter));
  }

  /** The papelera (SC-2026-027). */
  listDeleted(actor: Actor, input: entries.DeletedInput) {
    return entries.listDeleted(this.ctx, actor, input);
  }

  get(actor: Actor, input: entries.GetInput) {
    return entries.getEntry(this.ctx, actor, input);
  }

  project(actor: Actor, input: entries.ProjectQuery) {
    return entries.getProject(this.ctx, actor, input);
  }

  /** Makes the texts of the documents not kept yet, in the background at start (SC-2026-068). */
  warmDocumentTexts() {
    return warmDocumentTexts(this.ctx);
  }

  /** The preview of a PDF (SC-2026-068). */
  previewDocument(actor: Actor, id: string) {
    return documents.previewDocument(this.ctx, actor, id);
  }

  /** The saved views of Entradas and the changes in batch (SC-2026-066). */
  listViews(actor: Actor) {
    return views.listViews(this.ctx, actor);
  }

  createView(actor: Actor, input: views.ViewInput) {
    return views.createView(this.ctx, actor, input);
  }

  updateView(actor: Actor, id: string, input: Partial<views.ViewInput>) {
    return views.updateView(this.ctx, actor, id, input);
  }

  deleteView(actor: Actor, id: string) {
    return views.deleteView(this.ctx, actor, id);
  }

  batchUpdate(actor: Actor, input: batch.BatchInput) {
    return batch.batchUpdate(this.ctx, actor, input);
  }

  /** The maturity and the closing of a project (SC-2026-064). */
  projectMaturity(actor: Actor, project: string) {
    return lifecycle.maturity(this.ctx, actor, project);
  }

  closingPlan(actor: Actor, project: string) {
    return lifecycle.closingPlan(this.ctx, actor, project);
  }

  closeProject(actor: Actor, project: string, nota: string) {
    return lifecycle.closeProject(this.ctx, actor, project, nota);
  }

  /** The route of induction of a project (SC-2026-061). */
  setRoute(actor: Actor, project: string, items: induction.RouteItem[]) {
    return induction.setRoute(this.ctx, actor, project, items);
  }

  suggestRoute(actor: Actor, project: string) {
    return induction.suggestRoute(this.ctx, actor, project);
  }

  myRoutes(actor: Actor) {
    return induction.myRoutes(this.ctx, actor);
  }

  /** The drafts from GitLab (SC-2026-060): one round of the merges, every hour and at start. */
  integrationRound() {
    return integrationDrafts.integrationRound(this.ctx, this.ask);
  }

  listIntegrations(actor: Actor) {
    return integrationDrafts.listIntegrations(this.ctx, actor);
  }

  assignIntegration(actor: Actor, merge: string, user: string) {
    return integrationDrafts.assignIntegration(this.ctx, actor, merge, user);
  }

  discardIntegration(actor: Actor, merge: string) {
    return integrationDrafts.discardIntegration(this.ctx, actor, merge);
  }

  myDrafts(actor: Actor) {
    return integrationDrafts.myDrafts(this.ctx, actor);
  }

  related(actor: Actor, input: entries.RelatedInput) {
    return entries.getRelated(this.ctx, actor, input);
  }

  history(actor: Actor, input: entries.HistoryInput) {
    return entries.getChangeHistory(this.ctx, actor, input);
  }

  validate(actor: Actor, input: entries.ValidateInput) {
    return entries.validateEntry(this.ctx, actor, input);
  }

  // ---------------------------------------------------------------- entries: writes and proposals

  async create(actor: Actor, input: entries.CreateInput) {
    const created = await entries.createEntry(this.ctx, actor, input);
    // A change born resolved waits for verification: its reviewers hear it (SC-2026-051).
    await notices.afterEdit(this.ctx, actor, {}, this.ctx.deps.index.get(created.id), this.assigner(actor));
    return this.checkSoon(created);
  }

  async update(actor: Actor, input: entries.UpdateInput) {
    const before = notices.entryBefore(this.ctx.deps.index.get(input.id));
    const updated = await entries.updateEntry(this.ctx, actor, input);
    // A verdict tells the author; a change that became resolved, its reviewers (SC-2026-051).
    await notices.afterEdit(this.ctx, actor, before, this.ctx.deps.index.get(updated.id), this.assigner(actor));
    return this.checkSoon(updated);
  }

  // ---------------------------------------------------------------- evidence checked in the mirror (SC-2026-020)

  /** Who answers the builder's questions: the builder the server runs, or a test's. */
  private readonly ask: evidence.AskBuilder = (question, timeoutMs) =>
    this.ctx.deps.askBuilder ? this.ctx.deps.askBuilder(question, timeoutMs) : this.builder.ask(question, timeoutMs);

  /**
   * After a write, the entry's evidence is checked if it declares commits it was not checked for, without waiting:
   * only with the builder running (with it stopped, the hourly pass does it once it runs).
   */
  private checkSoon<T extends { id: string }>(written: T): T {
    if (this.ctx.deps.askBuilder || this.builder.running) {
      // In flight like a request: a server that stops (and `idle()`) waits for it.
      this.ctx.inflight.enter();
      evidence
        .recheckEvidence(this.ctx, this.ask, written.id)
        // A verified change is asked whether it reached its main branch (SC-2026-045).
        .then(() => integration.recheckIntegration(this.ctx, this.ask, written.id))
        .catch((error: unknown) => console.error('[kb] comprobar la evidencia:', error))
        .finally(() => this.ctx.inflight.leave());
    }
    return written;
  }

  /** The last result of an entry's evidence (a reviewer). */
  entryEvidence(actor: Actor, id: string) {
    return evidence.entryEvidence(this.ctx, actor, id);
  }

  /** «Comprobar ahora» (a reviewer). */
  checkEntryEvidence(actor: Actor, id: string) {
    return evidence.checkEntryEvidence(this.ctx, this.ask, actor, id);
  }

  /** Checks the evidence that is due (never checked, changed, or not found for a day): `kb serve` every hour. */
  /** What the actor has open in the cycle and whether it stops them (SC-2026-045): `get_my_work`. */
  myWork(actor: Actor) {
    return work.myWork(this.ctx, actor);
  }

  /** «Seguimiento» (SC-2026-045): a row per person with their open work, within the reviewer's projects. */
  teamWork(actor: Actor, input: { proyecto?: string | undefined; usuario?: string | undefined }) {
    return work.teamWork(this.ctx, actor, input);
  }

  /** The trace of an entry or a proposal (SC-2026-045). */
  entryTimeline(actor: Actor, id: string) {
    return timeline.entryTimeline(this.ctx, actor, id);
  }

  /** The verified changes whose integration is due (SC-2026-045): what the server does every hour. */
  recheckIntegration(only?: string) {
    return integration.recheckIntegration(this.ctx, this.ask, only);
  }

  checkEntryIntegration(actor: Actor, id: string) {
    return integration.checkEntryIntegration(this.ctx, this.ask, actor, id);
  }

  entryIntegration(actor: Actor, id: string) {
    return integration.entryIntegration(this.ctx, actor, id);
  }

  recheckEvidence(only?: string) {
    return evidence.recheckEvidence(this.ctx, this.ask, only);
  }

  /** «Qué cambió desde que se verificó» (SC-2026-053). */
  changeSinceVerified(actor: Actor, id: string) {
    return entries.changeSinceVerified(this.ctx, actor, id);
  }

  restore(actor: Actor, input: entries.RestoreInput) {
    return entries.restoreVersion(this.ctx, actor, input);
  }

  async propose(actor: Actor, input: proposals.ProposeInput) {
    const proposed = await proposals.propose(this.ctx, actor, input);
    // The reviewers of its project hear that it waits for them (SC-2026-051).
    await notices.afterProposal(this.ctx, actor, this.ctx.deps.index.get(proposed.id), this.assigner(actor));
    return proposed;
  }

  async review(actor: Actor, input: proposals.ReviewInput) {
    const reviewed = await proposals.review(this.ctx, actor, input);
    // Whoever asked hears how it ended (SC-2026-051).
    await notices.afterReview(this.ctx, actor, this.ctx.deps.index.get(reviewed.id));
    return reviewed;
  }

  // ---------------------------------------------------------------- who answers for the queues (SC-2026-052)

  /** Assigns what is new to the reviewer of its project, as `actor` caused it. */
  private assigner(actor: Actor) {
    return (id: string, project: string | undefined, exclude: string[]) => assignments.autoAssign(this.ctx, actor, id, project, exclude);
  }

  /** What Salud lists as stalled and as resolved without evidence: what may also be assigned, to its author. */
  private saludLists() {
    const queues = health.changeQueues(this.ctx, this.ctx.deps.index.all(), now(this.ctx));
    return { stalled: new Set(queues.cambios_estancados), withoutEvidence: new Set(queues.resueltos_sin_evidencia) };
  }

  reassign(actor: Actor, input: assignments.ReassignInput) {
    return assignments.reassign(this.ctx, actor, input, this.saludLists());
  }

  assignees(actor: Actor, project: string, kind: 'revision' | 'autor') {
    return assignments.assignees(this.ctx, actor, project, kind);
  }

  setAbsence(actor: Actor, user: string, until: string | undefined) {
    return assignments.setAbsence(this.ctx, actor, user, until);
  }

  myDay(actor: Actor) {
    return myDay.myDay(this.ctx, actor, this.saludLists());
  }

  /** What went overdue tells its assignee and the reviewer in charge, once: `kb serve` asks every minute. */
  noticeOverdue() {
    return assignments.noticeOverdue(this.ctx, this.saludLists());
  }

  healthEvolution(actor: Actor, weeks: number) {
    return health.healthEvolution(this.ctx, actor, weeks);
  }

  // ---------------------------------------------------------------- each person's notices (SC-2026-051)

  myNotices(actor: Actor, query: notices.NoticesQuery = {}) {
    return notices.myNotices(this.ctx, actor, query);
  }

  markNoticesRead(actor: Actor, input: { ids?: string[]; todos?: boolean }) {
    return notices.markNoticesRead(this.ctx, actor, input);
  }

  /** The same inbox by MCP: the unread it returns become read, and with `summary` a text that gathers them. */
  noticesForAgent(actor: Actor, input: { unreadOnly: boolean; summary: boolean }) {
    return notices.noticesForAgent(this.ctx, actor, input);
  }

  askAuthor(actor: Actor, input: { id: string; texto: string }) {
    return notices.askAuthor(this.ctx, actor, input);
  }

  /** The daily summary of what is unread: `kb serve` calls it every minute and it runs once a day, at its hour. */
  private summaryDay: string | undefined;

  /** `force` runs it now, whatever the hour; `send` replaces the mail server (a test). */
  async noticeSummaries(force = false, send?: (message: MailMessage) => Promise<void>): Promise<notices.SummaryResult[]> {
    if (!force && !notices.summaryDue(this.ctx, this.summaryDay)) return [];
    this.summaryDay = today(this.ctx);
    return notices.dailySummaries(this.ctx, send);
  }

  listProposals(actor: Actor, input: proposals.ProposalQuery) {
    return proposals.listProposals(this.ctx, actor, input);
  }

  // ---------------------------------------------------------------- the server and its supervisor (SC-2026-023)

  /** What a start leaves in the audit: a configuration the supervisor brought back. */
  noteStart() {
    return serverAdmin.noteStart(this.ctx);
  }

  /** Sistema → Servidor: how the server runs, its restarts and the supervisor's last lines (the administrator). */
  serverStatus(actor: Actor) {
    return serverAdmin.serverStatus(this.ctx, actor);
  }

  /** «Reiniciar» (the administrator, with a confirmed session). */
  restartServer(actor: Actor) {
    return serverAdmin.restartServer(this.ctx, actor);
  }

  /** Replaces a secret the server starts with (the administrator, with a confirmed session); never read back. */
  replaceSecret(actor: Actor, name: string, value: string) {
    return serverAdmin.replaceSecret(this.ctx, actor, name, value);
  }

  /** Sistema → Servidor → Configuración: every key of `kb.config.json`, what waits for a restart and the certificate (SC-2026-024). */
  serverConfig(actor: Actor) {
    return serverConfig.serverConfig(this.ctx, actor);
  }

  /** Changes keys of `kb.config.json` (the administrator of every project, with a confirmed session). */
  changeServerConfig(actor: Actor, changes: Record<string, unknown>, origin: serverConfig.Origin) {
    return serverConfig.changeServerConfig(this.ctx, actor, changes, origin);
  }

  /** «Cambiar el certificado»: a new TLS certificate for the installed key, taken on restarting. */
  replaceCertificate(actor: Actor, pem: string) {
    return serverConfig.replaceCertificate(this.ctx, actor, pem);
  }

  // ---------------------------------------------------------------- the backup (SC-2026-025)

  /** Sistema → Servidor → Respaldo: the schedule, the folder, whether the passphrase is loaded and the last backups. */
  backupStatus(actor: Actor) {
    return backups.backupStatus(this.ctx, actor);
  }

  /** «Respaldar ahora» (the administrator, with a confirmed session); runs in the background. */
  startBackup(actor: Actor) {
    return backups.startBackup(this.ctx, actor);
  }

  /** «Probar la restauración» of a backup, in a temporary folder; runs in the background. */
  testBackup(actor: Actor, id: string) {
    return backups.testBackup(this.ctx, actor, id);
  }

  /** «Programar»: `backup.time` and `backup.keep`, as a change of the configuration (`programar_respaldo`). */
  setBackupSchedule(actor: Actor, input: { hora: string | null; conservar: number }, origin: serverConfig.Origin) {
    return backups.setBackupSchedule(this.ctx, actor, input, origin);
  }

  /** The scheduled backup, checked every minute by the server; the run, if one started. */
  /** The calendar of expiries (SC-2026-057). */
  expiries(actor: Actor, input: Parameters<typeof expiry.expiries>[2]) {
    return expiry.expiries(this.ctx, actor, input);
  }

  /** The monthly test of the restore (SC-2026-057): what the server checks every minute, and when it starts. */
  tickBackupTest() {
    return backups.tickBackupTest(this.ctx);
  }

  tickBackups() {
    return backups.tickBackups(this.ctx);
  }

  /** The retention of the accounts database (SC-2026-041), once a day by the server; how many records of each kind went. */
  purgeAccounts() {
    return accounts.purgeAccounts(this.ctx);
  }

  /** Whether the accounts database answers (SC-2026-041), every minute by the server: `/healthz` says it. */
  /** «Preguntar a la base» and the requests of knowledge (SC-2026-058). */
  askKnowledge(actor: Actor, input: requests.AskInput) {
    return requests.ask(this.ctx, actor, input);
  }

  requestKnowledge(actor: Actor, input: requests.RequestInput) {
    return requests.requestKnowledge(this.ctx, actor, input);
  }

  listRequests(actor: Actor, input: requests.RequestsQuery) {
    return requests.listRequests(this.ctx, actor, input);
  }

  takeRequest(actor: Actor, id: string) {
    return requests.takeRequest(this.ctx, actor, id);
  }

  resolveRequest(actor: Actor, id: string, entrada: string) {
    return requests.resolveRequest(this.ctx, actor, id, entrada);
  }

  discardRequest(actor: Actor, id: string, motivo: string) {
    return requests.discardRequest(this.ctx, actor, id, motivo);
  }

  /** The check of the alerts of unusual use (SC-2026-056): every hour, and when the server starts. */
  checkAlerts() {
    return alerts.checkAlerts(this.ctx);
  }

  listAlerts(actor: Actor, input: { vistas?: boolean | undefined }) {
    return alerts.listAlerts(this.ctx, actor, input);
  }

  markAlertSeen(actor: Actor, id: string, nota: string) {
    return alerts.markAlertSeen(this.ctx, actor, id, nota);
  }

  checkAccountsDatabase() {
    return health.checkAccountsDatabase(this.ctx);
  }

  /** At start: the clear copies of backups, tests and restores whose process died (SC-2026-040); the names removed. */
  sweepBackupLeftovers() {
    return backups.sweepBackupLeftovers(this.ctx);
  }

  /** Resolves once no backup or test of a restore runs. */
  backupsIdle() {
    return backups.backupsIdle(this.ctx);
  }

  /** A proposal and, while it waits, whether it still applies to its entry (SC-2026-022). */
  getProposal(actor: Actor, input: { id: string; limit?: number }) {
    return proposals.getProposal(this.ctx, actor, input);
  }

  /** «Actualizar la propuesta»: a reviewer or its author makes it again over the current version of its entry (SC-2026-022). */
  refreshProposal(actor: Actor, input: proposals.RefreshInput) {
    return proposals.refreshProposal(this.ctx, actor, input);
  }

  // ---------------------------------------------------------------- projects and documents

  createProject(actor: Actor, input: projects.ProjectInput) {
    return projects.createProject(this.ctx, actor, input);
  }

  listProjects(actor: Actor, query?: projects.ProjectQuery) {
    return projects.listProjects(this.ctx, actor, query);
  }

  /** The choices of a project for a selector (SC-2026-054). */
  projectOptions(actor: Actor, query: { q?: string | undefined; codigos?: string[] | undefined; limit: number }) {
    return projects.projectOptions(this.ctx, actor, query);
  }

  moduleOptions(actor: Actor, project: string, moduleId: string) {
    return projects.moduleOptions(this.ctx, actor, project, moduleId);
  }

  listModules(actor: Actor, input: { project: string }) {
    return projects.listModules(this.ctx, actor, input);
  }

  /** Why the personal token of `user` no longer works, once `auth.personalTokensUntil` has come (ADR-023). */
  personalTokenCut(user: { service?: boolean }) {
    return personalTokens.personalTokenCut(this.ctx, user);
  }

  /** The notice, in the weeks before that day, for whoever still enters with a personal token. */
  personalTokenNotice(actor: Actor) {
    return personalTokens.personalTokenNotice(this.ctx, actor);
  }

  // ---------------------------------------------------------------- the kit of Claude Code (SC-2026-033)

  /** The kit's version, its file and the server it connects to, for «Mi cuenta». */
  kitInfo(actor: Actor) {
    return kit.kitInfo(this.ctx, actor);
  }

  /** The kit as a ZIP built now, with the server's address and no secret. */
  downloadKit(actor: Actor) {
    return kit.downloadKit(this.ctx, actor);
  }

  /** Each active account with its kit, its last MCP activity and the knowledge it wrote in 30 days (administrator). */
  kitUsage(actor: Actor) {
    return kit.kitUsage(this.ctx, actor);
  }

  /** The kit's version an MCP request said in `X-KB-Kit`. */
  noteKitVersion(user: string, header: string | undefined) {
    return kit.noteKitVersion(this.ctx, user, header);
  }

  /** A tool was used: the last activity moves, and an older kit gets its notice once a day. */
  kitUse(actor: Actor) {
    return kit.kitUse(this.ctx, actor);
  }

  // ---------------------------------------------------------------- usage and indicators (SC-2026-034)

  /** What someone who used an entry says of it: useful, wrong or old. */
  async reportEntry(actor: Actor, input: usage.ReportInput) {
    const reported = await usage.reportEntry(this.ctx, actor, input);
    // A wrong or outdated entry: its author hears it (SC-2026-051).
    await notices.afterReport(this.ctx, actor, this.ctx.deps.index.get(reported.id), input.resultado, input.nota?.trim() || undefined, this.assigner(actor));
    return reported;
  }

  /** Whether the base is used and whether what it gives serves, per week and as of today. */
  indicators(actor: Actor, query: indicators.IndicatorsQuery) {
    return indicators.indicators(this.ctx, actor, query);
  }

  /** The month's report for the management (administrator). */
  monthReport(actor: Actor, month: string) {
    return indicators.monthReport(this.ctx, actor, month);
  }

  /** The monthly reports the server saves (SC-2026-059). */
  tickMonthReport() {
    return monthReports.tickMonthReport(this.ctx);
  }

  savedReports(actor: Actor) {
    return monthReports.savedReports(this.ctx, actor);
  }

  savedReport(actor: Actor, month: string) {
    return monthReports.savedReport(this.ctx, actor, month);
  }

  /** A ticket of one use for `/kb:doc` to upload a document without a token on the machine (ADR-023). */
  requestUpload(actor: Actor) {
    return uploads.requestUpload(this.ctx, actor);
  }

  uploadTicketUser(ticket: string) {
    return uploads.uploadTicketUser(this.ctx, ticket);
  }

  registerDocument(actor: Actor, input: documents.DocumentInput) {
    return documents.registerDocument(this.ctx, actor, input);
  }

  updateDocument(actor: Actor, input: documents.DocumentVersionInput) {
    return documents.updateDocument(this.ctx, actor, input);
  }

  listDocuments(actor: Actor, input: documents.DocumentQuery) {
    return documents.listDocuments(this.ctx, actor, input);
  }

  readDocument(actor: Actor, input: { id: string; commit?: string }) {
    return documents.readDocument(this.ctx, actor, input);
  }

  listDocumentVersions(actor: Actor, input: { id: string }) {
    return documents.listDocumentVersions(this.ctx, actor, input);
  }

  /** The map of the database of a project from the model of `kb bd extraer` (ADR-024). */
  importSchema(actor: Actor, input: schemaMap.ImportSchemaInput) {
    return schemaMap.importSchema(this.ctx, actor, input);
  }

  databaseSummary(actor: Actor, input: { project: string }) {
    return schemaMap.databaseSummary(this.ctx, actor, input);
  }

  listDatabaseTables(actor: Actor, input: schemaMap.DatabaseTablesQuery) {
    return schemaMap.listDatabaseTables(this.ctx, actor, input);
  }

  // ---------------------------------------------------------------- code graphs (ADR-025)

  uploadGraph(actor: Actor, input: graphs.UploadGraphInput) {
    return graphs.uploadGraph(this.ctx, actor, input);
  }

  listGraphs(actor: Actor, query?: graphs.GraphQuery) {
    return graphs.listGraphs(this.ctx, actor, query);
  }

  removeGraph(actor: Actor, input: graphs.RemoveGraphInput) {
    return graphs.removeGraph(this.ctx, actor, input);
  }

  graphList(actor: Actor, input?: graphQueries.GraphListInput) {
    return graphQueries.graphList(this.ctx, actor, input);
  }

  graphQuery(actor: Actor, input: graphQueries.GraphQueryInput) {
    return graphQueries.graphQuery(this.ctx, actor, input);
  }

  graphExplain(actor: Actor, input: graphQueries.GraphExplainInput) {
    return graphQueries.graphExplain(this.ctx, actor, input);
  }

  /** Who depends on a node (SC-2026-065). */
  graphImpact(actor: Actor, input: graphQueries.GraphImpactInput) {
    return graphQueries.graphImpact(this.ctx, actor, input);
  }

  graphPath(actor: Actor, input: graphQueries.GraphPathInput) {
    return graphQueries.graphPath(this.ctx, actor, input);
  }

  graphSummary(actor: Actor, input: graphQueries.GraphSummaryInput) {
    return graphQueries.graphSummary(this.ctx, actor, input);
  }

  /** What the builder graphs (SC-2026-002): a reviewer or more reads it, the administrator writes it. */
  graphConfig(actor: Actor) {
    return graphSettings.graphConfig(this.ctx, actor);
  }

  configureProjectGraphs(actor: Actor, project: string, input: graphSettings.ProjectGraphInput) {
    return graphSettings.configureProjectGraphs(this.ctx, actor, project, input);
  }

  /** How the builder works (SC-2026-013); its mirrors' folder and its graphify are the installation's (SC-2026-015). */
  configureGraphBuilder(actor: Actor, input: graphSettings.BuilderInput) {
    return graphSettings.configureGraphBuilder(this.ctx, actor, input);
  }

  /** The builder the server runs (SC-2026-010): how it is doing, for a reviewer or more; turning it on and off, for the administrator. */
  builderProcess(actor: Actor) {
    return builderProcess.builderProcess(this.ctx, actor, this.builder);
  }

  builderProcessAction(actor: Actor, action: builderProcess.ProcessAction) {
    return builderProcess.builderProcessAction(this.ctx, actor, this.builder, action);
  }

  /** The GitLab credentials of the builder (SC-2026-011): the administrator's; the token is never shown again. */
  gitlabCredentials(actor: Actor) {
    return graphCredentials.listCredentials(this.ctx, actor);
  }

  async addGitlabCredential(actor: Actor, input: graphCredentials.NewCredentialInput) {
    const added = await graphCredentials.addCredential(this.ctx, actor, input);
    await this.builder.refreshCredentials();
    return added;
  }

  async replaceGitlabCredential(actor: Actor, id: string, change: graphCredentials.CredentialChange) {
    const replaced = await graphCredentials.replaceCredential(this.ctx, actor, id, change);
    await this.builder.refreshCredentials();
    return replaced;
  }

  async removeGitlabCredential(actor: Actor, id: string) {
    const removed = await graphCredentials.removeCredential(this.ctx, actor, id);
    await this.builder.refreshCredentials();
    return removed;
  }

  /** `kb serve` starting: the builder too, if it was left on. */
  startManagedBuilder() {
    return builderProcess.startManagedBuilder(this.ctx, this.builder);
  }

  /** `kb serve` stopping: the builder first, with git and graphify. */
  stopManagedBuilder() {
    return this.builder.stop();
  }

  /** The graph builder (SC-2026-004): its plan, its report and the rebuilds the administrator asks. */
  graphPlan(actor: Actor) {
    return graphBuilder.graphPlan(this.ctx, actor);
  }

  reportBuilderStatus(actor: Actor, input: BuilderStatus) {
    return graphBuilder.reportBuilderStatus(this.ctx, actor, input);
  }

  requestRebuild(actor: Actor, input: graphBuilder.RebuildInput) {
    return graphBuilder.requestRebuild(this.ctx, actor, input);
  }

  /** The graphs' wizard (SC-2026-014): what it shows, what it asks the builder the server runs, and what it saves. */
  graphWizard(actor: Actor, project: string) {
    return graphWizard.graphWizard(this.ctx, actor, this.builder, project);
  }

  probeWizardRepos(actor: Actor, project: string, input: { repositorios: string[] }) {
    return graphWizard.probeWizardRepos(this.ctx, actor, this.builder, project, input);
  }

  wizardBranches(actor: Actor, project: string, input: { repositorio: string }) {
    return graphWizard.wizardBranches(this.ctx, actor, this.builder, project, input);
  }

  wizardPreview(actor: Actor, project: string, input: graphWizard.WizardPreviewInput) {
    return graphWizard.wizardPreview(this.ctx, actor, this.builder, project, input);
  }

  saveGraphWizard(actor: Actor, project: string, input: graphWizard.WizardSaveInput) {
    return graphWizard.saveGraphWizard(this.ctx, actor, project, input);
  }

  graphNodes(actor: Actor, input: { project: string; repo: string; q: string; limit?: number }) {
    return graphWizard.graphNodes(this.ctx, actor, input);
  }

  /** What the panel shows of the graphs (SC-2026-006): a reviewer or more reads the graphs and the builder; the preview is the administrator's. */
  graphsOverview(actor: Actor) {
    return graphPanel.graphsOverview(this.ctx, actor);
  }

  builderOverview(actor: Actor) {
    return graphPanel.builderOverview(this.ctx, actor);
  }

  previewContracts(actor: Actor, input: graphPanel.ContractsPreviewInput) {
    return graphPanel.previewContracts(this.ctx, actor, input);
  }

  /** Reads the graphs' manifests again, so the health probe sees one saved by another process (the CLI, the builder). */
  async refreshGraphs(): Promise<void> {
    await this.ctx.graphs.list();
  }

  /** What uploads cut short left behind; the server clears it when it starts, before anyone uploads. */
  discardUnfinishedGraphUploads() {
    return graphs.discardUnfinishedUploads(this.ctx);
  }

  // ---------------------------------------------------------------- users (administrator)

  listUsers(actor: Actor) {
    return users.listUsers(this.ctx, actor);
  }

  getUser(actor: Actor, user: string) {
    return users.getUser(this.ctx, actor, user);
  }

  createUser(actor: Actor, input: users.NewAccount) {
    return users.createUser(this.ctx, actor, input);
  }

  updateUser(actor: Actor, user: string, patch: users.UserChange) {
    return users.updateUser(this.ctx, actor, user, patch);
  }

  renewToken(actor: Actor, user: string, validDays: number) {
    return users.renewToken(this.ctx, actor, user, validDays);
  }

  /** The accesses whose review is due that the actor makes (SC-2026-055). */
  accessReviewsDue(actor: Actor) {
    return users.accessReviewsDue(this.ctx, actor);
  }

  /** Confirms, changes or revokes an access under review (SC-2026-055). */
  reviewAccess(actor: Actor, user: string, input: Parameters<typeof users.reviewAccess>[3]) {
    return users.reviewAccess(this.ctx, actor, user, input);
  }

  /** What a person has in charge, grouped (SC-2026-055). */
  chargeOf(actor: Actor, user: string) {
    return accessReview.chargeOf(this.ctx, actor, user);
  }

  /** Once a day, each reviewer hears how many accesses it has to review (SC-2026-055). */
  noticeAccessReviews() {
    return accessReview.noticeAccessReviews(this.ctx);
  }

  revokeUser(actor: Actor, user: string, destinos?: users.Destinations) {
    return users.revokeUser(this.ctx, actor, user, destinos);
  }

  repairIdentity(actor: Actor, from: string, to: string) {
    return users.repairIdentity(this.ctx, actor, from, to);
  }

  // ---------------------------------------------------------------- passwords and panel sessions (ADR-023)

  /** Passwords and panel sessions exist: the accounts live in the database. */
  accountsEnabled(): boolean {
    return this.ctx.deps.accounts !== undefined;
  }

  signIn(input: accounts.SignInInput) {
    return accounts.signIn(this.ctx, input);
  }

  panelSession(token: string) {
    return accounts.panelSession(this.ctx, token);
  }

  /** A request of a panel session in use moves its end (SC-2026-016); `idle`, the seconds since the person last clicked or typed. */
  touchPanelSession(token: string, expires: Date, idle: number | undefined) {
    return accounts.touchPanelSession(this.ctx, token, expires, idle);
  }

  /** The session confirmed with the second factor, for what is of high risk (SC-2026-016). */
  confirmSession(actor: Actor, input: { codigo: string; address: string }) {
    return accounts.confirmSession(this.ctx, actor, input);
  }

  /** What every administrator sees in Inicio for a week (SC-2026-016), and who still needs a second factor (SC-2026-017). */
  securityNotices(actor: Actor) {
    return securityNotices.securityNotices(this.ctx, actor);
  }

  /** The verification queue of a class: the oldest first, with author and days waiting (SC-2026-018). */
  verificationQueue(actor: Actor, input: verificationQueue.QueueInput) {
    return verificationQueue.verificationQueue(this.ctx, actor, input);
  }

  /** The verified knowledge due for review again, the one that came due first going first (SC-2026-035). */
  reviewQueue(actor: Actor, input: verificationQueue.ReviewInput) {
    return verificationQueue.reviewQueue(this.ctx, actor, input);
  }

  /** The groups of the catalog that wait, each with its sample (SC-2026-018). */
  verificationGroups(actor: Actor, input: { project?: string | undefined }) {
    return verificationQueue.verificationGroups(this.ctx, actor, input);
  }

  /** Accepts a group of the catalog in one commit, once its sample was opened (SC-2026-018). */
  acceptVerificationGroup(actor: Actor, input: verificationQueue.AcceptGroupInput) {
    return verificationQueue.acceptGroup(this.ctx, actor, input);
  }

  /** The panel sessions of the last day, with their address (SC-2026-017). */
  recentSessions(actor: Actor) {
    return securityNotices.recentSessions(this.ctx, actor);
  }

  /** With the panel on the network, who still needs a second factor (SC-2026-017): for the console of `kb serve`. */
  secondFactorGaps() {
    return securityNotices.secondFactorGaps(this.ctx);
  }

  signOut(actor: Actor, token: string) {
    return accounts.signOut(this.ctx, actor, token);
  }

  changePassword(actor: Actor, change: accounts.PasswordChange) {
    return accounts.changePassword(this.ctx, actor, change);
  }

  setTemporaryPassword(actor: Actor, user: string, address: string) {
    return accounts.setTemporaryPassword(this.ctx, actor, user, address);
  }

  accountStatus(actor: Actor, user: string) {
    return accounts.accountStatus(this.ctx, actor, user);
  }

  unlockUser(actor: Actor, user: string, address: string) {
    return accounts.unlockUser(this.ctx, actor, user, address);
  }

  issueReset(actor: Actor, user: string, input: { withSecondFactor: boolean }) {
    return accounts.issueReset(this.ctx, actor, user, input);
  }

  redeemReset(input: accounts.ResetInput) {
    return accounts.redeemReset(this.ctx, input);
  }

  startSecondFactor(actor: Actor) {
    return accounts.startSecondFactor(this.ctx, actor);
  }

  confirmSecondFactor(actor: Actor, input: { codigo: string; address: string }) {
    return accounts.confirmSecondFactor(this.ctx, actor, input);
  }

  renewBackupCodes(actor: Actor, input: { contrasena: string; codigo: string; address: string }) {
    return accounts.renewBackupCodes(this.ctx, actor, input);
  }

  removeSecondFactor(actor: Actor, user: string, input: { contrasena?: string; codigo?: string; address: string; ofAnother?: boolean }) {
    return accounts.removeSecondFactor(this.ctx, actor, user, input);
  }

  /** The open panel sessions of the actor, which one is this, and closing the others (SC-2026-026). */
  ownSessions(actor: Actor) {
    return accounts.ownSessions(this.ctx, actor);
  }

  closeOtherSessions(actor: Actor) {
    return accounts.closeOtherSessions(this.ctx, actor);
  }

  /** What the actor proposed and how each was resolved, and what a reviewer returned to it (SC-2026-026). */
  ownProposals(actor: Actor) {
    return proposals.ownProposals(this.ctx, actor);
  }

  returnedToMe(actor: Actor) {
    return entries.returnedToMe(this.ctx, actor);
  }

  // ---------------------------------------------------------------- OAuth for Claude Code (ADR-023)

  /** Claude Code can sign in with OAuth: accounts in the database and a `publicUrl`. */
  oauthEnabled(): boolean {
    return oauth.oauthEnabled(this.ctx);
  }

  oauthIssuer() {
    return oauth.issuerOf(this.ctx);
  }

  /** The resource the tokens of an MCP endpoint are for: `/mcp` (the base) or `/grafos/mcp` (the code graphs). */
  oauthResource(path: oauth.McpPath = oauth.MCP_PATH) {
    return oauth.resourceOf(this.ctx, path);
  }

  registerOAuthClient(metadata: unknown, address: string) {
    return oauth.registerClient(this.ctx, metadata, address);
  }

  startAuthorization(params: oauth.AuthorizationParams) {
    return oauth.startAuthorization(this.ctx, params);
  }

  pendingAuthorization(solicitud: string) {
    return oauth.pendingAuthorization(this.ctx, solicitud);
  }

  authorize(input: oauth.AuthorizeInput) {
    return oauth.authorize(this.ctx, input);
  }

  denyAuthorization(solicitud: string) {
    return oauth.denyAuthorization(this.ctx, solicitud);
  }

  exchangeCode(input: oauth.CodeExchange) {
    return oauth.exchangeCode(this.ctx, input);
  }

  refreshTokens(input: oauth.RefreshInput) {
    return oauth.refreshTokens(this.ctx, input);
  }

  revokeOAuthToken(input: { token: string; address: string }) {
    return oauth.revokeOAuthToken(this.ctx, input);
  }

  oauthGrant(token: string) {
    return oauth.oauthGrant(this.ctx, token);
  }

  listOAuthClients(actor: Actor) {
    return oauth.listClients(this.ctx, actor);
  }

  registerManualOAuthClient(actor: Actor, input: { name: string; port: number }) {
    return oauth.registerManualClient(this.ctx, actor, input);
  }

  removeOAuthClient(actor: Actor, clientId: string) {
    return oauth.removeOAuthClient(this.ctx, actor, clientId);
  }
}
