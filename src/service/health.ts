import { createHash } from 'node:crypto';
import type { Actor } from '../access/roles.ts';
import type { CodeVersion } from '../backup/codigo.ts';
import { daysUnsent, type GraphManifest } from '../graph/manifest.ts';
import { documentFilePath } from '../knowledge/documents.ts';
import { documentReviewDue } from '../knowledge/freshness.ts';
import { linkTarget } from '../knowledge/note.ts';
import path from 'node:path';
import * as z from 'zod/v4';
import { JsonFile } from '../graph/json-file.ts';
import { assignments, openKind, overdue } from './assignments.ts';
import { EVIDENCED_TYPES, isResolvedChange, missingEvidence } from '../knowledge/evidence.ts';
import { type Entry, INACTIVE_STATES, VERIFIABLE_TYPES, isIntegrationDraft } from '../knowledge/types.ts';
import type { LoadProblem } from '../vault/repository.ts';
import { backupNotices } from './backups.ts';
import { certificateNotice, runningCertificate } from './certificate.ts';
import { issuesFor, now, requireRole, requireWholeServer, type ServiceContext, today } from './context.ts';
import { peopleWithoutKit } from './kit.ts';
import { lookAlikes } from './similar.ts';
import { trackOperation } from './tracking.ts';
import { pendingCounts, queueSelection } from './verification-queue.ts';
import { workCounts } from './work.ts';
import { dueReviews, lateReviews } from './access-review.ts';
import { expiringThisMonth } from './expiries.ts';
import { unseenAlerts } from './usage-alerts.ts';
import { staleRequests } from './requests.ts';
import { staleRouteItems } from './induction.ts';
import { retiredProjects } from './project-lifecycle.ts';
import { staleMaps } from './db-map-imports.ts';
import { integrationFindings } from './integration-drafts.ts';

/** What the server is serving right now. */
export interface VaultStatus {
  /** Commit the index was built from. */
  served_commit: string;
  entradas: number;
  /** Notes that could not be loaded (no id, unknown type, malformed frontmatter). */
  problemas_de_carga: LoadProblem[];
  /** When the last check for manual edits finished (ISO 8601); absent until the first one. */
  ultima_sincronizacion?: string;
  /** What stops the server from working as it should: git blocked, manual edits that cannot be committed, a broken audit chain, an unreadable users file. */
  problemas: string[];
  /** What deserves a look without stopping anything: unreadable audit lines or user records. */
  avisos: string[];
}

/**
 * What the panel offers to do about a notice of the server (SC-2026-044): sync now, back up now, go to the backups, to
 * the certificate, to the backup passphrase or to the audit trail, or see a user (`usuario:<id>`; `usuarios` for several).
 */
export const NOTICE_ACTIONS = ['sincronizar', 'respaldar', 'respaldo', 'certificado', 'clave_respaldo', 'auditoria', 'usuarios'] as const;
export type NoticeAction = (typeof NOTICE_ACTIONS)[number] | `usuario:${string}`;

/**
 * A problem or a warning of the server, as Salud shows it (SC-2026-044): a stable code, the text, and what the panel
 * offers to do about it. Without `accion`, the text says what to do and where: it is not fixed from the panel.
 */
export interface ServerNotice {
  codigo: string;
  texto: string;
  accion?: NoticeAction;
}

/** What a monitor learns without a token: whether the server works, as stable codes, never texts with paths. */
export interface Probe {
  ok: boolean;
  ultima_sincronizacion?: string;
  problemas: string[];
  avisos: string[];
}

