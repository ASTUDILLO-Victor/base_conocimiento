import { createHash } from 'node:crypto';
import type { Actor } from '../access/roles.ts';
import { documentFilePath } from '../knowledge/documents.ts';
import { type Entry, VERIFIABLE_TYPES } from '../knowledge/types.ts';
import type { LoadProblem } from '../vault/repository.ts';
import { issuesFor, now, requireRole, type ServiceContext } from './context.ts';
import { trackOperation } from './tracking.ts';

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

/** What a monitor learns without a token: whether the server works, as stable codes, never texts with paths. */
export interface Probe {
  ok: boolean;
  ultima_sincronizacion?: string;
  problemas: string[];
  avisos: string[];
}

/** What the administrator sees of the vault: the served state, the pending work and the server itself. */
export interface VaultReport extends VaultStatus {
  pendientes_de_verificacion: number;
  propuestas_pendientes: number;
  /** Files edited on the server and not committed yet (they wait for the quiet period). */
  cambios_sin_commit: number;
  /** Those files, vault-relative. */
  archivos_sin_commit: string[];
  /** Active users whose token expires within `TOKEN_NOTICE_DAYS`, to renew before anyone is cut off. */
  tokens_por_vencer: Array<{ user: string; name: string; expires: string }>;
  vault_dir: string;
  /** When this server loaded the vault (ISO 8601). */
  iniciado?: string;
}

/** The knowledge that waits for a reviewer: users, proposals and indexes are not checked by anyone. */
function pendingVerification(entries: Entry[]): number {
  return entries.filter((entry) => VERIFIABLE_TYPES.includes(entry.type) && entry.frontmatter['verificacion'] === 'pendiente').length;
}

function pendingProposals(entries: Entry[]): string[] {
  return entries.filter((entry) => entry.type === 'propuesta' && entry.frontmatter['estado_propuesta'] === 'pendiente').map((entry) => entry.id);
}

/** Days before a token expires from which the server warns: time enough to hand a new one in person. */
export const TOKEN_NOTICE_DAYS = 14;

/** Whole days from `now` to `date`; negative once it has passed. */
export function daysUntil(date: Date, now: Date): number {
  return Math.floor((date.getTime() - now.getTime()) / 86_400_000);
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
function expiringTokens(ctx: ServiceContext): string | undefined {
  const soon = ctx.deps.users.expiringSoon(TOKEN_NOTICE_DAYS, now(ctx));
  if (!soon.length) return undefined;
  const named = soon.map((user) => `${user.user} (${user.expires.slice(0, 10)})`).join(', ');
  return `${soon.length} token(s) vencen en menos de ${TOKEN_NOTICE_DAYS} días: ${named}`;
}

/** Reads only the in-memory state, so a health probe can call it on every request. */
export function status(ctx: ServiceContext): VaultStatus {
  const { state, deps } = ctx;
  const expiring = expiringTokens(ctx);
  const rejected = ctx.rejected.recent(now(ctx).getTime());
  return {
    served_commit: state.head,
    entradas: deps.index.size(),
    problemas_de_carga: state.problems.map((problem) => ({ ...problem })),
    ...(state.lastSync ? { ultima_sincronizacion: state.lastSync } : {}),
    problemas: [
      ...(state.vaultProblem ? [`el vault no admite escrituras: ${state.vaultProblem.detail}`] : []),
      ...(state.syncError ? [`las ediciones manuales no se pueden confirmar: ${state.syncError}`] : []),
      ...deps.audit.problems(),
      ...deps.users.problems(),
    ],
    avisos: [
      ...deps.audit.warnings(),
      ...deps.users.warnings(),
      ...(expiring ? [expiring] : []),
      ...(rejected ? [`${rejected} token(s) rechazados en la última hora (la auditoría dice desde dónde)`] : []),
    ],
  };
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
  ];
  const avisos = [
    ...(deps.audit.warnings().length ? ['auditoria_lineas_ilegibles'] : []),
    ...(deps.users.warnings().length ? ['usuarios_registros_ilegibles'] : []),
    ...(deps.users.expiringSoon(TOKEN_NOTICE_DAYS, at).length ? ['tokens_por_vencer'] : []),
    ...(ctx.rejected.recent(at.getTime()) ? ['tokens_rechazados'] : []),
  ];
  return { ok: problemas.length === 0, ...(state.lastSync ? { ultima_sincronizacion: state.lastSync } : {}), problemas, avisos };
}

/** The served state plus the pending work, for the administrator. */
export function vaultStatus(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'estado_del_vault', 'read', async () => {
    requireRole(actor, 'admin');
    const entries = ctx.deps.index.all();
    // A blocked vault may not even answer `git status`; the report says so in `problemas` instead of failing.
    const pending = ctx.state.vaultProblem ? [] : await ctx.deps.git.changedPaths().catch(() => []);
    const report: VaultReport = {
      ...status(ctx),
      pendientes_de_verificacion: pendingVerification(entries),
      propuestas_pendientes: pendingProposals(entries).length,
      cambios_sin_commit: pending.length,
      archivos_sin_commit: pending,
      tokens_por_vencer: ctx.deps.users.expiringSoon(TOKEN_NOTICE_DAYS, now(ctx)).map(({ user, name, expires }) => ({ user, name, expires })),
      vault_dir: ctx.deps.config.vaultDir,
      ...(ctx.state.startedAt ? { iniciado: ctx.state.startedAt } : {}),
    };
    return { value: report };
  });
}

/** Full consistency report of the vault: links, ids, metadata, attachments and pending work. Administrator only. */
export function auditVault(ctx: ServiceContext, actor: Actor) {
  return trackOperation(ctx, actor, 'audit_vault', 'read', async () => {
    requireRole(actor, 'admin');
    const entries = ctx.deps.index.all();
    const byContent = new Map<string, string[]>();
    for (const entry of entries) {
      const key = createHash('sha256').update(entry.body.replace(/\s+/g, ' ').trim().toLowerCase()).digest('hex');
      byContent.set(key, [...(byContent.get(key) ?? []), entry.id]);
    }
    const metadata = entries.map((entry) => ({ id: entry.id, problemas: issuesFor(ctx, entry.path, entry) })).filter((item) => item.problemas.length);

    // Each attachment must have its DOC note and still match the hash recorded when it was registered.
    const documents = entries.filter((entry) => entry.type === 'documento');
    const registered = new Set(documents.map(documentFilePath));
    const missing: string[] = [];
    const modified: string[] = [];
    for (const document of documents) {
      const bytes = await ctx.deps.repo.readBytes(documentFilePath(document));
      if (!bytes) missing.push(document.id);
      else if (createHash('sha256').update(bytes).digest('hex') !== document.frontmatter['sha256']) modified.push(document.id);
    }
    return {
      value: {
        entradas: entries.length,
        enlaces_rotos: entries.map((entry) => ({ id: entry.id, enlaces: ctx.deps.index.brokenLinks(entry.id) })).filter((item) => item.enlaces.length),
        ids_duplicados: ctx.deps.index.duplicates(),
        contenido_duplicado: [...byContent.values()].filter((ids) => ids.length > 1),
        metadatos: metadata,
        adjuntos_sin_ficha: (await ctx.deps.repo.attachmentFiles()).filter((file) => !registered.has(file)),
        documentos_sin_archivo: missing,
        documentos_modificados: modified,
        problemas_de_carga: ctx.state.problems,
        pendientes_de_verificacion: pendingVerification(entries),
        propuestas_pendientes: pendingProposals(entries),
      },
    };
  });
}