/** What the administrator sees of the vault: the served state, the pending work and the server itself. */
export interface VaultReport extends VaultStatus {
  /** What waits for a verdict, current only: the knowledge and the catalog together. */
  pendientes_de_verificacion: number;
  /** Of those, the knowledge a reviewer opens one by one (SC-2026-018). */
  conocimiento_por_verificar: number;
  /** And the catalog, accepted by group after a sample (SC-2026-018). */
  catalogo_por_aceptar: number;
  propuestas_pendientes: number;
  /** Changes declared resolved without a commit (ADR-020). */
  resueltos_sin_evidencia: number;
  /** Changes resolved more than `STALE_RESOLVED_DAYS` ago that no reviewer has checked. */
  resueltos_sin_verificar: number;
  /** Changes reported or in analysis untouched for more than `STALE_OPEN_DAYS`. */
  cambios_estancados: number;
  /** Documents of the actor's projects whose day to be reviewed again came (SC-2026-049). */
  documentos_para_revisar: number;
  /** Files edited on the server and not committed yet (they wait for the quiet period). */
  cambios_sin_commit: number;
  /** Those files, vault-relative. */
  archivos_sin_commit: string[];
  /** Active users whose token expires within `TOKEN_NOTICE_DAYS`, to renew before anyone is cut off. */
  tokens_por_vencer: Array<{ user: string; name: string; expires: string }>;
  /** People with an active account who have no kit or have not used the base by MCP in 14 days (SC-2026-033). */
  personas_sin_kit: number;
  /** Changes declared resolved whose commits are not on their branch (SC-2026-020). */
  resueltos_fuera_de_rama: number;
  /** People the cycle stops, and verified changes that did not reach the main branch after the days of grace (SC-2026-045). */
  personas_frenadas: number;
  sin_integrar: number;
  /** The accesses whose review is due that the administrator makes (SC-2026-055). */
  accesos_por_revisar: number;
  /** What expires in the next 30 days or already expired, for an administrator of the whole server (SC-2026-057). */
  vencen_este_mes: number;
  /** The alerts of unusual use nobody has seen, for an administrator of the whole server (SC-2026-056). */
  alertas_sin_ver: number;
  /** The requests of knowledge open longer than 14 days, of the actor's projects (SC-2026-058). */
  solicitudes_viejas: number;
  /** The maps of a database not imported for longer than dbMap.staleDays, for an administrator of the whole server (SC-2026-067). */
  mapas_viejos: number;
  /** The actor's drafts from GitLab to complete, and the merges without an owner for an administrator of the whole server (SC-2026-060). */
  borradores_por_completar: number;
  integraciones_sin_entrada: number;
  vault_dir: string;
  /** When this server loaded the vault (ISO 8601). */
  iniciado?: string;
  /** What code this server runs, as its folder was when it started (SC-2026-037); absent in a one-shot command. */
  codigo?: CodeVersion;
}

/** The knowledge that waits for a reviewer: users, proposals and indexes are not checked by anyone. */
function pendingVerification(entries: Entry[]): number {
  return entries.filter(
    (entry) =>
      VERIFIABLE_TYPES.includes(entry.type) && entry.frontmatter['verificacion'] === 'pendiente' && !INACTIVE_STATES.has(String(entry.frontmatter['estado'])),
  ).length;
}

function pendingProposals(entries: Entry[]): string[] {
  return entries.filter((entry) => entry.type === 'propuesta' && entry.frontmatter['estado_propuesta'] === 'pendiente').map((entry) => entry.id);
}

/** Days before a token expires from which the server warns: time enough to hand a new one in person. */
export const TOKEN_NOTICE_DAYS = 14;
/** Days a resolved change may wait for a reviewer before it is overdue. */
export const STALE_RESOLVED_DAYS = 14;
/** Days a reported or in-analysis change may go untouched before it is stalled: a notice, never an automatic change of state. */
export const STALE_OPEN_DAYS = 90;

const DAY_MS = 86_400_000;
const OPEN_CHANGE_STATES: ReadonlySet<unknown> = new Set(['reportado', 'en-analisis']);

/** Whole days from `now` to `date`; negative once it has passed. */
export function daysUntil(date: Date, now: Date): number {
  return Math.floor((date.getTime() - now.getTime()) / DAY_MS);
}

/** Whole days from a vault date (`YYYY-MM-DD`) to `now`; NaN when the value is not a date, which no queue counts. */
function daysSince(date: unknown, now: Date): number {
  return Math.floor((now.getTime() - new Date(String(date)).getTime()) / DAY_MS);
}

/** The fixes and functionalities still in force: a retired change waits for nobody. */
function activeChanges(entries: Entry[]): Entry[] {
  return entries.filter((entry) => EVIDENCED_TYPES.has(entry.type) && !INACTIVE_STATES.has(String(entry.frontmatter['estado'])));
}

/** Changes declared resolved without a commit: nothing backs them. Those resolved before the rule have commits and stay out (ADR-020). */
function resolvedWithoutEvidence(entries: Entry[]): string[] {
  return activeChanges(entries)
    .filter((entry) => isResolvedChange(entry.frontmatter) && missingEvidence(entry.frontmatter).includes('commits'))
    .map((entry) => entry.id);
}

/** Every project: Salud and Inicio count the whole vault. */
const WHOLE_VAULT = { projects: 'all' as const };

/**
 * Changes resolved more than `STALE_RESOLVED_DAYS` ago (by their resolution date, or their last update without one)
 * that no reviewer has checked: the verification queue with the wait counted from the resolution, so the number of
 * Inicio opens exactly that list (SC-2026-050).
 */
function resolvedUnverified(ctx: ServiceContext, now: Date): string[] {
  const filters = { clase: 'conocimiento', estado: ['resuelto'], espera_desde: 'resolucion', espera_min: STALE_RESOLVED_DAYS } as const;
  return queueSelection(ctx, WHOLE_VAULT, { ...filters, estado: [...filters.estado] }, NO_REPORTS, now).map((entry) => entry.id);
}

/** Resolved changes whose commits the builder did not find on their branch: the queue filtered by that evidence (SC-2026-050). */
function resolvedOutOfBranch(ctx: ServiceContext, now: Date): number {
  return queueSelection(ctx, WHOLE_VAULT, { clase: 'conocimiento', estado: ['resuelto'], evidencia: 'no-encontrada' }, NO_REPORTS, now).length;
}

/** The two counts above only look at what waits for its first verdict, which reports do not change. */
const NO_REPORTS: ReadonlyMap<string, unknown> = new Map();

/** Changes reported or in analysis that nobody has touched in more than `STALE_OPEN_DAYS`: someone should look at them; nothing changes by itself. */
function staleOpenChanges(entries: Entry[], now: Date): string[] {
  return activeChanges(entries)
    .filter((entry) => OPEN_CHANGE_STATES.has(entry.frontmatter['estado_cambio']) && daysSince(entry.frontmatter['actualizado'], now) > STALE_OPEN_DAYS)
    .map((entry) => entry.id);
}

/** The changes that wait for a person, by what they wait for: pending work, never a problem of the vault. */
export function changeQueues(ctx: ServiceContext, entries: Entry[], now: Date) {
  // A retired project no longer counts its pending work as stalled (SC-2026-064).
  const retired = retiredProjects(ctx);
  return {
    resueltos_sin_evidencia: resolvedWithoutEvidence(entries),
    resueltos_sin_verificar: resolvedUnverified(ctx, now),
    cambios_estancados: staleOpenChanges(
      entries.filter((entry) => !entry.projectCode || !retired.has(entry.projectCode)),
      now,
    ),
  };
}

/** What a caller should know about its own token: the days it has left and, near the end, a notice to ask for a new one. */
export function tokenNotice(expires: string | undefined, at: Date): { expira_en_dias?: number; aviso_token?: string } {
  if (!expires) return {};
  const days = daysUntil(new Date(expires), at);
  if (days > TOKEN_NOTICE_DAYS) return { expira_en_dias: days };
  const when = days <= 0 ? 'hoy' : `en ${days} día(s)`;
  return { expira_en_dias: days, aviso_token: `Su token vence ${when}: pida al administrador que lo renueve` };
}

/** The tokens about to expire, named: the administrator renews them before anyone is cut off. */
function expiringTokens(ctx: ServiceContext): { text: string; users: string[] } | undefined {
  const soon = ctx.deps.users.expiringSoon(TOKEN_NOTICE_DAYS, now(ctx));
  if (!soon.length) return undefined;
  const named = soon.map((user) => `${user.user} (${user.expires.slice(0, 10)})`).join(', ');
  return { text: `${soon.length} token(s) vencen en menos de ${TOKEN_NOTICE_DAYS} días: ${named}`, users: soon.map((user) => user.user) };
}

/**
 * The code graphs whose builder has not sent them for more than `graphs.staleAfterDays` (ADR-025): the
 * builder sends the same file again when nothing changed, so a quiet repository is not stale, a stopped
 * builder is.
 */
function staleGraphs(ctx: ServiceContext, manifests: readonly GraphManifest[]): Array<{ grafo: string; dias: number }> {
  const at = now(ctx).getTime();
  return manifests
    .map((manifest) => ({ grafo: `${manifest.proyecto}/${manifest.repo}@${manifest.rama}`, dias: daysUnsent(manifest, at) }))
    .filter(({ dias }) => dias > ctx.deps.config.graphs.staleAfterDays);
}

function staleGraphsWarning(ctx: ServiceContext): string | undefined {
  const stale = staleGraphs(ctx, ctx.graphs.known());
  if (!stale.length) return undefined;
  const named = stale.map(({ grafo, dias }) => `${grafo} (${dias} días)`).join(', ');
  return `${stale.length} grafo(s) de código sin enviar hace más de ${ctx.deps.config.graphs.staleAfterDays} días (¿se detuvo el constructor?): ${named}`;
}

/**
 * The problems and warnings of the server, each with its code and, when the panel can do something about it, its action
 * (SC-2026-044). Reads only the in-memory state.
 */
export function serverNotices(ctx: ServiceContext): { problemas: ServerNotice[]; avisos: ServerNotice[] } {
  const { state, deps } = ctx;
  const expiring = expiringTokens(ctx);
  const rejected = ctx.rejected.recent(now(ctx).getTime());
  const graphs = staleGraphsWarning(ctx);
  // The certificate (SC-2026-024): a warning from 30 days before it expires, a problem from 7.
  const certificate = certificateNotice(runningCertificate(deps.config), now(ctx));
  // The backups (SC-2026-025): no passphrase or a failed one, a problem; late, unscheduled or untested, a warning.
  const backup = backupNotices(ctx);
  const gitCut = recentGitTimeout(ctx);
  const coded =
    (codigo: string, accion?: NoticeAction) =>
    (texto: string): ServerNotice => ({ codigo, texto, ...(accion ? { accion } : {}) });
  return {
    problemas: [
      // Freed with «Liberar», in its own check of Salud.
      ...(state.vaultProblem ? [coded('vault_bloqueado')(`el vault no admite escrituras: ${state.vaultProblem.detail}`)] : []),
      ...(state.syncError ? [coded('sincronizacion_fallida', 'sincronizar')(`las ediciones manuales no se pueden confirmar: ${state.syncError}`)] : []),
      ...deps.audit.problems().map(coded('auditoria_rota', 'auditoria')),
      // An unreadable users file is fixed on the machine: the text says so.
      ...deps.users.problems().map(coded('usuarios_ilegibles')),
      ...(certificate?.nivel === 'problema' ? [coded('certificado', 'certificado')(certificate.texto)] : []),
      ...backup.problemas,
      ...(state.accountsDown
        ? [
            coded('base_de_cuentas')(
              `la base de cuentas no responde desde ${state.accountsDown.since} (${state.accountsDown.detail}): nadie entra con contraseña ni con Claude Code por OAuth; revise el servicio de MySQL en el equipo de la base`,
            ),
          ]
        : []),
    ],
    avisos: [
      ...deps.audit.warnings().map(coded('auditoria_lineas_ilegibles', 'auditoria')),
      ...deps.users.warnings().map(coded('usuarios_registros_ilegibles')),
      ...(expiring ? [coded('tokens_por_vencer', expiring.users.length === 1 ? `usuario:${expiring.users[0]}` : 'usuarios')(expiring.text)] : []),
      ...(rejected ? [coded('tokens_rechazados', 'auditoria')(`${rejected} token(s) rechazados en la última hora (la auditoría dice desde dónde)`)] : []),
      // Each graph is rebuilt from its own check, «Grafos de código sin enviar».
      ...(graphs ? [coded('grafos_desactualizados')(graphs)] : []),
      ...(certificate?.nivel === 'aviso' ? [coded('certificado', 'certificado')(certificate.texto)] : []),
      ...backup.avisos,
      ...(gitCut ? [coded('git_sin_respuesta')(`${gitCut.message} (${gitCut.at})`)] : []),
    ],
  };
}

/** Reads only the in-memory state, so a health probe can call it on every request. */
export function status(ctx: ServiceContext): VaultStatus {
  const { state, deps } = ctx;
  const notices = serverNotices(ctx);
  return {
    served_commit: state.head,
    entradas: deps.index.size(),
    problemas_de_carga: state.problems.map((problem) => ({ ...problem })),
    ...(state.lastSync ? { ultima_sincronizacion: state.lastSync } : {}),
    problemas: notices.problemas.map((notice) => notice.texto),
    avisos: notices.avisos.map((notice) => notice.texto),
  };
}

/** How long Inicio, Salud and the probe say that a git of the vault was cut (SC-2026-041). */
const GIT_TIMEOUT_NOTICE_MS = 60 * 60_000;

/** The last git of the vault that was cut, if it was in the last hour. */
function recentGitTimeout(ctx: ServiceContext): { at: string; message: string } | undefined {
  const cut = ctx.deps.git.lastTimeout();
  return cut && now(ctx).getTime() - Date.parse(cut.at) < GIT_TIMEOUT_NOTICE_MS ? cut : undefined;
}

/**
 * Asks the accounts database whether it answers (SC-2026-041), every minute from the server: while it does not, `/healthz`
 * answers 503 with `base_de_cuentas`, and when it answers again, 200. Nothing without the accounts in the database.
 */
export async function checkAccountsDatabase(ctx: ServiceContext): Promise<void> {
  const accounts = ctx.deps.accounts;
  if (!accounts) return;
  try {
    await accounts.ping();
    ctx.state.accountsDown = undefined;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    ctx.state.accountsDown = { since: ctx.state.accountsDown?.since ?? now(ctx).toISOString(), detail: detail.slice(0, 200) };
  }
}

/** The same facts as `status()`, as codes: the probe answers without a token and must not describe the vault. */
export function probe(ctx: ServiceContext): Probe {
  const { state, deps } = ctx;
  const at = now(ctx);
  const problemas = [
    ...(state.vaultProblem ? ['vault_bloqueado'] : []),
    ...(state.syncError ? ['sincronizacion_fallida'] : []),
    ...(deps.audit.problems().length ? ['auditoria_rota'] : []),
    ...(deps.users.problems().length ? ['usuarios_ilegibles'] : []),
    ...(state.accountsDown ? ['base_de_cuentas'] : []),
  ];
  const avisos = [
    ...(deps.audit.warnings().length ? ['auditoria_lineas_ilegibles'] : []),
    ...(deps.users.warnings().length ? ['usuarios_registros_ilegibles'] : []),
    ...(deps.users.expiringSoon(TOKEN_NOTICE_DAYS, at).length ? ['tokens_por_vencer'] : []),
    ...(ctx.rejected.recent(at.getTime()) ? ['tokens_rechazados'] : []),
    ...(staleGraphs(ctx, ctx.graphs.known()).length ? ['grafos_desactualizados'] : []),
    ...(recentGitTimeout(ctx) ? ['git_sin_respuesta'] : []),
  ];
  return { ok: problemas.length === 0, ...(state.lastSync ? { ultima_sincronizacion: state.lastSync } : {}), problemas, avisos };
}

/** The served state plus the pending work, for the administrator. */
export function vaultStatus(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'estado_del_vault', 'read', async () => {
    requireRole(actor, 'admin');
    const entries = ctx.deps.index.all();
    // A blocked vault may not even answer `git status`; the report says so in `problemas` instead of failing.
    const pending = ctx.state.vaultProblem ? [] : await recentChanges(ctx);
    const queues = changeQueues(ctx, entries, now(ctx));
    const waiting = await pendingCounts(ctx, actor);
    const report: VaultReport = {
      ...status(ctx),
      pendientes_de_verificacion: waiting.conocimiento + waiting.catalogo,
      conocimiento_por_verificar: waiting.conocimiento,
      catalogo_por_aceptar: waiting.catalogo,
      propuestas_pendientes: pendingProposals(entries).length,
      resueltos_sin_evidencia: queues.resueltos_sin_evidencia.length,
      resueltos_sin_verificar: queues.resueltos_sin_verificar.length,
      cambios_estancados: queues.cambios_estancados.length,
      // SC-2026-049: the documents of the actor's projects whose day to be reviewed again came.
      documentos_para_revisar: ctx.deps.index.list({ projects: actor.projects, types: ['documento'] }).filter((entry) => documentReviewDue(entry, today(ctx)))
        .length,
      cambios_sin_commit: pending.length,
      archivos_sin_commit: pending,
      tokens_por_vencer: ctx.deps.users.expiringSoon(TOKEN_NOTICE_DAYS, now(ctx)).map(({ user, name, expires }) => ({ user, name, expires })),
      personas_sin_kit: await peopleWithoutKit(ctx),
      resueltos_fuera_de_rama: resolvedOutOfBranch(ctx, now(ctx)),
      ...workCounts(ctx, actor),
      accesos_por_revisar: (await dueReviews(ctx, actor)).length,
      vencen_este_mes: await expiringThisMonth(ctx, actor),
      alertas_sin_ver: await unseenAlerts(ctx, actor),
      solicitudes_viejas: staleRequests(ctx, actor),
      mapas_viejos: actor.role === 'admin' && actor.projects === 'all' ? (await staleMaps(ctx)).length : 0,
      borradores_por_completar: ctx.deps.index
        .list({ projects: actor.projects, types: ['fix', 'funcionalidad'] })
        .filter((entry) => isIntegrationDraft(entry.frontmatter) && linkTarget(entry.frontmatter['responsable']) === `USR-${actor.user}`).length,
      integraciones_sin_entrada: actor.role === 'admin' && actor.projects === 'all' ? (await integrationFindings(ctx)).sin_entrada.length : 0,
      vault_dir: ctx.deps.config.vaultDir,
      ...(ctx.state.startedAt ? { iniciado: ctx.state.startedAt } : {}),
      ...(ctx.deps.code ? { codigo: ctx.deps.code } : {}),
    };
    return { value: report };
  });
}

/** How long the edits `git status` found are reused: the panel asks for the status every minute and on every page. */
export const STATUS_MAX_AGE_MS = 30_000;
/** How long the report of Salud is shown before it is made again, when the vault's commit did not change. */
export const REPORT_MAX_AGE_MS = 10 * 60_000;

/** The edits `git status` found less than `STATUS_MAX_AGE_MS` ago at the same commit, or found now (SC-2026-031). */
async function recentChanges(ctx: ServiceContext): Promise<string[]> {
  const at = now(ctx).getTime();
  const known = ctx.health.pending;
  if (known && known.head === ctx.state.head && at - known.at < STATUS_MAX_AGE_MS) return known.paths;
  const paths = await ctx.deps.git.changedPaths().catch(() => []);
  ctx.health.pending = { paths, at, head: ctx.state.head };
  return paths;
}

/** Forgets what `git status` found: after a write the status must say it at once. */
export function forgetRecentChanges(ctx: ServiceContext): void {
  ctx.health.pending = undefined;
}

/**
 * The SHA-256 of an attachment, read again only when its size or its date changed (SC-2026-031): a manual of 50 MB is
 * not read on every report. Undefined when the file is not there.
 */
async function attachmentSum(ctx: ServiceContext, path: string): Promise<string | undefined> {
  const info = await ctx.deps.repo.stat(path);
  if (!info) return undefined;
  const known = ctx.health.sums.get(path);
  if (known && known.size === info.size && known.mtimeMs === info.mtimeMs) return known.sha256;
  const bytes = await ctx.deps.repo.readBytes(path);
  if (!bytes) return undefined;
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  ctx.health.sums.set(path, { size: info.size, mtimeMs: info.mtimeMs, sha256 });
  return sha256;
}

/** Full consistency report of the vault, made now: what `audit_vault` and `kb validar` answer. Administrator only. */
export function auditVault(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'audit_vault', 'read', async () => {
    requireWholeServer(actor);
    return { value: await vaultAudit(ctx) };
  });
}

/** What the server says of itself in Salud (SC-2026-031): its problems and warnings, and the vault's block with whether «Liberar» frees it. */
function serverFindings(ctx: ServiceContext) {
  // Each with its code and what the panel offers to do about it (SC-2026-044).
  const { problemas, avisos } = serverNotices(ctx);
  const block = ctx.state.vaultProblem;
  return {
    problemas,
    avisos,
    ...(block
      ? { vault: { codigo: block.code, detalle: block.detail, liberable: block.code === 'merge' || block.code === 'rebase' || block.code === 'lock' } }
      : {}),
  };
}

/**
 * The report Salud and Inicio show (SC-2026-031): the last one made, made again when the vault's commit changed, when it
 * is older than `REPORT_MAX_AGE_MS` or when `force` asks; two requests at once share one. The server's findings are
 * always the current ones.
 */
export function healthReport(ctx: ServiceContext, actor: Actor, input: { force?: boolean } = {}) {
  return trackOperation(ctx, actor, 'salud', 'read', async () => {
    requireWholeServer(actor);
    const report = (await lastReport(ctx, input.force === true)) as { value: Awaited<ReturnType<typeof vaultAudit>>; at: number; head: string };
    return { value: { ...report.value, calculado_en: new Date(report.at).toISOString(), commit: report.head, servidor: serverFindings(ctx) } };
  });
}

/** Whether the kept report no longer describes the vault: another commit, or too old. */
function stale(ctx: ServiceContext): boolean {
  const kept = ctx.health.report;
  return !kept || kept.head !== ctx.state.head || now(ctx).getTime() - kept.at >= REPORT_MAX_AGE_MS;
}

function lastReport(ctx: ServiceContext, force: boolean): Promise<unknown> {
  const memory = ctx.health;
  if (!force && !stale(ctx)) return Promise.resolve(memory.report);
  if (!memory.running) {
    const head = ctx.state.head;
    memory.running = vaultAudit(ctx)
      .then((value) => {
        memory.report = { value, head, at: now(ctx).getTime() };
        return memory.report;
      })
      .finally(() => {
        memory.running = undefined;
      });
  }
  return memory.running;
}

/**
 * Makes the report again in the background when it no longer describes the vault (SC-2026-031): the server calls it
 * every minute, so Inicio and Salud find it made. A failure waits for the next minute.
 */
export async function warmHealth(ctx: ServiceContext): Promise<void> {
  if (stale(ctx)) await lastReport(ctx, false);
}

/**
 * The current entries with the same text, two by two, that neither names in `relacionados` or `reemplaza` (SC-2026-044):
 * relating them, or retiring one in favour of the other, settles the pair. Identical texts are hashed without regard to
 * spaces or case.
 */
export function duplicateContent(ctx: ServiceContext, entries: readonly Entry[]): string[][] {
  const byContent = new Map<string, Entry[]>();
  for (const entry of entries) {
    if (INACTIVE_STATES.has(String(entry.frontmatter['estado']))) continue;
    const key = createHash('sha256').update(entry.body.replace(/\s+/g, ' ').trim().toLowerCase()).digest('hex');
    byContent.set(key, [...(byContent.get(key) ?? []), entry]);
  }
  const names = (entry: Entry, other: Entry) =>
    [...stringList(entry.frontmatter['relacionados']), ...stringList(entry.frontmatter['reemplaza'])].some(
      (link) => ctx.deps.index.resolveLink(linkTarget(link) ?? link) === other.id,
    );
  const pairs: string[][] = [];
  for (const group of byContent.values()) {
    const sorted = [...group].sort((a, b) => a.id.localeCompare(b.id));
    for (let i = 0; i < sorted.length; i++) {
      for (let j = i + 1; j < sorted.length; j++) {
        const [a, b] = [sorted[i]!, sorted[j]!];
        if (!names(a, b) && !names(b, a)) pairs.push([a.id, b.id]);
      }
    }
  }
  return pairs;
}

/** The text values of a frontmatter list, or of a single value. */
function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : typeof value === 'string' ? [value] : [];
}

/** The consistency report of the vault: links, IDs, metadata, attachments and the work that waits. */
async function vaultAudit(ctx: ServiceContext) {
  const entries = ctx.deps.index.all();
  // With its path: a note whose text breaks the rules is corrected in the editor of Salud (SC-2026-044).
  const metadata = entries
    .map((entry) => ({ id: entry.id, ruta: entry.path, problemas: issuesFor(ctx, entry.path, entry) }))
    .filter((item) => item.problemas.length);
  const graphs = await ctx.graphs.list();

  // What waits for a person, and what of it was assigned and went overdue (SC-2026-052): kept as this week's.
  const queues = changeQueues(ctx, entries, now(ctx));
  const day = today(ctx);
  const lists = { stalled: new Set(queues.cambios_estancados), withoutEvidence: new Set(queues.resueltos_sin_evidencia) };
  const vencidos = Object.entries(await assignments(ctx))
    .filter(([id, assignment]) => overdue(assignment, day) && openKind(ctx.deps.index.get(id), lists.stalled, lists.withoutEvidence))
    .map(([id]) => id)
    .sort();
  await keepWeek(ctx, { estancados: queues.cambios_estancados.length, sin_evidencia: queues.resueltos_sin_evidencia.length, vencidos: vencidos.length });

  // Each attachment must have its DOC note and still match the hash recorded when it was registered.
  const documents = entries.filter((entry) => entry.type === 'documento');
  const registered = new Set(documents.map(documentFilePath));
  const missing: string[] = [];
  const modified: string[] = [];
  // An archived or obsolete document is no longer offered (SC-2026-031): its file may be gone, its note stays.
  for (const document of documents.filter((entry) => !INACTIVE_STATES.has(String(entry.frontmatter['estado'])))) {
    const sum = await attachmentSum(ctx, documentFilePath(document));
    if (sum === undefined) missing.push(document.id);
    else if (sum !== document.frontmatter['sha256']) modified.push(document.id);
  }
  const integrations = await integrationFindings(ctx);
  return {
    entradas: entries.length,
    enlaces_rotos: entries.map((entry) => ({ id: entry.id, enlaces: ctx.deps.index.brokenLinks(entry.id) })).filter((item) => item.enlaces.length),
    ids_duplicados: ctx.deps.index.duplicates(),
    contenido_duplicado: duplicateContent(ctx, entries),
    // Changes of one family with the same incident or a shared commit that neither names (SC-2026-035).
    entradas_parecidas: lookAlikes(ctx, entries),
    metadatos: metadata,
    adjuntos_sin_ficha: (await ctx.deps.repo.attachmentFiles()).filter((file) => !registered.has(file)),
    documentos_sin_archivo: missing,
    documentos_modificados: modified,
    // The documents whose day to be reviewed again came (SC-2026-049), as the knowledge of 180 days.
    documentos_para_revisar: documents.filter((entry) => documentReviewDue(entry, today(ctx))).map((entry) => entry.id),
    problemas_de_carga: [...ctx.state.problems],
    pendientes_de_verificacion: pendingVerification(entries),
    propuestas_pendientes: pendingProposals(entries),
    ...queues,
    // What was assigned and went overdue (SC-2026-052).
    vencidos,
    // The accounts whose access review is late more than 14 days (SC-2026-055).
    accesos_sin_revisar: await lateReviews(ctx),
    // The routes of induction with items no longer to be read (SC-2026-061).
    ruta_con_elementos_no_vigentes: staleRouteItems(ctx, entries),
    // The maps of a database not imported for longer than dbMap.staleDays (SC-2026-067).
    mapa_viejo: await staleMaps(ctx),
    // The merges without an owner, and the repositories the last round could not reach (SC-2026-060).
    integraciones_sin_entrada: integrations.sin_entrada,
    integraciones_sin_acceso: integrations.sin_acceso,
    // The code graphs whose builder went quiet (ADR-025); the list of graphs itself is `kb grafo listar`.
    grafos_desactualizados: staleGraphs(ctx, graphs).map(({ grafo }) => grafo),
  };
}

// ---------------------------------------------------------------- the evolution of Salud (SC-2026-052)

export const WEEKS_FILE = 'salud-semanas.json';
/** How many weeks the evolution keeps. */
const KEPT_WEEKS = 52;

const weeksSchema = z.strictObject({
  version: z.literal(1),
  semanas: z.record(
    z.string().regex(/^\d{4}-W\d{2}$/),
    z.strictObject({ estancados: z.number().int().min(0), sin_evidencia: z.number().int().min(0), vencidos: z.number().int().min(0), al: z.iso.datetime() }),
  ),
});
type WeeksFile = z.infer<typeof weeksSchema>;
const weekFiles = new WeakMap<ServiceContext, JsonFile<WeeksFile>>();

function weeksFile(ctx: ServiceContext): JsonFile<WeeksFile> {
  let file = weekFiles.get(ctx);
  if (!file) {
    file = new JsonFile(
      path.join(ctx.deps.config.configDir, WEEKS_FILE),
      (raw, where) => {
        const parsed = weeksSchema.safeParse(raw);
        if (parsed.success) return parsed.data;
        throw new Error(`${where} no es la evolución de Salud: ${parsed.error.issues[0]?.message ?? ''}`);
      },
      () => ({ version: 1, semanas: {} }),
    );
    weekFiles.set(ctx, file);
  }
  return file;
}

/** The ISO week of a day on the server's clock (`2026-W52`), and its Monday. */
export function isoWeek(at: Date): { semana: string; lunes: string } {
  const day = new Date(Date.UTC(at.getFullYear(), at.getMonth(), at.getDate()));
  const weekday = day.getUTCDay() || 7;
  const monday = new Date(day);
  monday.setUTCDate(day.getUTCDate() - weekday + 1);
  const thursday = new Date(day);
  thursday.setUTCDate(day.getUTCDate() + 4 - weekday);
  const yearStart = new Date(Date.UTC(thursday.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((thursday.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return { semana: `${thursday.getUTCFullYear()}-W${String(week).padStart(2, '0')}`, lunes: monday.toISOString().slice(0, 10) };
}

/**
 * Keeps what Salud counts this week: each report made overwrites the week's, so the last one of a week is how the week
 * closed. A failure is told on the console and never fails the report.
 */
async function keepWeek(ctx: ServiceContext, counts: { estancados: number; sin_evidencia: number; vencidos: number }): Promise<void> {
  const at = now(ctx);
  const { semana } = isoWeek(at);
  try {
    await weeksFile(ctx).update((file) => {
      const semanas = { ...file.semanas, [semana]: { ...counts, al: at.toISOString() } };
      const kept = Object.keys(semanas).sort().slice(-KEPT_WEEKS);
      return { next: { version: 1, semanas: Object.fromEntries(kept.map((week) => [week, semanas[week]!])) }, result: undefined };
    });
  } catch (error) {
    console.error('[kb] evolución de Salud:', error);
  }
}

/**
 * The evolution of Salud (SC-2026-052): how many changes stalled, resolved without evidence and overdue there were at the
 * close of each of the last `weeks` weeks, this one included (as of the last report). A week without a report is null.
 */
export function healthEvolution(ctx: ServiceContext, actor: Actor, weeks: number) {
  return trackOperation(ctx, actor, 'salud_evolucion', 'read', async () => {
    requireWholeServer(actor);
    const { semanas } = await weeksFile(ctx).read();
    const at = now(ctx);
    const result = [];
    for (let back = weeks - 1; back >= 0; back--) {
      const { semana, lunes } = isoWeek(new Date(at.getTime() - back * 7 * 86_400_000));
      const kept = semanas[semana];
      result.push({ semana, desde: lunes, estancados: kept?.estancados ?? null, sin_evidencia: kept?.sin_evidencia ?? null, vencidos: kept?.vencidos ?? null });
    }
    return { value: { semanas: result } };
  });
}
